<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, bytes, duration, dateTime, type Me, type Status } from '../lib/api';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let st = $state<Status | null>(null);
  let error = $state('');

  const memUsed = $derived(st ? st.memTotal - st.memAvailable : 0);
  const memPct = $derived(st && st.memTotal ? (100 * memUsed) / st.memTotal : 0);
  const diskUsed = $derived(st ? st.diskTotal - st.diskFree : 0);
  const diskPct = $derived(st && st.diskTotal ? (100 * diskUsed) / st.diskTotal : 0);

  function level(pct: number) {
    return pct >= 90 ? 'crit' : pct >= 75 ? 'warn' : '';
  }

  async function refresh() {
    try {
      st = await api<Status>('GET', '/system/status');
      error = '';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else error = (e as Error).message;
    }
  }

  onMount(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  });
</script>

<div class="titlebar">
  <div>
    <h1>Übersicht</h1>
    <p class="muted">{st ? `${st.hostname} · ${st.os}` : 'Systemzustand wird geladen …'}</p>
  </div>
  {#if st}<span class="badge good">Live · alle 5 Sekunden</span>{/if}
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}

{#if st}
  <section class="metrics" aria-label="Kennzahlen">
    <div class="metric">
      <div class="metric-label">Prozessor <span>{st.cpuCount} Kerne</span></div>
      <div class="metric-value">{st.cpuPercent.toFixed(0)} %</div>
      <div class="meter {level(st.cpuPercent)}"><span style:width="{Math.min(100, st.cpuPercent)}%"></span></div>
    </div>
    <div class="metric">
      <div class="metric-label">Arbeitsspeicher <span>{bytes(st.memTotal)}</span></div>
      <div class="metric-value">{memPct.toFixed(0)} %</div>
      <div class="meter {level(memPct)}"><span style:width="{memPct}%"></span></div>
    </div>
    <div class="metric">
      <div class="metric-label">Systemfestplatte <span>{bytes(st.diskTotal)}</span></div>
      <div class="metric-value">{diskPct.toFixed(0)} %</div>
      <div class="meter {level(diskPct)}"><span style:width="{diskPct}%"></span></div>
    </div>
    <div class="metric">
      <div class="metric-label">Läuft seit</div>
      <div class="metric-value">{duration(st.uptimeSeconds)}</div>
      <p class="tiny muted">ohne Neustart</p>
    </div>
  </section>

  <section class="panel">
    <div class="panelhead"><h2>Details</h2></div>
    <div class="panelbody">
      <dl class="kv">
        <dt>Servername</dt><dd>{st.hostname}</dd>
        <dt>Betriebssystem</dt><dd>{st.os}</dd>
        <dt>Arbeitsspeicher</dt><dd>{bytes(memUsed)} von {bytes(st.memTotal)} belegt</dd>
        <dt>Systemfestplatte</dt><dd>{bytes(st.diskFree)} frei von {bytes(st.diskTotal)}</dd>
        <dt>Systemaktionen</dt>
        <dd>
          {#if st.broker?.reachable}
            <span class="badge good">bereit</span>
            {#if me.advanced && st.broker.version}<span class="tiny muted mono"> nexos-broker {st.broker.version}</span>{/if}
          {:else}
            <span class="badge warn">nicht verfügbar</span>
            <div class="tiny muted">Container, Dienste und Speicher lassen sich gerade nicht steuern. Anzeigen funktionieren weiter.</div>
          {/if}
        </dd>
        {#if me.advanced}
          <dt>Kernel</dt><dd class="mono">{st.kernel}</dd>
          <dt>Last (1/5/15 Min)</dt><dd class="mono">{st.load.map((l) => l.toFixed(2)).join(' / ')}</dd>
          <dt>Freier Speicher (exakt)</dt><dd class="mono">{st.memAvailable.toLocaleString('de-DE')} Bytes</dd>
          <dt>Messzeitpunkt</dt><dd>{dateTime(st.collectedAt)}</dd>
        {/if}
      </dl>
      {#if !me.advanced}
        <p class="tiny muted">Weitere technische Werte erscheinen, wenn du im Profil „Erweitert“ einschaltest.</p>
      {/if}
    </div>
  </section>
{/if}
