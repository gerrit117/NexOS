<svelte:options customElement='nexos-plugin-docker' />

<script lang='ts'>
  import { get, PluginApiError } from './api';
  import { formatBytes, formatDate, portText, stateInfo } from './format';
  import ContainerDetail from './ContainerDetail.svelte';
  import type { Container, DockerImage, DockerInfo, DockerNetwork, DockerVolume } from './types';

  // Der Kern setzt apiBase, username und permissions. Hier wird nur apiBase gebraucht: Das Plugin
  // selbst prüft das Recht und antwortet sonst mit 403, das die Seite als Meldung zeigt.
  let { apiBase = '/api/v1/plugins/docker' }: { apiBase?: string } = $props();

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

  let info = $state<DockerInfo | null>(null);
  let containers = $state<Container[]>([]);
  let images = $state<DockerImage[]>([]);
  let networks = $state<DockerNetwork[]>([]);
  let volumes = $state<DockerVolume[]>([]);

  $effect(() => {
    const t = tab;
    const base = apiBase;
    void reload;
    const ac = new AbortController();
    phase = 'loading';
    error = '';
    (async () => {
      try {
        if (t === 'overview') {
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
        phase = 'ready';
      } catch (e) {
        if (ac.signal.aborted) return;
        error = e instanceof PluginApiError ? e.message : 'Die Daten konnten nicht geladen werden.';
        phase = 'error';
      }
    })();
    return () => ac.abort();
  });

  function open(c: Container) {
    selected = c.idFull || c.id;
  }
</script>

{#if selected}
  <ContainerDetail {apiBase} id={selected} onback={() => (selected = null)} />
{:else}
  <div class='bar'>
    <div class='tabs' role='group' aria-label='Bereiche von Docker'>
      {#each tabs as t (t.id)}
        <button class='tab' class:active={tab === t.id} type='button' aria-pressed={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
      {/each}
    </div>
    <button class='btn' type='button' onclick={() => reload++}>Aktualisieren</button>
  </div>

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
      <h3>Docker auf diesem Server</h3>
      <dl class='kv'>
        <dt>Name</dt><dd>{info.name}</dd>
        <dt>Version</dt><dd>{info.version}</dd>
        <dt>Speichertreiber</dt><dd>{info.storageDriver}</dd>
        <dt>Datenverzeichnis</dt><dd class='mono'>{info.rootDir}</dd>
        <dt>Container gesamt</dt><dd>{info.containers.total}</dd>
      </dl>
    </section>
    <section class='panel'>
      <h3>Container</h3>
      {@render containerTable()}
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
              <td><button class='link' type='button' onclick={() => open(c)}>{c.name}</button></td>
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

<style>
  :host { display: block; }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
  .tabs { display: flex; gap: 6px; flex-wrap: wrap; }
  .tab { min-height: var(--nx-tap, 44px); padding: 0 16px; border-radius: var(--nx-radius-sm, 8px); border: 1px solid transparent; background: transparent; color: var(--nx-muted, #697584); font: inherit; cursor: pointer; }
  .tab:hover { color: var(--nx-ink, #18222e); }
  .tab.active { background: var(--nx-soft, #e7f2eb); color: var(--nx-accent, #286854); font-weight: 600; }
  .panel { background: var(--nx-panel, #fff); border: 1px solid var(--nx-line, #e2e7ec); border-radius: var(--nx-radius, 14px); padding: var(--nx-pad, 18px); margin-bottom: 14px; }
  h3 { margin: 0 0 10px; font-size: 1.05rem; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 14px; }
  .card { background: var(--nx-panel, #fff); border: 1px solid var(--nx-line, #e2e7ec); border-radius: var(--nx-radius, 14px); padding: var(--nx-pad, 18px); display: flex; flex-direction: column; gap: 2px; color: var(--nx-muted, #697584); }
  .num { font-size: 1.8rem; font-weight: 700; color: var(--nx-ink, #18222e); }
  .kv { display: grid; grid-template-columns: minmax(120px, max-content) 1fr; gap: 6px 18px; margin: 0; }
  .kv dt { color: var(--nx-muted, #697584); }
  .kv dd { margin: 0; overflow-wrap: anywhere; }
  .mono { font-family: var(--nx-mono, ui-monospace, Menlo, monospace); font-size: 0.9em; }
  .muted { color: var(--nx-muted, #697584); }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 99px; font-size: 0.8rem; font-weight: 600; background: var(--nx-line, #e2e7ec); color: var(--nx-ink, #18222e); }
  .badge.ok { background: var(--nx-soft, #e7f2eb); color: var(--nx-accent, #286854); }
  .badge.warn { background: var(--nx-amberbg, #fff5e3); color: var(--nx-amber, #926117); }
  .badge.bad { background: var(--nx-redbg, #fdecea); color: var(--nx-red, #b3261e); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--nx-line, #e2e7ec); vertical-align: top; }
  th { color: var(--nx-muted, #697584); font-weight: 600; font-size: 0.85rem; }
  .link { background: none; border: 0; padding: 0; min-height: 28px; font: inherit; font-weight: 600; color: var(--nx-accent, #286854); cursor: pointer; text-align: left; }
  .link:hover { text-decoration: underline; }
  .alert { background: var(--nx-redbg, #fdecea); color: var(--nx-red, #b3261e); border-radius: var(--nx-radius-sm, 8px); padding: 12px 14px; margin: 0 0 14px; }
  .alert p { margin: 0 0 8px; }
  .btn { min-height: var(--nx-tap, 44px); padding: 0 16px; border-radius: var(--nx-radius-sm, 8px); border: 1px solid var(--nx-line, #e2e7ec); background: var(--nx-panel, #fff); color: var(--nx-ink, #18222e); font: inherit; cursor: pointer; }
  .btn:hover { border-color: var(--nx-accent, #286854); }
  .btn:focus-visible, .tab:focus-visible, .link:focus-visible { outline: 2px solid var(--nx-accent, #286854); outline-offset: 2px; }
</style>
