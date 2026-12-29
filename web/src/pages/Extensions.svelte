<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api, ApiError, can, dateTime, PERM, type AuditEntry, type Me } from '../lib/api';
  import { extensionRows, serviceLabels, stateLabels, type Catalog, type Extension } from '../lib/extensions';
  import { pluginRouteId, type NavItem } from '../lib/plugins';

  let {me, pluginItems, sections, onlogout, refreshNavigation}: {
    me: Me; pluginItems: NavItem[]; sections: NavItem[];
    onlogout: () => void; refreshNavigation: () => Promise<void>;
  } = $props();

  const auditLabels:Record<string,string> = {
    'plugins.enable':'aktivieren', 'plugins.disable':'deaktivieren', 'plugins.scan':'neu einlesen',
  };
  const manage = $derived(can(me, PERM.managePlugins));
  let plugins = $state<Extension[]>([]);
  let catalog = $state<Catalog>();
  let filter = $state<keyof typeof labels>('installed');
  let search = $state('');
  let busy = $state(false);
  let loaded = $state(false);
  let error = $state('');
  let feedback = $state('');
  let dialog: HTMLDialogElement;
  let pending = $state<Extension>();
  let history = $state<AuditEntry[]>();
  let historyError = $state('');
  const rows = $derived(extensionRows(plugins, catalog?.packages ?? []));
  const views = $derived({
    installed: rows.filter(row => row.installed),
    available: rows.filter(row => !row.installed),
    update: rows.filter(row => row.update),
  });
  const filters = ['installed','available','update'] as const;
  const labels = {installed:'Installiert', available:'Verfügbar', update:'Updates'} as const;
  const visible = $derived(views[filter].filter(row =>
    (row.title+' '+row.name).toLowerCase().includes(search.trim().toLowerCase())
  ));

  async function load(scan = false) {
    busy = true;
    feedback = error = '';
    try {
      const result = scan
        ? await api<{plugins:Extension[]}>('POST','/plugins/scan')
        : await api<{plugins:Extension[]}>('GET','/plugins');
      plugins = result.plugins;
      loaded = true;
      if (scan) feedback = 'Erweiterungen neu eingelesen.';
      await refreshNavigation();
      catalog = await api<Catalog>('GET','/extensions/catalog');
    } catch (e) {
      catalog = undefined;
      if (e instanceof ApiError && e.status === 401) onlogout();
      else error = e instanceof Error ? e.message : 'Erweiterungen konnten nicht geladen werden.';
    } finally {
      busy = false;
    }
  }

  async function confirmChange(plugin: Extension) {
    pending = plugin;
    await tick();
    dialog.showModal();
  }

  async function change(plugin: Extension) {
    dialog.close();
    busy = true;
    error = feedback = '';
    const action = plugin.state === 'aktiv' ? 'disable' : 'enable';
    try {
      const updated = await api<Extension>('POST','/plugins/'+encodeURIComponent(plugin.name)+'/'+action);
      plugins = plugins.map(p => p.name === updated.name ? updated : p);
      await refreshNavigation();
      feedback = updated.title+' · '+stateLabels[updated.state];
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onlogout();
      else error = e instanceof Error ? e.message : 'Änderung fehlgeschlagen.';
    } finally {
      busy = false;
    }
  }

  async function showLog() {
    historyError = '';
    try {
      const result = await api<{entries:AuditEntry[]}>('GET','/audit?limit=200');
      history = result.entries.filter(entry => entry.action.startsWith('plugins.'));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onlogout();
      else historyError = 'Protokoll konnte nicht geladen werden.';
    }
  }

  onMount(() => {void load()});
</script>

<div class="titlebar">
  <h1>Erweiterungen</h1>
  <div class="actions">
    <button class="btn" disabled={busy} onclick={()=>load()}>Aktualisieren</button>
    {#if manage}<button class="btn btn-primary" disabled={busy} onclick={()=>load(true)}>Neu einlesen</button>{/if}
  </div>
</div>

<section class="panel registry" aria-label="Erweiterungskatalog" aria-busy={busy}>
  <div class="tools">
    <div class="filters" role="group" aria-label="Ansicht">
      {#each filters as view}
        <button aria-pressed={filter===view} onclick={()=>filter=view}>
          {labels[view]} <span>{catalog || view==='installed' && loaded ? views[view].length : '–'}</span>
        </button>
      {/each}
    </div>
    <input class="input" type="search" aria-label="Erweiterungen suchen" placeholder="Erweiterungen suchen" bind:value={search}/>
  </div>
  {#if error}<p class="alert alert-error" role="alert">{error}</p>{/if}
  {#if feedback || busy}<p class="notice" role="status">{busy?'Lädt …':feedback}</p>{/if}
  {#each visible as row (row.name)}
    {@const plugin=row.plugin}
    {@const pkg=row.pkg}
    {@const link=pluginItems.find(p=>p.plugin===row.name && !p.state)}
    <article>
      <div class="line">
        <div class="name">
          <h2>{row.title}</h2>
          <span class="muted">{pkg?.installed || pkg?.candidate ? 'Paket '+(pkg.installed || pkg.candidate) : plugin?.version || 'Version unbekannt'}</span>
        </div>
        <div class="status">
          {#if plugin}
            <span class="badge" class:good={plugin.state==='aktiv'} class:bad={plugin.state==='fehler'||plugin.state==='inkompatibel'}>{stateLabels[plugin.state]}</span>
          {:else if row.installed}<span class="badge warn">Nicht erkannt</span>
          {:else}<span class="badge">Verfügbar</span>{/if}
          {#if row.update}<span class="badge warn">Update · {pkg?.candidate}</span>{/if}
        </div>
        <div class="actions">
          {#if link}<a class="btn" href={'#/'+pluginRouteId(link)}>Öffnen</a>{/if}
          {#if manage && plugin && (plugin.state==='aktiv'||plugin.state==='deaktiviert')}
            <button class="btn" disabled={busy} onclick={()=>confirmChange(plugin)}>{plugin.state==='aktiv'?'Deaktivieren':'Aktivieren'}</button>
          {/if}
        </div>
      </div>
      {#if plugin?.message}<p class="diagnosis">{plugin.message}</p>{/if}
      <details>
        <summary>Details</summary>
        <dl class="kv">
          {#if pkg}
            <dt>Paket</dt><dd class="mono">nexos-plugin-{row.name}</dd>
            {#if pkg.service}<dt>Erweiterungsdienst</dt><dd>{serviceLabels[pkg.service] ?? pkg.service}</dd>{/if}
            {#if pkg.depends}<dt>{row.update?'Update benötigt':'Abhängigkeiten'}</dt><dd>{pkg.depends}</dd>{/if}
          {/if}
          {#if plugin}
            <dt>Plugin-Version</dt><dd>{plugin.version || 'Unbekannt'}</dd>
            <dt>Schnittstelle</dt><dd>{plugin.apiVersion || 'Unbekannt'}{#if catalog && plugin.apiVersion} {' · '}{plugin.apiVersion===catalog.apiVersion?'Kompatibel':'Inkompatibel'}{/if}</dd>
            {#if plugin.permissions?.length}
              <dt>Berechtigungen</dt>
              <dd>{#each plugin.permissions as perm}<div>{perm.title} <code>{perm.id}</code></div>{/each}</dd>
            {/if}
          {/if}
          {#if sections.some(p=>p.plugin===row.name && !p.state)}
            <dt>Konfiguration</dt><dd><a href={'#/settings/'+row.name}>{row.title} einrichten</a></dd>
          {/if}
        </dl>
        {#if row.update || !row.installed}<p class="muted">Paketverwaltung über APT</p>{/if}
      </details>
    </article>
  {:else}
    {#if !busy && loaded && (filter==='installed'||catalog)}
      <p class="empty">{search.trim()?'Keine Treffer.':filter==='update'?'Keine Updates im lokalen Paketindex.':filter==='available'?'Keine weiteren Erweiterungen im lokalen Paketindex.':'Keine Erweiterungen installiert.'}</p>
    {/if}
  {/each}
</section>

{#if catalog?.core && Object.keys(catalog.core).length}
  <details class="log">
    <summary>Systemkomponenten</summary>
    <dl class="kv">
      {#each Object.entries(catalog.core) as [name,version]}
        <dt>{name==='nexos-web'?'Weboberfläche':'Systemdienst'}</dt>
        <dd>{name} · {version}</dd>
      {/each}
    </dl>
  </details>
{/if}

{#if can(me,PERM.audit)}
  <details class="log" ontoggle={e=>{if(e.currentTarget.open)void showLog()}}>
    <summary>Änderungsprotokoll</summary>
    {#if historyError}<p role="alert">{historyError}</p>
    {:else if history}
      {#each history as event}
        <p>{dateTime(event.time)} · {event.username} · {event.target} {auditLabels[event.action] ?? event.action} · {event.result}</p>
      {:else}<p>Keine Erweiterungsänderungen unter den letzten 200 Ereignissen.</p>{/each}
    {:else}<p role="status">Lädt …</p>{/if}
  </details>
{/if}

<dialog bind:this={dialog} aria-labelledby="change-title" onclose={()=>pending=undefined}>
  {#if pending}
    {@const active=pending.state==='aktiv'}
    <h2 id="change-title">{pending.title} {active?'deaktivieren':'aktivieren'}?</h2>
    {#if active}
      <p>{pending.name==='docker'?'Die Docker-Verwaltung und automatische Appdata-Sicherungen pausieren. Die Container laufen weiter.':'Die Erweiterung ist anschließend in NexOS nicht mehr verfügbar.'}</p>
    {:else}
      <p>Die Erweiterung wird für berechtigte Benutzer freigeschaltet.</p>
      {#each pending.permissions ?? [] as perm}<div>{perm.title}</div>{/each}
    {/if}
    <div class="actions">
      <button class="btn" onclick={()=>dialog.close()}>Abbrechen</button>
      <button class="btn btn-primary" onclick={()=>pending && change(pending)}>{active?'Deaktivieren':'Aktivieren'}</button>
    </div>
  {/if}
</dialog>

<style>
  .registry, dialog, .log{overflow-wrap:anywhere}
  .tools,.filters,.line,.status{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .tools{padding:10px var(--nx-pad) 0;border-bottom:1px solid var(--nx-line);justify-content:space-between}
  .tools input{width:min(100%,240px);margin-bottom:10px}
  .filters{gap:20px;align-self:stretch}
  .filters button{font:inherit;font-weight:550;border:0;border-bottom:2px solid transparent;align-self:stretch;color:var(--nx-muted);background:none;cursor:pointer;min-height:44px;padding:0 0 8px}
  button[aria-pressed=true]{color:var(--nx-accent);border-color:currentColor}
  .filters span{margin-left:3px;font-variant-numeric:tabular-nums}
  article{padding:var(--nx-pad)}
  article+article{border-top:1px solid var(--nx-line)}
  .line{display:grid;grid-template-columns:minmax(0,1fr) minmax(105px,1fr) auto}
  .name{display:grid;gap:2px;min-width:0}
  .name .muted,code{font:12px var(--nx-mono)}
  .status{gap:6px}
  .badge{font-size:12px;white-space:normal}
  a.btn{text-decoration:none}
  .notice,.diagnosis{padding:10px var(--nx-pad);color:var(--nx-muted)}
  .diagnosis{padding-left:0;color:var(--nx-amber)}
  summary{cursor:pointer;font-weight:550;padding:8px 0;color:var(--nx-accent)}
  .kv{margin:4px 0 0;padding-top:12px;border-top:1px solid var(--nx-line)}
  .log p{padding:8px 0;border-bottom:1px solid var(--nx-line)}
  dialog{width:min(400px,92vw);background:var(--nx-panel);color:var(--nx-ink);border:1px solid var(--nx-line);border-radius:var(--nx-radius);padding:22px}
  dialog::backdrop{background:#121c2c70}
  dialog p{margin:12px 0}
  dialog .actions{margin-top:20px;justify-content:flex-end}
  summary:focus-visible,.filters button:focus-visible{outline:2px solid var(--nx-accent);outline-offset:2px}
  @media(max-width:850px){
    .tools input{width:100%;margin-bottom:0;order:-1}
    .filters{gap:12px}
    .line{grid-template-columns:minmax(0,1fr) auto}
    .line .actions{grid-column:1/-1}
    .status{max-width:140px}
    .btn,summary,.input{min-height:44px}
    summary{display:list-item;padding-top:12px}
    .filters button{font-size:12px}
  }
</style>
