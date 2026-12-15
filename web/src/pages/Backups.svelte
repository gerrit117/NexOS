<script lang="ts">
  import { onMount, tick } from 'svelte';
  import {
    api,
    ApiError,
    bytes,
    type BackupOptions,
    type BackupOverview,
    type BackupProfile,
    type BackupRun,
    type BackupTarget,
    type Me,
  } from '../lib/api';

  let { onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  type Folder = { name: string; on: boolean; exclude: string; missing: boolean };

  // Dieselben Regeln wie auf dem Server (internal/backup, internal/api/backups.go), damit die Meldung früh und genau kommt.
  const NAME_RE = /^[\p{L}\p{Nd} ._-]+$/u;
  const EDGE_SPACE = /^[\s\u0085]|[\s\u0085]$/;
  const LINE_BREAK = /[\r\n\0]/;
  const MAX_EXCLUDES = 200;
  const MIN_PASSWORD = 12;
  const MAX_PASSWORD_BYTES = 1024;

  let profiles = $state<BackupProfile[]>([]);
  let options = $state<BackupOptions | null>(null);
  let loaded = $state(false);
  let error = $state('');
  let done = $state<{ text: string; jobs?: boolean } | null>(null);
  let noticeEl = $state<HTMLElement | null>(null);
  let deleting = $state('');
  let preparing = $state('');
  let opener: HTMLElement | null = null;

  // Profil-Editor
  let editing = $state(false);
  let editOriginal = $state<string | null>(null);
  let fName = $state('');
  let fTarget = $state('');
  let fMissingTarget = $state('');
  let fSystem = $state(false);
  let fTls = $state(false);
  let fPackages = $state(false);
  let folders = $state<Folder[]>([]);
  let editError = $state('');
  let saving = $state(false);
  let nameEl = $state<HTMLInputElement | null>(null);
  let targetEl = $state<HTMLSelectElement | null>(null);

  // Sicherung starten
  let runProfile = $state<BackupProfile | null>(null);
  let runPw = $state('');
  let runPw2 = $state('');
  let runError = $state('');
  let starting = $state(false);
  let pwEl = $state<HTMLInputElement | null>(null);
  let pw2El = $state<HTMLInputElement | null>(null);
  let runHeadEl = $state<HTMLElement | null>(null);

  // Ohne Archiv und ohne Freigabe (Datei .nexos-target) legt der Server kein neues Archiv an.
  const isBlocked = (t: BackupTarget) => !t.hasArchive && !t.marked;

  const targets = $derived(options?.targets ?? []);
  const available = $derived(options?.available ?? false);
  const noTargets = $derived(targets.length === 0);
  const selectedTarget = $derived(targets.find((t) => t.name === fTarget));
  const targetHints = $derived(
    [
      noTargets || selectedTarget?.onSystemDisk ? 'bk-target-hint' : '',
      selectedTarget && isBlocked(selectedTarget) ? 'bk-target-unmarked' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
  const panelOpen = $derived(editing || runProfile !== null);
  const busy = $derived(deleting !== '' || preparing !== '');
  const runTarget = $derived.by(() => {
    const p = runProfile;
    return p ? targets.find((t) => t.name === p.target) : undefined;
  });
  const runBlocked = $derived(runTarget !== undefined && isBlocked(runTarget));
  const runInit = $derived(runTarget !== undefined && !runTarget.hasArchive && runTarget.marked);

  const freeText = (t: BackupTarget) => (t.free > 0 ? `${bytes(t.free)} frei` : 'freier Platz unbekannt');
  const archiveText = (t: BackupTarget) => (t.hasArchive ? 'Archiv vorhanden' : t.marked ? 'noch leer' : 'nicht freigegeben');
  const targetLabel = (t: BackupTarget) =>
    `${t.name} – ${freeText(t)} – ${archiveText(t)}${t.onSystemDisk ? ' – auf dem Systemdatenträger' : ''}`;

  const dataOf = (p: BackupProfile) => p.sources.filter((s) => s.startsWith('data/')).map((s) => s.slice(5));

  function summary(p: BackupProfile): string {
    const parts: string[] = [];
    if (p.sources.includes('system')) parts.push('System');
    if (p.sources.includes('tls')) parts.push('TLS-Zertifikat');
    if (p.sources.includes('packages')) parts.push('Paketliste');
    const n = dataOf(p).length;
    if (n > 0) parts.push(n === 1 ? '1 Datenordner' : `${n} Datenordner`);
    return parts.join(', ') || 'Nichts ausgewählt';
  }

  function detail(p: BackupProfile): string {
    const parts: string[] = [];
    const data = dataOf(p);
    if (data.length > 0) parts.push(data.join(', '));
    if (p.exclude.length > 0) parts.push(p.exclude.length === 1 ? '1 Ausschluss' : `${p.exclude.length} Ausschlüsse`);
    return parts.join(' · ');
  }

  // Dieselben Regeln wie auf dem Server, damit die Meldung die betroffene Zeile nennt.
  function patternProblem(p: string): string {
    if (p.includes('\\')) return 'Rückwärtsschrägstriche (\\) sind nicht erlaubt';
    if (p.startsWith('/')) return 'ein führender Schrägstrich ist nicht erlaubt, das Muster gilt relativ zum Ordner';
    const parts = p.split('/');
    if (parts.includes('..')) return '„..“ ist nicht erlaubt';
    if (parts.includes('.') || parts.includes('')) return 'bitte ohne „./“ sowie ohne doppelte oder abschließende Schrägstriche';
    return '';
  }

  async function load(): Promise<boolean> {
    try {
      const res = await api<BackupOverview>('GET', '/backups');
      profiles = (res.profiles ?? []).map((p) => ({
        name: p.name,
        target: p.target,
        sources: p.sources ?? [],
        exclude: p.exclude ?? [],
      }));
      options = {
        data: res.options?.data ?? [],
        targets: res.options?.targets ?? [],
        available: res.options?.available ?? false,
      };
      error = '';
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else error = (e as Error).message;
      return false;
    } finally {
      loaded = true;
    }
  }

  async function announce(text: string, jobs = false) {
    done = { text, jobs };
    await tick();
    noticeEl?.focus();
  }

  function restoreFocus() {
    const el = opener;
    opener = null;
    tick().then(() => {
      if (el?.isConnected) el.focus();
    });
  }

  function openEditor(p: BackupProfile | null, from: HTMLElement | null) {
    error = editError = '';
    done = null;
    opener = from;
    editOriginal = p?.name ?? null;
    fName = p?.name ?? '';
    fTarget = p?.target ?? '';
    fMissingTarget = fTarget && !targets.some((t) => t.name === fTarget) ? fTarget : '';
    fSystem = !!p?.sources.includes('system');
    fTls = !!p?.sources.includes('tls');
    fPackages = !!p?.sources.includes('packages');

    const excludes = new Map<string, string[]>();
    for (const x of p?.exclude ?? []) {
      const i = x.indexOf('/');
      if (i < 1) continue;
      const root = x.slice(0, i);
      excludes.set(root, [...(excludes.get(root) ?? []), x.slice(i + 1)]);
    }
    const known = options?.data ?? [];
    const chosen = p ? dataOf(p) : [];
    folders = [...known, ...chosen.filter((n) => !known.includes(n))].map((name) => ({
      name,
      on: chosen.includes(name),
      exclude: (excludes.get(name) ?? []).join('\n'),
      missing: !known.includes(name),
    }));

    editing = true;
    tick().then(() => (p ? targetEl : nameEl)?.focus());
  }

  function closeEditor(restore = true) {
    editing = false;
    editError = '';
    if (restore) restoreFocus();
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    const invalid = (msg: string, el?: HTMLElement | null) => {
      editError = msg;
      el?.focus();
    };

    const name = editOriginal ?? fName.trim();
    if (!name) return invalid('Bitte gib dem Profil einen Namen.', nameEl);
    if (editOriginal === null) {
      if ([...name].length > 60 || !NAME_RE.test(name)) {
        return invalid('Der Name darf höchstens 60 Zeichen lang sein und nur Buchstaben, Ziffern, Leerzeichen sowie - _ . enthalten.', nameEl);
      }
      if (profiles.some((p) => p.name === name)) {
        return invalid('Ein Profil mit diesem Namen gibt es schon. Wähle einen anderen Namen oder bearbeite das vorhandene Profil.', nameEl);
      }
    }
    if (noTargets) return invalid('Es ist noch kein Sicherungsziel eingerichtet.', targetEl);
    if (!targets.some((t) => t.name === fTarget)) {
      return invalid(fTarget ? `Das Ziel „${fTarget}“ ist nicht mehr verfügbar. Bitte wähle ein anderes Ziel.` : 'Bitte wähle ein Sicherungsziel.', targetEl);
    }

    const chosen = folders.filter((f) => f.on);
    const sources = [
      ...(fSystem ? ['system'] : []),
      ...(fTls ? ['tls'] : []),
      ...(fPackages ? ['packages'] : []),
      ...chosen.map((f) => `data/${f.name}`),
    ];
    if (sources.length === 0) return invalid('Wähle mindestens eine Quelle aus. Ohne Auswahl wird nichts gesichert.');

    const exclude: string[] = [];
    for (const f of chosen) {
      for (const line of f.exclude.split('\n')) {
        const pattern = line.trim();
        if (!pattern) continue;
        const problem = patternProblem(pattern);
        if (problem) return invalid(`Ausschluss „${pattern}“ im Ordner „${f.name}“: ${problem}.`);
        exclude.push(`${f.name}/${pattern}`);
      }
    }
    if (exclude.length > MAX_EXCLUDES) return invalid(`Es sind höchstens ${MAX_EXCLUDES} Ausschlüsse insgesamt möglich.`);

    const profile: BackupProfile = { name, sources, exclude, target: fTarget };
    saving = true;
    editError = '';
    try {
      await api('PUT', '/backups/profile', profile);
      closeEditor(false);
      await load();
      await announce(`Profil „${name}“ gespeichert.`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onunauthorized();
      else editError = (err as Error).message;
    } finally {
      saving = false;
    }
  }

  async function remove(p: BackupProfile) {
    if (!confirm(`Profil „${p.name}“ löschen? Das entfernt nur die Einstellungen, nicht die Sicherungen am Ziel.`)) return;
    error = '';
    done = null;
    deleting = p.name;
    try {
      await api('DELETE', '/backups/profile', { name: p.name });
      await load();
      await announce(`Profil „${p.name}“ gelöscht.`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else error = (e as Error).message;
    } finally {
      deleting = '';
    }
  }

  async function openRun(p: BackupProfile, from: HTMLElement | null) {
    if (preparing) return;
    error = '';
    done = null;
    preparing = p.name;
    try {
      // Frischer Stand: Ziele und Archive können sich seit dem Laden der Seite geändert haben (z. B. nach dem ersten Lauf).
      if (!(await load())) return;
      const fresh = profiles.find((x) => x.name === p.name);
      if (!fresh) {
        error = `Das Profil „${p.name}“ gibt es nicht mehr.`;
        return;
      }
      if (!targets.some((t) => t.name === fresh.target)) {
        error = `Das Ziel „${fresh.target}“ ist nicht verfügbar. Bearbeite das Profil und wähle ein anderes Ziel.`;
        return;
      }
      if (!available) return; // Der Hinweis oben auf der Seite erklärt, warum.
      opener = from;
      runProfile = { name: fresh.name, target: fresh.target, sources: [...fresh.sources], exclude: [...fresh.exclude] };
      runPw = runPw2 = runError = '';
    } finally {
      preparing = '';
    }
    await tick();
    (runBlocked ? runHeadEl : pwEl)?.focus();
  }

  function closeRun(restore = true) {
    runProfile = null;
    runPw = runPw2 = runError = '';
    if (restore) restoreFocus();
  }

  async function start(e: SubmitEvent) {
    e.preventDefault();
    const p = runProfile;
    if (!p || starting || runBlocked) return;
    const initialize = runInit;
    const invalid = (msg: string, el: HTMLElement | null) => {
      runError = msg;
      el?.focus();
    };

    if (!runPw) return invalid('Bitte gib das Archivpasswort ein.', pwEl);
    if (LINE_BREAK.test(runPw)) return invalid('Das Passwort darf keinen Zeilenumbruch enthalten.', pwEl);
    if (EDGE_SPACE.test(runPw)) return invalid('Das Passwort darf nicht mit einem Leerzeichen beginnen oder enden.', pwEl);
    if ([...runPw].length < MIN_PASSWORD) {
      return invalid(`Das Archivpasswort ist zu kurz. Es braucht mindestens ${MIN_PASSWORD} Zeichen.`, pwEl);
    }
    if (new TextEncoder().encode(runPw).length > MAX_PASSWORD_BYTES) {
      return invalid(`Das Archivpasswort ist zu lang. Erlaubt sind höchstens ${MAX_PASSWORD_BYTES} Bytes.`, pwEl);
    }
    if (initialize && runPw !== runPw2) return invalid('Die beiden Passwörter stimmen nicht überein.', pw2El);

    // Das Passwort verlässt den Zustand sofort, auch wenn die Anfrage scheitert.
    const password = runPw;
    runPw = runPw2 = runError = '';
    starting = true;
    try {
      const res = await api<BackupRun>('POST', '/backups/run', {
        profile: { name: p.name, sources: [...p.sources], exclude: [...p.exclude], target: p.target },
        password,
        initialize,
      });
      closeRun(false);
      await announce(res?.id ? `Sicherung gestartet (Auftrag #${res.id}).` : 'Sicherung gestartet.', true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onunauthorized();
      else {
        runError = (err as Error).message;
        tick().then(() => pwEl?.focus());
      }
    } finally {
      starting = false;
    }
  }

  onMount(() => {
    load();
  });
</script>

{#snippet diskWarning(id: string)}
  <div class="alert alert-warn" {id} role="status">
    <span aria-hidden="true">▲</span>
    Dieses Ziel liegt auf dem Systemdatenträger. Eine Sicherung dort schützt nicht vor dem Ausfall dieses Datenträgers.
  </div>
{/snippet}

{#snippet unmarkedWarning(id: string, note?: string)}
  <div class="alert alert-warn" {id} role="status">
    <span aria-hidden="true">▲</span>
    Dieses Ziel ist noch nicht für neue Archive freigegeben. Ist das Laufwerk eingehängt? Ein Admin gibt das Ziel frei, indem er am eingehängten Ziel die leere Datei <code class="mono">.nexos-target</code> anlegt.
    {#if note}{note}{/if}
  </div>
{/snippet}

<div class="titlebar">
  <div>
    <h1>Sicherung</h1>
    <p class="muted">
      Hier wird nichts automatisch gesichert. Du legst Profile an und bestimmst selbst, was gesichert wird, was nicht und wohin.
      Jede Sicherung startest du von Hand.
    </p>
  </div>
  <button
    class="btn btn-primary"
    type="button"
    disabled={!options || panelOpen || busy}
    onclick={(e) => openEditor(null, e.currentTarget)}
  >
    Neues Profil
  </button>
</div>

{#if options && !options.available}
  <div class="alert alert-warn" id="bk-restic" role="status">
    <span aria-hidden="true">▲</span>
    Restic ist auf diesem Server nicht installiert. Ohne Restic sind keine Sicherungen möglich (Installation: <code class="mono">apt install restic</code>).
  </div>
{/if}
{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
{#if done}
  <div class="alert alert-ok" role="status" tabindex="-1" bind:this={noticeEl}>
    {done.text}
    {#if done.jobs}<a href="#/jobs">Fortschritt bei den Aufträgen ansehen</a>{/if}
  </div>
{/if}

{#if editing}
  <section class="panel" aria-labelledby="bk-edit-title">
    <div class="panelhead">
      <h2 id="bk-edit-title">{editOriginal === null ? 'Neues Profil' : `Profil „${editOriginal}“ bearbeiten`}</h2>
    </div>
    <form class="panelbody" novalidate onsubmit={save}>
      <div class="grid2">
        <div class="field">
          <label for="bk-name">Name</label>
          <input
            id="bk-name"
            class="input"
            bind:value={fName}
            bind:this={nameEl}
            readonly={editOriginal !== null}
            maxlength="60"
            autocomplete="off"
            required
            aria-describedby="bk-name-hint"
          />
          <div class="tiny muted" id="bk-name-hint">
            {editOriginal === null
              ? 'Höchstens 60 Zeichen: Buchstaben, Ziffern, Leerzeichen sowie - _ .'
              : 'Der Name kann nachträglich nicht geändert werden.'}
          </div>
        </div>
        <div class="field">
          <label for="bk-target">Ziel</label>
          <select
            id="bk-target"
            class="input"
            bind:value={fTarget}
            bind:this={targetEl}
            required
            disabled={noTargets}
            aria-describedby={targetHints || undefined}
          >
            <option value="">{noTargets ? '– kein Ziel eingerichtet –' : '– bitte wählen –'}</option>
            {#if fMissingTarget}<option value={fMissingTarget}>{fMissingTarget} – nicht mehr verfügbar</option>{/if}
            {#each targets as t (t.name)}
              <option value={t.name}>{targetLabel(t)}</option>
            {/each}
          </select>
          {#if noTargets}
            <div class="alert alert-warn" id="bk-target-hint">
              <span aria-hidden="true">▲</span> Es ist noch kein Sicherungsziel eingerichtet.
            </div>
          {:else}
            {#if selectedTarget?.onSystemDisk}{@render diskWarning('bk-target-hint')}{/if}
            {#if selectedTarget && isBlocked(selectedTarget)}
              {@render unmarkedWarning('bk-target-unmarked', 'Du kannst das Profil trotzdem speichern; starten lässt es sich erst nach der Freigabe.')}
            {/if}
          {/if}
        </div>
      </div>

      <fieldset class="group">
        <legend>Was soll gesichert werden</legend>
        <div class="group-body">
          <label class="check" for="bk-system">
            <input id="bk-system" type="checkbox" bind:checked={fSystem} />
            <span>
              <strong>NexOS-Systemdaten</strong><br />
              <span class="muted tiny">
                Datenbank mit Benutzern, Rechten und Protokoll. Enthält auch den Systemschlüssel für die Zwei-Faktor-Anmeldung; er liegt nur im verschlüsselten Archiv.
              </span>
            </span>
          </label>
          <label class="check" for="bk-tls">
            <input id="bk-tls" type="checkbox" bind:checked={fTls} />
            <span>
              <strong>TLS-Zertifikat</strong><br />
              <span class="muted tiny">
                Zertifikat und Schlüssel dieses Servers für die verschlüsselte Verbindung (HTTPS); sie liegen nur im verschlüsselten Archiv.
              </span>
            </span>
          </label>
          <label class="check" for="bk-packages">
            <input id="bk-packages" type="checkbox" bind:checked={fPackages} />
            <span>
              <strong>Paketliste</strong><br />
              <span class="muted tiny">Liste der installierten Pakete mit Versionen (nur die Liste, nicht die Pakete selbst).</span>
            </span>
          </label>

          <div class="subhead" id="bk-data-head">Datenordner</div>
          {#if folders.length === 0}
            <p class="tiny muted">Es sind noch keine Datenordner freigegeben.</p>
          {:else}
            <div class="group-body" role="group" aria-labelledby="bk-data-head">
              {#each folders as f, i (f.name)}
                <div class="src">
                  <label class="check" for="bk-data-{i}">
                    <input id="bk-data-{i}" type="checkbox" bind:checked={f.on} />
                    <span>
                      <strong id="bk-dl-{i}">{f.name}</strong>
                      {#if f.missing}<span class="badge warn"><span aria-hidden="true">▲</span> nicht mehr vorhanden</span>{/if}
                    </span>
                  </label>
                  {#if f.on}
                    <div class="field nested">
                      <label id="bk-exl-{i}" for="bk-ex-{i}">Ausschließen (ein Muster pro Zeile, relativ zum Ordner)</label>
                      <textarea
                        id="bk-ex-{i}"
                        class="input"
                        rows="3"
                        bind:value={f.exclude}
                        aria-labelledby="bk-exl-{i} bk-dl-{i}"
                        aria-describedby="bk-ex-hint"
                        autocomplete="off"
                        spellcheck="false"
                        placeholder="z. B. cache/* oder **/*.tmp"
                      ></textarea>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
            <p class="tiny muted">Eingehängte Laufwerke innerhalb eines Ordners werden übersprungen.</p>
            <p class="tiny muted" id="bk-ex-hint">
              Ausschlüsse gelten ab dem Ordner: „cache“ schließt den Unterordner cache ganz aus, „cache/*“ nur dessen Inhalt.
              Ein einzelnes * reicht nicht über Ordnergrenzen hinweg; dafür gibt es **, z. B. „**/*.tmp“ für alle .tmp-Dateien im Ordner und in allen Unterordnern.
            </p>
          {/if}
        </div>
      </fieldset>

      {#if editError}<div class="alert alert-error" role="alert">{editError}</div>{/if}
      <div class="actions">
        <button class="btn btn-primary" disabled={saving}>{saving ? 'Wird gespeichert …' : 'Speichern'}</button>
        <button type="button" class="btn btn-quiet" disabled={saving} onclick={() => closeEditor()}>Abbrechen</button>
      </div>
    </form>
  </section>
{/if}

{#if runProfile}
  <section class="panel" aria-labelledby="bk-run-title">
    <div class="panelhead">
      <h2 id="bk-run-title" tabindex="-1" bind:this={runHeadEl}>Sicherung starten: „{runProfile.name}“</h2>
    </div>
    <form class="panelbody" novalidate onsubmit={start}>
      <dl class="kv">
        <dt>Ziel</dt>
        <dd>{runTarget ? targetLabel(runTarget) : runProfile.target}</dd>
        <dt>Inhalt</dt>
        <dd>
          {summary(runProfile)}
          {#if detail(runProfile)}<div class="tiny muted">{detail(runProfile)}</div>{/if}
        </dd>
      </dl>

      {#if runTarget?.onSystemDisk}{@render diskWarning('bk-run-disk')}{/if}

      {#if runBlocked}
        {@render unmarkedWarning('bk-run-unmarked')}
        <p class="tiny muted">Ist das Ziel freigegeben, schließe diesen Bereich und wähle „Sicherung starten“ erneut. Das Ziel wird dabei neu geprüft.</p>
        <div class="actions">
          <button type="button" class="btn" onclick={() => closeRun()}>Schließen</button>
        </div>
      {:else}
        {#if runInit}
          <div class="alert alert-warn" id="bk-run-new">
            <span aria-hidden="true">▲</span>
            <strong>Es wird ein neues verschlüsseltes Archiv angelegt.</strong>
            Ohne dieses Passwort sind die Sicherungen nicht lesbar. Bewahre es getrennt von diesem Server auf. Es wird nicht gespeichert.
          </div>
        {:else}
          <p class="tiny muted">Am Ziel liegt schon ein Archiv. Gib das Passwort ein, mit dem es angelegt wurde. Es wird nicht gespeichert.</p>
        {/if}

        <div class="grid2">
          <div class="field">
            <label for="bk-pw">Archivpasswort</label>
            <input
              id="bk-pw"
              class="input"
              type="password"
              bind:value={runPw}
              bind:this={pwEl}
              autocomplete="new-password"
              required
              aria-describedby={runInit ? 'bk-run-new bk-pw-hint' : 'bk-pw-hint'}
            />
            <div class="tiny muted" id="bk-pw-hint">Mindestens {MIN_PASSWORD} Zeichen, ohne Leerzeichen am Anfang oder Ende.</div>
          </div>
          {#if runInit}
            <div class="field">
              <label for="bk-pw2">Passwort wiederholen</label>
              <input
                id="bk-pw2"
                class="input"
                type="password"
                bind:value={runPw2}
                bind:this={pw2El}
                autocomplete="new-password"
                required
              />
            </div>
          {/if}
        </div>

        {#if runError}<div class="alert alert-error" role="alert">{runError}</div>{/if}
        <div class="actions">
          <button class="btn btn-primary" disabled={starting}>{starting ? 'Wird gestartet …' : 'Sicherung starten'}</button>
          <button type="button" class="btn btn-quiet" disabled={starting} onclick={() => closeRun()}>Abbrechen</button>
        </div>
        <p class="tiny muted">Ein Neustart des Dienstes bricht eine laufende Sicherung ab.</p>
      {/if}
    </form>
  </section>
{/if}

<section class="panel">
  {#if !loaded}
    <div class="empty">Sicherungsprofile werden geladen …</div>
  {:else if !options}
    <div class="empty">
      <p>Die Sicherungseinstellungen konnten nicht geladen werden.</p>
      <button class="btn" type="button" onclick={load}>Erneut versuchen</button>
    </div>
  {:else if profiles.length === 0}
    <div class="empty">Noch kein Profil. Lege eines an und bestimme, was gesichert wird, was nicht und wohin.</div>
  {:else}
    <div class="table-wrap">
      <table aria-label="Sicherungsprofile">
        <thead>
          <tr><th scope="col">Name</th><th scope="col">Ziel</th><th scope="col">Inhalt</th><th scope="col">Aktionen</th></tr>
        </thead>
        <tbody>
          {#each profiles as p (p.name)}
            {@const t = targets.find((x) => x.name === p.target)}
            <tr>
              <td><strong>{p.name}</strong></td>
              <td>
                {p.target}
                {#if t}
                  <div class="tiny muted">
                    {#if isBlocked(t)}<span class="badge warn"><span aria-hidden="true">▲</span> {archiveText(t)}</span>{:else}{archiveText(t)}{/if} · {freeText(t)}
                  </div>
                  {#if t.onSystemDisk}
                    <div class="tiny"><span class="badge warn"><span aria-hidden="true">▲</span> auf dem Systemdatenträger</span></div>
                  {/if}
                {:else}
                  <div class="tiny"><span class="badge warn"><span aria-hidden="true">▲</span> Ziel nicht verfügbar</span></div>
                {/if}
              </td>
              <td>
                {summary(p)}
                {#if detail(p)}<div class="tiny muted">{detail(p)}</div>{/if}
              </td>
              <td>
                <div class="actions row-actions">
                  <button
                    class="btn btn-small"
                    type="button"
                    disabled={panelOpen || busy}
                    aria-label="Bearbeiten: {p.name}"
                    onclick={(e) => openEditor(p, e.currentTarget)}
                  >
                    Bearbeiten
                  </button>
                  <button
                    class="btn btn-small"
                    type="button"
                    disabled={!available || panelOpen || busy}
                    aria-label="{preparing === p.name ? 'Wird vorbereitet' : 'Sicherung starten'}: {p.name}"
                    aria-describedby={available ? undefined : 'bk-restic'}
                    onclick={(e) => openRun(p, e.currentTarget)}
                  >
                    {preparing === p.name ? 'Wird vorbereitet …' : 'Sicherung starten'}
                  </button>
                  <button
                    class="btn btn-small btn-quiet"
                    type="button"
                    disabled={panelOpen || busy}
                    aria-label="{deleting === p.name ? 'Wird gelöscht' : 'Löschen'}: {p.name}"
                    onclick={() => remove(p)}
                  >
                    {deleting === p.name ? 'Wird gelöscht …' : 'Löschen'}
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
