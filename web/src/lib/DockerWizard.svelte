<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import { api, ApiError } from './api';
  import { imageRef } from './dockerImage';

  let { close, onlogout }: { close: () => void; onlogout: () => void } = $props();
  type Hit = { repo_name: string; short_description: string; is_official: boolean; star_count: number };
  type Preview = { digest: string; ports: string[]; volumes: string[]; keys: string[] };
  type Job = { state: string; message: string; error?: string; progress: number };
  type Binding = { host?: number; container?: number; ip: string; protocol: string };
  type Mount = { type: string; source: string; target: string; readOnly: boolean };
  let step = $state(0);
  let query = $state('');
  let hits = $state<Hit[]>([]);
  let searched = $state(false);
  let repo = $state('');
  let tag = $state('');
  let tags = $state<string[]>([]);
  let preview = $state<Preview>();
  let name = $state('');
  let env = $state<{key: string; value: string; hidden: boolean}[]>([]);
  let ports = $state<Binding[]>([]);
  let mounts = $state<Mount[]>([]);
  let network = $state('bridge');
  let restart = $state('no');
  let cpus = $state<number>();
  let memory = $state<number>();
  let busy = $state(false);
  let error = $state('');
  let job = $state<Job>();
  let jobId = $state(0);
  let heading = $state<HTMLHeadingElement>();
  let timer: ReturnType<typeof setTimeout>;
  let disposed = false;
  onDestroy(() => { disposed = true; clearTimeout(timer); });
  const image = $derived(repo + ':' + tag);
  const published = $derived(ports.filter(p => p.host != null));
  const link = $derived('https://hub.docker.com/' + (repo.startsWith('library/') ? '_/' + repo.slice(8) : 'r/' + repo));
  const titles = ['Image auswählen', 'Container einrichten', 'Prüfen und starten', 'Installation'];
  async function move(next: number) {
    step = next;
    error = '';
    await tick();
    heading?.focus();
    heading?.scrollIntoView({ block: 'nearest' });
  }
  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onlogout();
    else error = e instanceof Error ? e.message : 'Die Anfrage ist fehlgeschlagen.';
  }
  async function choose(value: string) {
    try {
      const parsed = imageRef(value);
      repo = parsed.repo;
      tag = parsed.tag;
      tags = [];
      error = '';
      busy = true;
      tags = await api<string[]>('GET', '/system/docker/hub?repo=' + encodeURIComponent(repo));
    } catch (e) {
      if (!repo || (e instanceof ApiError && e.status === 401)) fail(e);
    } finally { busy = false; }
  }
  async function search() {
    if (!query.trim() || busy) return;
    error = repo = '';
    hits = [];
    searched = false;
    if (query.includes(':') || query.includes('/') || query.startsWith('docker pull ')) return choose(query);
    busy = true;
    try {
      const result = await api<{results: Hit[]}>('GET', '/system/docker/hub?q=' + encodeURIComponent(query.trim()));
      hits = result.results ?? [];
      searched = true;
    } catch (e) { fail(e); }
    finally { busy = false; }
  }
  const port = (container?: number, protocol = 'tcp'): Binding => ({ container, protocol, ip: '127.0.0.1' });
  const mount = (target = ''): Mount => ({ type: 'bind', source: '', target, readOnly: false });
  function addVariable(key = '') {
    env.push({ key, value: '', hidden: /pass|key|token|secret|auth|credential/i.test(key) });
  }
  async function inspect() {
    if (busy) return;
    busy = true;
    error = '';
    try {
      const data = await api<Preview>('GET', '/system/docker/hub?' + new URLSearchParams({repo, tag}));
      if (preview?.digest !== data.digest) {
        name = repo.split('/')[1];
        env = [];
        ports = data.ports.filter(v => /^\d+\/(tcp|udp)$/.test(v)).map(v => {
          const [n, proto] = v.split('/');
          return port(Number(n), proto);
        });
        mounts = data.volumes.map((path, i) => ({...mount(path), type: 'volume', source: 'data' + (i + 1)}));
        network = 'bridge';
        restart = 'no';
        memory = cpus = undefined;
      }
      preview = data;
      await move(1);
    } catch (e) { fail(e); }
    finally { busy = false; }
  }
  function review() {
    if (new Set(env.map(v => v.key)).size !== env.length) { error = 'Variablennamen müssen eindeutig sein.'; return; }
    if (new Set(published.map(p => p.host + '/' + p.protocol)).size !== published.length) { error = 'Host-Port und Protokoll sind doppelt vergeben.'; return; }
    if (new Set(mounts.map(m => m.target)).size !== mounts.length) { error = 'Mount-Ziele müssen eindeutig sein.'; return; }
    if (network === 'none' && published.length) { error = 'Bitte die Host-Ports entfernen oder Bridge wählen.'; return; }
    void move(2);
  }
  async function poll() {
    if (disposed) return;
    error = '';
    try {
      job = await api<Job>('GET', '/system/docker/install/' + jobId);
      if (!disposed && ['queued','running'].includes(job.state)) timer = setTimeout(poll, 1200);
    } catch (e) { fail(e); }
  }
  async function install() {
    if (!preview || busy || step !== 2) return;
    busy = true;
    error = '';
    try {
      const res = await api<{id:number}>('POST', '/system/docker/install', {
        repo, tag, digest: preview.digest, name, network, restart, cpus: cpus ?? 0, memory: memory ?? 0,
        env: env.map(({key, value}) => ({key, value})), ports: published, mounts,
      });
      jobId = res.id;
      job = undefined;
      await move(3);
      await poll();
    } catch (e) { fail(e); }
    finally { busy = false; }
  }
</script>

<div class="wizard">
  <div class="titlebar">
    <div><p class="muted">Container hinzufügen · Schritt {step + 1} von 4</p>
      <h1 bind:this={heading} tabindex="-1">{titles[step]}</h1></div>
    <button class="btn" type="button" disabled={busy} onclick={close}>{step === 3 ? 'Zur Docker-Übersicht' : 'Abbrechen'}</button>
  </div>
  <div class="steps" aria-hidden="true">{#each titles as title,i}<span class:filled={i <= step}></span>{/each}</div>
  {#if step === 0}
    <section class="panel panelbody">
      <h2>Docker Hub</h2>
      <form class="actions" onsubmit={e => {e.preventDefault(); void search();}}>
        <input class="input" aria-label="Image oder Docker-Hub-Link" placeholder="nginx, nginx:alpine oder Docker-Hub-Link" bind:value={query} required disabled={busy}/>
        <button class="btn btn-primary" disabled={busy || !query.trim()}>Suchen</button>
      </form>
      <p class="muted">Öffentliche Images suchen oder einen Link wie https://hub.docker.com/_/nginx einfügen.</p>
      {#if busy}<p role="status">Docker Hub wird abgefragt …</p>{/if}
      {#if repo}
        <div class="fields">
          <div class="field"><strong>{repo}</strong><a href={link} target="_blank" rel="noreferrer">Dokumentation auf Docker Hub ↗</a></div>
          <label class="field">Tag<input class="input" list="docker-tags" bind:value={tag} disabled={busy}/></label>
          <datalist id="docker-tags">{#each tags as t}<option value={t}></option>{/each}</datalist>
          <button class="btn btn-primary" disabled={busy || !tag} onclick={inspect}>Image prüfen</button>
        </div>
        <p class="muted">Ein anderer Tag kann bisherige Eingaben zurücksetzen. Der Download beginnt erst nach deiner Bestätigung.</p>
      {/if}
    </section>
    {#if searched && !repo}
      <section class="panel">
        {#each hits as h}
          <div class="row"><div class="row-main"><strong>{h.repo_name}</strong>
            {#if h.is_official}<span class="badge good">Offiziell</span>{/if}
            <span class="muted">★ {h.star_count}</span>
            <p class="muted">{h.short_description}</p></div>
            <button class="btn" disabled={busy} aria-label={'Auswählen: ' + h.repo_name} onclick={() => choose(h.repo_name)}>Auswählen</button>
          </div>
        {:else}<p class="panelbody">Keine Treffer. Versuche einen anderen Namen.</p>{/each}
      </section>
    {/if}
  {:else if step === 1 && preview}
    <form class="wizard" onsubmit={e => {e.preventDefault();review();}}>
      <section class="panel panelbody">
        <h2>{image}</h2>
        <div class="fields">
          <label class="field">Containername<input class="input" bind:value={name} maxlength="63" required /></label>
          <label class="field">Netzwerk<select class="input" bind:value={network}><option value="bridge">Bridge</option><option value="none">Kein Netzwerk</option></select></label>
          <label class="field">Neustart<select class="input" bind:value={restart}><option value="no">Nie</option><option value="unless-stopped">Außer bei manuellem Stopp</option><option value="always">Immer</option><option value="on-failure">Bei Fehler</option></select></label>
        </div>
        <div class="fields">
          <label class="field">CPU-Kerne<input class="input" type="number" step="0.1" min="0.1" max="128" placeholder="Unbegrenzt" bind:value={cpus}/></label>
          <label class="field">Arbeitsspeicher (MiB)<input class="input" type="number" min="16" max="1048576" placeholder="Unbegrenzt" bind:value={memory}/></label>
        </div>
      </section>
      <section class="panel panelbody">
        <div class="line"><h2>Ports und Bindungen</h2><button class="btn" type="button" onclick={() => ports.push(port())}>+ Port</button></div>
        <p class="muted">Leere Host-Ports werden nicht veröffentlicht. „Nur Server“ bindet an 127.0.0.1.</p>
        {#each ports as p,i}
          <div class="fields">
            <label class="field">Host-Port<input class="input" type="number" min="1024" max="65535" placeholder="Optional" bind:value={p.host}/></label>
            <label class="field">Container-Port<input class="input" type="number" min="1" max="65535" required bind:value={p.container}/></label>
            <label class="field">Protokoll<select class="input" bind:value={p.protocol}><option value="tcp">TCP</option><option value="udp">UDP</option></select></label>
            <label class="field">Zugriff<select class="input" bind:value={p.ip}><option value="127.0.0.1">Nur Server</option><option value="0.0.0.0">Alle IPv4-Adressen</option></select></label>
            <button type="button" class="btn" aria-label={'Port entfernen ' + (i+1)} onclick={() => ports.splice(i,1)}>Entfernen</button>
          </div>
        {/each}
      </section>
      <section class="panel panelbody">
        <div class="line"><h2>Ordner und Volumes</h2><button class="btn" type="button" onclick={() => mounts.push(mount())}>+ Mount</button></div>
        <p class="muted">Ordner liegen unter /nexdata/appdata/. Benannte Volumes erhalten das Präfix nexos-{name}-. Fehlende Quellen werden beim Erstellen angelegt.</p>
        {#each mounts as m,i}
          <div class="fields">
            <label class="field">Typ<select class="input" bind:value={m.type}><option value="bind">Host-Ordner</option><option value="volume">Docker-Volume</option></select></label>
            <label class="field">Quelle<input class="input" required maxlength="63" placeholder="z. B. mediendaten" bind:value={m.source}/></label>
            <label class="field">Pfad im Container<input class="input" required placeholder="/data" bind:value={m.target}/></label>
            <label class="check"><input type="checkbox" bind:checked={m.readOnly}/> Nur lesen</label>
            <button type="button" class="btn" aria-label={'Mount entfernen ' + (i+1)} onclick={() => mounts.splice(i,1)}>Entfernen</button>
          </div>
        {/each}
      </section>
      <section class="panel panelbody">
        <div class="line"><h2>Umgebungsvariablen</h2><button class="btn" type="button" onclick={() => addVariable()}>+ Variable</button></div>
        <p class="muted">Nur hinzugefügte Werte überschreiben die Vorgaben des Images. Weitere Optionen stehen in der <a href={link} target="_blank" rel="noreferrer">Image-Dokumentation ↗</a>.</p>
        {#if preview.keys.length}
          <div class="actions">{#each preview.keys as key}
            <button type="button" class="btn btn-small" disabled={env.some(v => v.key === key)} onclick={() => addVariable(key)}>+ {key}</button>
          {/each}</div>
        {/if}
        {#each env as v,i}
          <div class="fields">
            <label class="field">Name<input class="input" required bind:value={v.key} placeholder="TZ" autocomplete="off"/></label>
            <label class="field">Wert<input class="input" type={v.hidden ? 'password' : 'text'} bind:value={v.value} autocomplete="off"/></label>
            <label class="check"><input type="checkbox" bind:checked={v.hidden}/> Wert verdecken</label>
            <button type="button" class="btn" aria-label={'Variable entfernen ' + (i+1)} onclick={() => env.splice(i,1)}>Entfernen</button>
          </div>
        {/each}
        {#if env.length}<p class="muted">Docker speichert Variablen in der Containerkonfiguration. Verdecken schützt nur die Eingabe.</p>{/if}
      </section>
      <div class="line"><button type="button" class="btn" onclick={() => move(0)}>Zurück</button><button class="btn btn-primary">Weiter zur Prüfung</button></div>
    </form>
  {:else if step === 2}
    <section class="panel panelbody">
      <h2>{name}</h2>
      <dl class="kv">
        <dt>Image</dt><dd class="mono">{image}</dd>
        <dt>Netzwerk</dt><dd>{network}</dd>
        <dt>Neustart</dt><dd>{restart}</dd>
        <dt>CPU / RAM</dt><dd>{cpus ?? 'Unbegrenzt'} / {memory ? memory + ' MiB' : 'Unbegrenzt'}</dd>
        <dt>Ports</dt><dd>{#each published as p}<div class="mono">{p.ip}:{p.host} → {p.container}/{p.protocol}</div>{:else}Keine veröffentlicht{/each}</dd>
        <dt>Mounts</dt><dd>{#each mounts as m}<div class="mono">{m.type === 'bind' ? '/nexdata/appdata/' : 'nexos-' + name + '-'}{m.source} → {m.target} ({m.readOnly ? 'nur lesen' : 'lesen und schreiben'})</div>{:else}Keine{/each}</dd>
        <dt>Variablen</dt><dd>{env.map(v=>v.key).join(', ') || 'Keine Änderungen'}</dd>
      </dl>
      {#if published.some(p => p.ip === '0.0.0.0')}<p class="alert alert-warn">Mindestens ein Port ist über alle IPv4-Adressen des Servers erreichbar. Prüfe, wer darauf zugreifen kann.</p>{/if}
      <p class="muted">NexOS lädt das Image von Docker Hub und startet dessen Software. Verwende nur vertrauenswürdige Images.</p>
    </section>
    <div class="line"><button type="button" disabled={busy} class="btn" onclick={() => move(1)}>Zurück</button>
      <button class="btn btn-primary" disabled={busy} onclick={install}>Image laden und starten</button></div>
  {:else if step === 3}
    <section class="panel panelbody" role="status">
      <h2>{name} · {image}</h2>
      {#if job?.state === 'done'}
        <p class="alert alert-ok">Container gestartet. Den aktuellen Zustand findest du in der Containerliste.</p>
        <button class="btn btn-primary" onclick={close}>Zur Übersicht</button>
      {:else if job?.state === 'failed' || job?.state === 'canceled'}
        <p class="alert alert-error">{job.error || 'Auftrag abgebrochen.'}</p>
        <button class="btn" onclick={() => move(1)}>Einstellungen bearbeiten</button>
      {:else}
        <progress aria-label="Installation läuft"></progress>
        <p>Auftrag #{jobId} · {job?.message || 'Auftrag wartet …'}</p>
        {#if error}<button class="btn" onclick={poll}>Status erneut laden</button>{/if}
      {/if}
    </section>
  {/if}
  {#if error}<p class="alert alert-error" role="alert">{error}</p>{/if}
</div>

<style>
  .wizard {display:flex;flex-direction:column;gap:16px;min-width:0}
  .steps,.fields {display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .steps span {height:4px;background:var(--nx-line);border-radius:4px}
  .steps .filled {background:var(--nx-accent)}
  .fields {grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));align-items:end;gap:12px}
  .fields + .fields {border-top:1px solid var(--nx-line);padding-top:12px}
  .line {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
  .check {align-self:center}
  .btn {min-height:38px;white-space:normal;overflow-wrap:anywhere;max-width:100%}
  progress {width:100%;accent-color:var(--nx-accent)}
  h1:focus {outline:none}
  @media(max-width:600px){.fields,.kv {grid-template-columns:minmax(0,1fr)}.btn,.input {min-height:44px}}
</style>
