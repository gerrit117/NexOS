<script lang='ts'>
  import { get, PluginApiError } from './api';
  import { clampPercent, formatBytes, formatDate, formatPercent, maskEnv, portText, stateInfo } from './format';
  import type { ContainerInfo, Logs, Stats } from './types';

  let { apiBase, id, onback }: { apiBase: string; id: string; onback: () => void } = $props();

  let detail = $state<ContainerInfo | null>(null);
  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let error = $state('');
  let reload = $state(0);

  let stats = $state<Stats | null>(null);
  let statsError = $state('');

  let tail = $state(200);
  let logs = $state<Logs | null>(null);
  let logsPhase = $state<'loading' | 'ready' | 'error'>('loading');
  let logsError = $state('');
  let logsReload = $state(0);

  const msg = (e: unknown, fallback: string) => (e instanceof PluginApiError ? e.message : fallback);

  $effect(() => {
    const base = apiBase;
    const cid = id;
    void reload;
    const ac = new AbortController();
    phase = 'loading';
    error = '';
    get<ContainerInfo>(base, `/containers/${encodeURIComponent(cid)}`, ac.signal)
      .then((d) => {
        detail = d;
        phase = 'ready';
      })
      .catch((e) => {
        if (ac.signal.aborted) return;
        error = msg(e, 'Der Container konnte nicht geladen werden.');
        phase = 'error';
      });
    return () => ac.abort();
  });

  // Auslastung nur für laufende Container, alle 5 Sekunden. Beim Verlassen der Seite endet die Abfrage.
  $effect(() => {
    const base = apiBase;
    const cid = id;
    const running = detail?.state === 'running';
    if (!running) {
      stats = null;
      statsError = '';
      return;
    }
    const ac = new AbortController();
    const run = async () => {
      try {
        stats = await get<Stats>(base, `/containers/${encodeURIComponent(cid)}/stats`, ac.signal);
        statsError = '';
      } catch (e) {
        if (!ac.signal.aborted) statsError = msg(e, 'Die Auslastung konnte nicht geladen werden.');
      }
    };
    run();
    const timer = setInterval(run, 5000);
    return () => {
      ac.abort();
      clearInterval(timer);
    };
  });

  $effect(() => {
    const base = apiBase;
    const cid = id;
    const n = tail;
    void logsReload;
    const ac = new AbortController();
    logsPhase = 'loading';
    logsError = '';
    get<Logs>(base, `/containers/${encodeURIComponent(cid)}/logs?tail=${n}`, ac.signal)
      .then((l) => {
        logs = l;
        logsPhase = 'ready';
      })
      .catch((e) => {
        if (ac.signal.aborted) return;
        logsError = msg(e, 'Das Protokoll konnte nicht geladen werden.');
        logsPhase = 'error';
      });
    return () => ac.abort();
  });

  const st = $derived(detail ? stateInfo(detail.state) : null);
  const env = $derived((detail?.env ?? []).map(maskEnv));
  const limit = (v: number | undefined, unit: (n: number) => string) => (!v || v <= 0 ? 'unbegrenzt' : unit(v));
</script>

<div class='bar'>
  <button class='btn' type='button' onclick={onback}>← Zurück zur Liste</button>
  <button class='btn' type='button' onclick={() => { reload++; logsReload++; }}>Aktualisieren</button>
</div>

{#if phase === 'loading' && !detail}
  <p class='muted' role='status'>Lädt …</p>
{:else if phase === 'error'}
  <div class='alert' role='alert'>
    <p>{error}</p>
    <button class='btn' type='button' onclick={() => reload++}>Erneut versuchen</button>
  </div>
{/if}

{#if detail && st}
  <section class='panel'>
    <h2>{detail.name} <span class='badge {st.tone}'>{st.label}</span></h2>
    <dl class='kv'>
      <dt>Image</dt><dd>{detail.image}</dd>
      <dt>Kennung</dt><dd class='mono'>{detail.id}</dd>
      <dt>Erstellt</dt><dd>{formatDate(detail.created)}</dd>
      <dt>Neustart-Richtlinie</dt><dd>{detail.restartPolicy || 'keine'}</dd>
      <dt>Netzwerkmodus</dt><dd>{detail.networkMode || '–'}</dd>
      <dt>Privilegiert</dt><dd>{#if detail.privileged}<span class='badge warn'>Ja, voller Zugriff auf den Server</span>{:else}Nein{/if}</dd>
    </dl>
  </section>

  {#if detail.state === 'running'}
    <section class='panel'>
      <h3>Auslastung</h3>
      {#if stats}
        <div class='meters'>
          <div>
            <div class='row'><span>Prozessor</span><strong>{formatPercent(stats.cpuPercent)}</strong></div>
            <div class='meter' role='img' aria-label={'Prozessor ' + formatPercent(stats.cpuPercent)}><span style:width={clampPercent(stats.cpuPercent) + '%'}></span></div>
          </div>
          <div>
            <div class='row'><span>Arbeitsspeicher</span><strong>{formatBytes(stats.memoryBytes)}{stats.memoryLimitBytes > 0 ? ' von ' + formatBytes(stats.memoryLimitBytes) : ''}</strong></div>
            <div class='meter' role='img' aria-label={'Arbeitsspeicher ' + formatPercent(stats.memoryPercent)}><span style:width={clampPercent(stats.memoryPercent) + '%'}></span></div>
          </div>
        </div>
        <dl class='kv'>
          <dt>Netzwerk empfangen</dt><dd>{formatBytes(stats.networkRxBytes)}</dd>
          <dt>Netzwerk gesendet</dt><dd>{formatBytes(stats.networkTxBytes)}</dd>
          <dt>Prozesse</dt><dd>{stats.pids}</dd>
        </dl>
        <p class='muted small'>Wird alle 5 Sekunden aktualisiert.</p>
      {:else if statsError}
        <p class='alert' role='alert'>{statsError}</p>
      {:else}
        <p class='muted' role='status'>Lädt …</p>
      {/if}
    </section>
  {/if}

  <section class='panel'>
    <h3>Ports</h3>
    {#if (detail.ports ?? []).length === 0}
      <p class='muted'>Keine Ports veröffentlicht.</p>
    {:else}
      <ul class='list'>{#each detail.ports ?? [] as p}<li class='mono'>{portText(p)}</li>{/each}</ul>
    {/if}
  </section>

  <section class='panel'>
    <h3>Netzwerke</h3>
    {#if (detail.networks ?? []).length === 0}
      <p class='muted'>Mit keinem Netzwerk verbunden.</p>
    {:else}
      <ul class='list'>{#each detail.networks ?? [] as n}<li>{n.name}{#if n.ip} <span class='mono muted'>({n.ip})</span>{/if}</li>{/each}</ul>
    {/if}
  </section>

  <section class='panel'>
    <h3>Einhängungen</h3>
    {#if (detail.mounts ?? []).length === 0}
      <p class='muted'>Keine Einhängungen.</p>
    {:else}
      <div class='table-wrap'>
        <table>
          <thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead>
          <tbody>
            {#each detail.mounts ?? [] as m}
              <tr>
                <td>{m.type}</td>
                <td class='mono'>{m.name || m.source}</td>
                <td class='mono'>{m.destination}</td>
                <td>{m.rw ? 'Lesen und Schreiben' : 'Nur lesen'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>

  <section class='panel'>
    <h3>Grenzen</h3>
    <dl class='kv'>
      <dt>Arbeitsspeicher</dt><dd>{limit(detail.limits?.memoryBytes, formatBytes)}</dd>
      <dt>Prozessorkerne</dt><dd>{limit(detail.limits?.cpus, (n) => String(n).replace('.', ','))}</dd>
      <dt>Prozesse</dt><dd>{limit(detail.limits?.pidsLimit, String)}</dd>
    </dl>
  </section>

  <section class='panel'>
    <h3>Umgebungsvariablen</h3>
    {#if env.length === 0}
      <p class='muted'>Keine Umgebungsvariablen gesetzt.</p>
    {:else}
      <dl class='kv'>
        {#each env as e}
          <dt class='mono'>{e.name}</dt>
          <dd class='mono'>{e.value}{#if e.secret} <span class='badge muted'>verborgen</span>{/if}</dd>
        {/each}
      </dl>
      <p class='muted small'>Werte, die Zugangsdaten enthalten könnten, werden nie angezeigt.</p>
    {/if}
  </section>
{/if}

<section class='panel'>
  <div class='row'>
    <h3>Protokoll</h3>
    <label class='tail'>
      Letzte Zeilen
      <select bind:value={tail}>
        <option value={100}>100</option>
        <option value={200}>200</option>
        <option value={500}>500</option>
        <option value={1000}>1000</option>
      </select>
    </label>
  </div>
  {#if logsPhase === 'loading' && !logs}
    <p class='muted' role='status'>Lädt …</p>
  {:else if logsPhase === 'error'}
    <div class='alert' role='alert'>
      <p>{logsError}</p>
      <button class='btn' type='button' onclick={() => logsReload++}>Erneut versuchen</button>
    </div>
  {:else if logs}
    {#if logs.truncated}<p class='muted small'>Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>{/if}
    {#if logs.text.trim() === ''}
      <p class='muted'>Das Protokoll ist leer.</p>
    {:else}
      <!-- Fokussierbar, damit sich das lange Protokoll mit der Tastatur scrollen lässt. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre class='log' tabindex='0' aria-label='Protokoll des Containers'>{logs.text}</pre>
    {/if}
  {/if}
</section>

<style>
  :host { display: block; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
  .panel { background: var(--nx-panel, #fff); border: 1px solid var(--nx-line, #e2e7ec); border-radius: var(--nx-radius, 14px); padding: var(--nx-pad, 18px); margin-bottom: 14px; }
  h2, h3 { margin: 0 0 10px; font-size: 1.05rem; }
  h2 { font-size: 1.2rem; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
  .kv { display: grid; grid-template-columns: minmax(120px, max-content) 1fr; gap: 6px 18px; margin: 0; }
  .kv dt { color: var(--nx-muted, #697584); }
  .kv dd { margin: 0; overflow-wrap: anywhere; }
  .mono { font-family: var(--nx-mono, ui-monospace, Menlo, monospace); font-size: 0.9em; }
  .muted { color: var(--nx-muted, #697584); }
  .small { font-size: 0.85em; margin: 8px 0 0; }
  .list { margin: 0; padding-left: 18px; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 99px; font-size: 0.8rem; font-weight: 600; background: var(--nx-line, #e2e7ec); color: var(--nx-ink, #18222e); }
  .badge.ok { background: var(--nx-soft, #e7f2eb); color: var(--nx-accent, #286854); }
  .badge.warn { background: var(--nx-amberbg, #fff5e3); color: var(--nx-amber, #926117); }
  .badge.bad { background: var(--nx-redbg, #fdecea); color: var(--nx-red, #b3261e); }
  .meters { display: grid; gap: 14px; margin-bottom: 14px; }
  .meter { height: 10px; border-radius: 99px; background: var(--nx-line, #e2e7ec); overflow: hidden; margin-top: 4px; }
  .meter span { display: block; height: 100%; background: var(--nx-accent, #286854); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--nx-line, #e2e7ec); vertical-align: top; }
  th { color: var(--nx-muted, #697584); font-weight: 600; font-size: 0.85rem; }
  .alert { background: var(--nx-redbg, #fdecea); color: var(--nx-red, #b3261e); border-radius: var(--nx-radius-sm, 8px); padding: 12px 14px; margin: 0 0 14px; }
  .alert p { margin: 0 0 8px; }
  .btn { min-height: var(--nx-tap, 44px); padding: 0 16px; border-radius: var(--nx-radius-sm, 8px); border: 1px solid var(--nx-line, #e2e7ec); background: var(--nx-panel, #fff); color: var(--nx-ink, #18222e); font: inherit; cursor: pointer; }
  .btn:hover { border-color: var(--nx-accent, #286854); }
  .btn:focus-visible, select:focus-visible, .log:focus-visible { outline: 2px solid var(--nx-accent, #286854); outline-offset: 2px; }
  .tail { display: flex; align-items: center; gap: 8px; color: var(--nx-muted, #697584); }
  select { min-height: 36px; border-radius: var(--nx-radius-sm, 8px); border: 1px solid var(--nx-line, #e2e7ec); background: var(--nx-panel, #fff); color: var(--nx-ink, #18222e); font: inherit; padding: 0 8px; }
  .log { margin: 10px 0 0; max-height: 480px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; background: var(--nx-bg, #f5f6f8); border: 1px solid var(--nx-line, #e2e7ec); border-radius: var(--nx-radius-sm, 8px); padding: 12px; font-family: var(--nx-mono, ui-monospace, Menlo, monospace); font-size: 0.85rem; }
</style>
