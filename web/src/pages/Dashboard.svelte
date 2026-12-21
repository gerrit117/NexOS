<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, bytes, can, celsius, duration, dateTime, kbit, PERM, type Me, type RouterHost, type RouterPort, type RouterStatus, type RouterTraffic, type Status } from '../lib/api';
  import JobProgress from '../lib/JobProgress.svelte';
  import { notifications } from '../lib/notifications.svelte';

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

  let restarting = $state(false);
  let restartMsg = $state('');

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  async function restartServices() {
    if (!confirm('NexOS-Dienste jetzt neu starten?\n\nDie Weboberfläche ist dabei kurz nicht erreichbar.')) return;
    restarting = true;
    restartMsg = 'Neustart angestoßen, warte auf die Weboberfläche …';
    try {
      await api('POST', '/system/services/restart', { unit: 'nexos-web.service' });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onunauthorized();
      restarting = false;
      restartMsg = '';
      error = (e as Error).message;
      return;
    }
    // Erst kurz warten, damit der alte Prozess wirklich beendet ist, dann bis zu 60 s auf den neuen warten.
    await sleep(2000);
    for (let i = 0; i < 30; i++) {
      try {
        await api<Status>('GET', '/system/status');
        location.reload();
        return;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return onunauthorized();
        await sleep(2000);
      }
    }
    restarting = false;
    restartMsg = '';
    error = 'Die Weboberfläche antwortet nach dem Neustart nicht. Bitte lade die Seite in einer Minute neu.';
  }

  // Router: seltener abfragen, die Geräteliste kostet einen Aufruf pro Gerät.
  let rt = $state<RouterStatus | null>(null);
  let rtHosts = $state<RouterHost[]>([]);
  let rtErr = $state('');
  let rtMissing = $state(false);
  const rtActive = $derived(rtHosts.filter((h) => h.active));
  let showInactive = $state(false);
  const rtShown = $derived(
    rtHosts
      .filter((h) => showInactive || h.active)
      .slice()
      .sort(
        (a, b) =>
          Number(!!b.prev_ip) - Number(!!a.prev_ip) ||
          Number(b.active) - Number(a.active) ||
          (a.name || '~').localeCompare(b.name || '~', 'de'),
      ),
  );
  const rtChanged = $derived(rtHosts.filter((h) => h.prev_ip).length);

  async function ackHost(h: RouterHost) {
    if (!h.mac) return;
    try {
      await api('POST', `/fritzbox/hosts/${encodeURIComponent(h.mac)}/ack`);
      rtHosts = rtHosts.map((x) => (x.mac === h.mac ? { ...x, prev_ip: undefined, ip_changed_at: undefined } : x));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else rtErr = (e as Error).message;
    }
  }

  // Traffic läuft mit dem Status; Portfreigaben erst beim Aufklappen.
  let rtTraffic = $state<RouterTraffic | null>(null);
  let rtPorts = $state<RouterPort[] | null>(null);
  let portsLoading = $state(false);

  function onPortsToggle(e: Event) {
    if (!(e.currentTarget as HTMLDetailsElement).open || rtPorts || portsLoading) return;
    portsLoading = true;
    api<RouterPort[]>('GET', '/fritzbox/ports')
      .then((p) => (rtPorts = p))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) onunauthorized();
        else rtErr = (err as Error).message;
      })
      .finally(() => (portsLoading = false));
  }

  // Geräteliste nur laden, wenn aufgeklappt (ein Aufruf pro Gerät an der Box).
  let hostsOpen = $state(false);
  let hostsLoaded = $state(false);
  let hostsLoading = $state(false);

  async function loadHosts() {
    hostsLoading = true;
    try {
      rtHosts = await api<RouterHost[]>('GET', '/fritzbox/hosts');
      hostsLoaded = true;
    } finally {
      hostsLoading = false;
    }
  }

  function onHostsToggle(e: Event) {
    hostsOpen = (e.currentTarget as HTMLDetailsElement).open;
    if (hostsOpen && !hostsLoaded && !hostsLoading) {
      loadHosts().catch((err) => {
        if (err instanceof ApiError && err.status === 401) onunauthorized();
        else rtErr = (err as Error).message;
      });
    }
  }

  // Raten kommen von der Box im 5-s-Takt, deshalb auch hier alle 5 s. Nie zwei Abfragen gleichzeitig.
  let trafficBusy = false;

  async function refreshTraffic() {
    if (!can(me, PERM.fritzbox) || rtMissing || !rt || trafficBusy) return;
    trafficBusy = true;
    try {
      rtTraffic = await api<RouterTraffic>('GET', '/fritzbox/traffic');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else rtTraffic = null;
    } finally {
      trafficBusy = false;
    }
  }

  async function refreshRouter() {
    if (!can(me, PERM.fritzbox)) return;
    try {
      rt = await api<RouterStatus>('GET', '/fritzbox/status');
      await refreshTraffic();
      if (hostsOpen) await loadHosts();
      rtErr = '';
      rtMissing = false;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onunauthorized();
      if (e instanceof ApiError && e.status === 404) {
        rtMissing = true;
        rt = null;
        rtHosts = [];
      } else rtErr = (e as Error).message;
    }
  }

  onMount(() => {
    refresh();
    refreshRouter();
    const t = setInterval(refresh, 5000);
    const tr = setInterval(refreshRouter, 30000);
    const tt = setInterval(refreshTraffic, 5000);
    return () => {
      clearInterval(t);
      clearInterval(tr);
      clearInterval(tt);
    };
  });
</script>

<div class="titlebar">
  <div>
    <h1>Übersicht</h1>
    <p class="muted">{st ? `${st.hostname} · ${st.os}` : 'Systemzustand wird geladen …'}</p>
  </div>
  {#if st}<span class="badge good">Live · alle 5 Sekunden</span>{/if}
</div>

{#if can(me,PERM.jobs)}<JobProgress/>{/if}
{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}

{#if can(me, PERM.notifications) && (notifications.summary?.unacked_critical ?? 0) > 0}
  {@const nCrit = notifications.summary?.unacked_critical ?? 0}
  <div class="alert alert-error notice-band" role="alert">
    <span><strong><span aria-hidden="true">✖</span> Kritisch:</strong> {nCrit} unbestätigte kritische {nCrit === 1 ? 'Meldung' : 'Meldungen'}.</span>
    <a class="btn btn-small" href="#/notifications">Meldungen ansehen</a>
  </div>
{/if}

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
            {#if can(me, PERM.services)}
              <div>
                <button class="btn" type="button" disabled={restarting} onclick={restartServices}>
                  {restarting ? 'Wird neu gestartet …' : 'NexOS-Dienste neu starten'}
                </button>
              </div>
              {#if restartMsg}<div class="tiny muted" role="status">{restartMsg}</div>{/if}
            {/if}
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
  {@const net = st.net}
  <div class="grid2">
    <section class="panel" aria-label="Temperaturen">
      <div class="panelhead"><h2>Temperaturen</h2></div>
      <div class="panelbody">
        {#if st.temps?.length}
          <dl class="kv">
            {#each st.temps as t}
              <dt>{t.name}</dt><dd>{celsius(t.celsius)}</dd>
            {/each}
          </dl>
        {:else}
          <p class="muted">Keine Sensoren erkannt.</p>
        {/if}
      </div>
    </section>
    <section class="panel" aria-label="Netzwerk">
      <div class="panelhead"><h2>Netzwerk</h2></div>
      <div class="panelbody">
        {#if !net}
          <p class="muted">Netzwerkwerte nicht verfügbar.</p>
        {:else if !net.ifaces?.length}
          <p class="muted">Keine Netzwerkschnittstellen erkannt.</p>
        {:else}
          <div class="table-wrap">
            <table>
              <thead><tr><th>Schnittstelle</th><th>Empfangen</th><th>Gesendet</th></tr></thead>
              <tbody>
                {#each net.ifaces as i}
                  <tr>
                    <td class="mono">{i.name}</td>
                    <td>
                      {#if net.rates_known}↓ {bytes(i.rx_rate)}/s{:else}<span class="muted">wird ermittelt …</span>{/if}
                      <div class="tiny muted">gesamt {bytes(i.rx_total)}</div>
                    </td>
                    <td>
                      {#if net.rates_known}↑ {bytes(i.tx_rate)}/s{:else}<span class="muted">wird ermittelt …</span>{/if}
                      <div class="tiny muted">gesamt {bytes(i.tx_total)}</div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </div>
    </section>
  </div>
{/if}

{#if can(me, PERM.fritzbox)}
  <section class="panel" aria-label="Router">
    <div class="panelhead"><h2>Router</h2></div>
    <div class="panelbody">
      {#if rtMissing}
        <p class="muted">Es ist noch kein Router eingerichtet.</p>
        {#if me.isAdmin}<a class="btn" href="#/settings">Router einrichten</a>{/if}
      {:else if rtErr && !rt}
        <div class="alert alert-error" role="alert">{rtErr}</div>
      {:else if rt}
        {#if rtErr}<div class="alert alert-error" role="alert">{rtErr}</div>{/if}
        <dl class="kv">
          <dt>Gerät</dt><dd>{rt.model}</dd>
          <dt>Internet</dt>
          <dd>
            {#if rt.connected}<span class="badge good">verbunden</span>{:else}<span class="badge warn">getrennt</span>{/if}
            {#if rt.connected && rt.down_max_kbit}<span class="tiny muted"> ↓ {kbit(rt.down_max_kbit)} · ↑ {kbit(rt.up_max_kbit)}</span>{/if}
          </dd>
          <dt>Externe IPv4</dt><dd class="mono">{rt.external_ipv4 || '–'}</dd>
          <dt>Externe IPv6</dt><dd class="mono">{rt.external_ipv6 || '–'}</dd>
          {#if me.advanced && rt.ipv6_prefix}
            <dt>IPv6-Präfix</dt><dd class="mono">{rt.ipv6_prefix}</dd>
          {/if}
          {#if rtTraffic}
            <dt>Datenverkehr</dt>
            <dd>
              {#if rtTraffic.rates_known}
                ↓ {bytes(rtTraffic.receive_rate)}/s · ↑ {bytes(rtTraffic.send_rate)}/s
              {:else}
                <span class="muted">wird ermittelt …</span>
              {/if}
              {#if rtTraffic.totals}
                <span class="tiny muted"> · gesamt ↓ {bytes(rtTraffic.total_received)} · ↑ {bytes(rtTraffic.total_sent)}</span>
              {/if}
            </dd>
          {/if}
          {#if me.advanced}
            <dt>Firmware</dt><dd class="mono">{rt.firmware}</dd>
            <dt>Anschluss</dt><dd class="mono">{rt.access_type} · {rt.link_status}</dd>
            <dt>Router läuft seit</dt><dd>{duration(rt.uptime)}</dd>
          {/if}
        </dl>
        <details ontoggle={onHostsToggle}>
          <summary>Verbundene Geräte{#if hostsLoaded} ({rtActive.length} aktiv von {rtHosts.length}){/if}{#if rtChanged} <span class="badge warn">⚠ {rtChanged} IP-Wechsel</span>{/if}</summary>
          {#if hostsLoading && !hostsLoaded}
            <p class="tiny muted">Geräteliste wird geladen …</p>
          {:else if hostsLoaded}
            <label class="tiny muted hosts-toggle">
              <input type="checkbox" bind:checked={showInactive} /> Inaktive Geräte anzeigen
            </label>
            {#if rtShown.length}
              <ul class="hosts">
                {#each rtShown as h (h.mac || h.ip + h.name)}
                  <li class="host" class:off={!h.active && !h.prev_ip} class:changed={!!h.prev_ip}>
                    {#if h.prev_ip}
                      <span class="warn-tri" role="img" aria-label="IP-Adresse hat sich geändert" title="IP-Adresse hat sich geändert">▲</span>
                    {:else}
                      <span class="dot" class:on={h.active} aria-label={h.active ? 'aktiv' : 'inaktiv'}></span>
                    {/if}
                    <div class="host-main">
                      <div class="host-name" title={h.name}>{h.name || 'unbenannt'}</div>
                      {#if h.prev_ip}
                        <dl class="ipchange tiny">
                          <dt>Alte IP</dt><dd class="mono">{h.prev_ip}</dd>
                          <dt>Aktuelle IP</dt><dd class="mono">{h.ip}</dd>
                          <dt>seit</dt><dd>{h.ip_changed_at ? dateTime(new Date(h.ip_changed_at * 1000).toISOString()) : '–'}</dd>
                        </dl>
                        <button class="btn btn-small" type="button" onclick={() => ackHost(h)}>Gesehen</button>
                      {:else}
                        <div class="mono muted">{h.ip || '–'}</div>
                      {/if}
                      {#if me.advanced && h.mac}<div class="mono muted tiny">{h.mac}</div>{/if}
                    </div>
                    {#if h.link}<span class="badge">{h.link === 'wlan' ? 'WLAN' : 'LAN'}</span>{/if}
                  </li>
                {/each}
              </ul>
            {:else}
              <p class="tiny muted">Keine aktiven Geräte.</p>
            {/if}
          {/if}
        </details>
        <details ontoggle={onPortsToggle}>
          <summary>Portfreigaben{#if rtPorts} ({rtPorts.length}){/if}</summary>
          {#if portsLoading}
            <p class="tiny muted">Portfreigaben werden geladen …</p>
          {:else if rtPorts && rtPorts.length}
            <ul class="hosts">
              {#each rtPorts as p (p.protocol + p.external_port)}
                <li class="host" class:off={!p.enabled}>
                  <span class="dot" class:on={p.enabled} aria-label={p.enabled ? 'aktiv' : 'aus'}></span>
                  <div class="host-main">
                    <div class="host-name" title={p.description}>{p.description || 'ohne Namen'}</div>
                    <div class="mono muted">{p.external_port} → {p.internal_host}:{p.internal_port}</div>
                  </div>
                  <span class="badge">{p.protocol}</span>
                </li>
              {/each}
            </ul>
          {:else if rtPorts}
            <p class="tiny muted">Keine Portfreigaben über TR-064 sichtbar.</p>
          {/if}
        </details>
      {:else}
        <p class="muted">Router wird abgefragt …</p>
      {/if}
    </div>
  </section>
{/if}
