<svelte:options customElement={{ tag: 'nexos-plugin-docker', extend: withStyles }} />

<script lang='ts' module>
  import { withStyles } from './shadowStyles';
</script>

<script lang='ts'>
  import { get, PluginApiError, UNAUTHORIZED_EVENT } from './api';
  import { formatBytes, formatDate, portText, stateInfo } from './format';
  import ContainerDetail from './ContainerDetail.svelte';
  import type { Container, DockerImage, DockerInfo, DockerNetwork, DockerVolume } from './types';

  // Der Kern setzt apiBase, username und permissions. Die Ansicht wählt der Kern über view: Das Plugin
  // selbst prüft das Recht und antwortet sonst mit 403, das die Seite als Meldung zeigt.
  let { apiBase = '/api/v1/plugins/docker', view = 'operation' }: {
    apiBase?: string;
    view?: 'operation' | 'settings';
  } = $props();

  type Status = { reachable: boolean; engineVersion: string; pluginVersion: string; socket: string };
  let status = $state<Status | null>(null);

  type Tab = 'overview' | 'containers' | 'images' | 'networks' | 'volumes';
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Übersicht' },
    { id: 'containers', label: 'Container' },
    { id: 'images', label: 'Images' },
    { id: 'networks', label: 'Netzwerke' },
    { id: 'volumes', label: 'Volumes' },
  ];

  let tab = $state<Tab>('overview');
  let selected = $state<string | null>(null);
  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let error = $state('');
  let reload = $state(0);
  // H5: Schon geladene Bereiche zeigen beim Aktualisieren weiter ihren alten Inhalt.
  let refreshing = $state(false);
  const loaded = new Set<Tab | 'settings'>();

  let info = $state<DockerInfo | null>(null);
  let containers = $state<Container[]>([]);
  let images = $state<DockerImage[]>([]);
  let networks = $state<DockerNetwork[]>([]);
  let volumes = $state<DockerVolume[]>([]);

  $effect(() => {
    const t = view === 'settings' ? 'settings' : tab;
    const base = apiBase;
    void reload;
    const ac = new AbortController();
    if (!loaded.has(t)) phase = 'loading';
    else refreshing = true;
    error = '';
    (async () => {
      try {
        if (t === 'settings') {
          status = await get<Status>(base, '/status', ac.signal);
        } else if (t === 'overview') {
          const [i, c] = await Promise.all([get<DockerInfo>(base, '/info', ac.signal), get<Container[] | null>(base, '/containers', ac.signal)]);
          info = i;
          containers = c ?? [];
        } else if (t === 'containers') {
          containers = (await get<Container[] | null>(base, '/containers', ac.signal)) ?? [];
        } else if (t === 'images') {
          images = (await get<DockerImage[] | null>(base, '/images', ac.signal)) ?? [];
        } else if (t === 'networks') {
          networks = (await get<DockerNetwork[] | null>(base, '/networks', ac.signal)) ?? [];
        } else {
          volumes = (await get<DockerVolume[] | null>(base, '/volumes', ac.signal)) ?? [];
        }
        loaded.add(t);
        phase = 'ready';
        refreshing = false;
      } catch (e) {
        if (ac.signal.aborted) return;
        refreshing = false;
        if (e instanceof PluginApiError && e.status === 401) unauthorized();
        error = e instanceof PluginApiError ? e.message : 'Die Daten konnten nicht geladen werden.';
        phase = 'error';
      }
    })();
    return () => ac.abort();
  });

  // S2: Bei 401 meldet das Element dem Kern die abgelaufene Sitzung (PluginHost.svelte ruft onlogout).
  function unauthorized() {
    $host().dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT, { bubbles: true, composed: true }));
  }

  // S4: Nach „Zurück“ kehrt der Fokus auf den Zeilen-Button des zuvor geöffneten Containers zurück.
  let lastOpened = $state<string | null>(null);

  function open(c: Container) {
    selected = c.idFull || c.id;
    lastOpened = selected;
  }

  function back() {
    selected = null;
  }

  $effect(() => {
    if (selected !== null || lastOpened === null || phase !== 'ready') return;
    const want = lastOpened;
    const root = $host().shadowRoot;
    const btn = Array.from(root?.querySelectorAll<HTMLButtonElement>('button[data-id]') ?? []).find((b) => b.dataset.id === want);
    if (btn) {
      btn.focus();
      lastOpened = null;
    }
  });
</script>

{#if view === 'settings'}
  <section class="panel" aria-busy={refreshing} aria-label="Docker-Status">
    <div class="bar">
      <h2>Docker-Engine</h2>
      <button class="btn" type="button" disabled={refreshing || phase === 'loading'} onclick={() => reload++}>
        {refreshing ? 'Aktualisiert …' : phase === 'error' ? 'Erneut versuchen' : 'Aktualisieren'}
      </button>
    </div>
    {#if phase === 'loading'}
      <p class="muted" role="status">Status wird geladen …</p>
    {:else if phase === 'error'}
      <p class="alert" role="alert">{error}</p>
    {:else if status}
      <dl class="kv">
        <dt>Dienst</dt>
        <dd role="status"><span class="badge" class:ok={status.reachable} class:warn={!status.reachable}>
          {status.reachable ? 'Erreichbar' : 'Nicht erreichbar'}
        </span></dd>
        <dt>Engine-Version</dt><dd>{status.engineVersion || 'Unbekannt'}</dd>
        <dt>Docker-Socket</dt><dd class="mono">{status.socket}</dd>
        <dt>Plugin-Version</dt><dd>{status.pluginVersion || 'Unbekannt'}</dd>
      </dl>
    {/if}
  </section>
{:else if selected}
  <ContainerDetail {apiBase} id={selected} onback={back} onunauthorized={unauthorized} />
{:else}
  <div class='bar'>
    <div class='tabs' role='group' aria-label='Bereiche von Docker'>
      {#each tabs as t (t.id)}
        <button class='tab' class:active={tab === t.id} type='button' aria-pressed={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
      {/each}
    </div>
    <button class='btn' type='button' disabled={refreshing} onclick={() => reload++}>{refreshing ? 'Aktualisiert …' : 'Aktualisieren'}</button>
  </div>

  <div class='content' aria-busy={refreshing}>
  {#if phase === 'loading'}
    <p class='muted' role='status'>Lädt …</p>
  {:else if phase === 'error'}
    <div class='alert' role='alert'>
      <p>{error}</p>
      <button class='btn' type='button' onclick={() => reload++}>Erneut versuchen</button>
    </div>
  {:else if tab === 'overview' && info}
    <section class='cards' aria-label='Zusammenfassung'>
      <div class='card'><span class='num'>{info.containers.running}</span><span>laufen</span></div>
      <div class='card'><span class='num'>{info.containers.paused}</span><span>pausiert</span></div>
      <div class='card'><span class='num'>{info.containers.stopped}</span><span>beendet</span></div>
      <div class='card'><span class='num'>{info.images}</span><span>Images</span></div>
    </section>
    <section class='panel'>
      <h2>Docker auf diesem Server</h2>
      <dl class='kv'>
        <dt>Name</dt><dd>{info.name}</dd>
        <dt>Version</dt><dd>{info.version}</dd>
        <dt>Speichertreiber</dt><dd>{info.storageDriver}</dd>
        <dt>Datenverzeichnis</dt><dd class='mono'>{info.rootDir}</dd>
        <dt>Container gesamt</dt><dd>{info.containers.total}</dd>
      </dl>
    </section>
    <section class='panel'>
      <h2>Container</h2>
      <p class='muted'>{info.containers.total} Container, davon {info.containers.running} laufend.</p>
      <button class='btn' type='button' onclick={() => (tab = 'containers')}>Alle Container anzeigen</button>
    </section>
  {:else if tab === 'containers'}
    <section class='panel'>{@render containerTable()}</section>
  {:else if tab === 'images'}
    <section class='panel'>
      {#if images.length === 0}
        <p class='muted'>Keine Images vorhanden.</p>
      {:else}
        <div class='table-wrap'>
          <table>
            <thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead>
            <tbody>
              {#each images as im (im.idFull || im.id)}
                <tr>
                  <td>{#if (im.tags ?? []).length > 0}{#each im.tags ?? [] as tag}<div>{tag}</div>{/each}{:else}<span class='muted'>ohne Bezeichnung</span>{/if}<div class='mono muted'>{im.id}</div></td>
                  <td>{formatBytes(im.sizeBytes)}</td>
                  <td>{formatDate(im.created)}</td>
                  <td>{#if im.inUse}<span class='badge ok'>In Benutzung</span>{:else}<span class='badge muted'>Ungenutzt</span>{/if}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {:else if tab === 'networks'}
    <section class='panel'>
      {#if networks.length === 0}
        <p class='muted'>Keine Netzwerke vorhanden.</p>
      {:else}
        <div class='table-wrap'>
          <table>
            <thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead>
            <tbody>
              {#each networks as n (n.idFull || n.id)}
                <tr>
                  <td>{n.name}<div class='mono muted'>{n.id}</div></td>
                  <td>{n.driver}</td>
                  <td class='mono'>{#each n.subnets ?? [] as s}<div>{s.subnet}{#if s.gateway} <span class='muted'>(Gateway {s.gateway})</span>{/if}</div>{:else}–{/each}</td>
                  <td>{#each n.containers ?? [] as c}<div>{c.name}</div>{:else}<span class='muted'>keine</span>{/each}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {:else if tab === 'volumes'}
    <section class='panel'>
      {#if volumes.length === 0}
        <p class='muted'>Keine Volumes vorhanden.</p>
      {:else}
        <div class='table-wrap'>
          <table>
            <thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead>
            <tbody>
              {#each volumes as v (v.name)}
                <tr>
                  <td class='mono'>{v.name}</td>
                  <td>{v.driver}</td>
                  <td class='mono'>{v.mountpoint}</td>
                  <td>{v.sizeBytes == null ? 'nicht ermittelt' : formatBytes(v.sizeBytes)}</td>
                  <td>{formatDate(v.created)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    </section>
  {/if}
  </div>
{/if}

{#snippet containerTable()}
  {#if containers.length === 0}
    <p class='muted'>Keine Container vorhanden.</p>
  {:else}
    <div class='table-wrap'>
      <table>
        <thead><tr><th>Name</th><th>Image</th><th>Zustand</th><th>Status</th><th>Ports</th></tr></thead>
        <tbody>
          {#each containers as c (c.idFull || c.id)}
            {@const st = stateInfo(c.state)}
            <tr>
              <td><button class='link' type='button' data-id={c.idFull || c.id} onclick={() => open(c)}>{c.name}</button></td>
              <td class='mono'>{c.image}</td>
              <td><span class='badge {st.tone}'>{st.label}</span></td>
              <td>{c.status}</td>
              <td class='mono'>{#each c.ports ?? [] as p}<div>{portText(p)}</div>{:else}–{/each}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
{/snippet}

