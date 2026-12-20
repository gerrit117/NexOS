<svelte:options customElement={{ tag: 'nexos-plugin-docker', extend: withStyles }} />

<script lang='ts' module>
  import { withStyles } from './shadowStyles';
</script>

<script lang='ts'>
  import { get, PluginApiError, UNAUTHORIZED_EVENT } from './api';
  import { webTarget, appKind, formatBytes, formatDate, portText, stateInfo } from './format';
  import ContainerDetail from './ContainerDetail.svelte';
  import type { Container, DockerImage, DockerInfo, DockerNetwork, DockerVolume } from './types';

  // Der Kern setzt apiBase, username und permissions. Die Ansicht wählt der Kern über view: Das Plugin
  // selbst prüft das Recht und antwortet sonst mit 403, das die Seite als Meldung zeigt.
  let { containerAction, updateCheck, apiBase = '/api/v1/plugins/docker', view = 'operation' }: {
    updateCheck?: (id?:string)=>Promise<UpdateStatus>;
    containerAction?: (command:Record<string,string>)=>Promise<void>;
    apiBase?: string;
    view?: 'operation' | 'settings';
  } = $props();

  type UpdateResult={checked:number;installed:string;latest:string;error?:string;image:string};
  type UpdateStatus={installing?:string;failed?:Record<string,boolean>;results:Record<string,UpdateResult>;last:number;busy:boolean;only:string;error?:string};
  let updates=$state<UpdateStatus>();
  let checking=$state(false);
  let updateError=$state('');
  let generation=0;
  let timer:ReturnType<typeof setTimeout>;
  const eligible=$derived(containers.filter(c=>c.managed&&!c.backup));
  const pendingUpdates=$derived(eligible.filter(c=>available(updates?.results[c.idFull])).length);
  function available(r?:UpdateResult){return !!r?.latest && r.latest!==r.installed}
  function stamp(seconds:number){return new Date(seconds*1000).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})}
  async function readUpdates(id?:string){
    if(!updateCheck)return;
    clearTimeout(timer);
    const request=++generation;
    checking=id!==undefined;
    try{
      const result=await updateCheck(id);
      if(request!==generation)return;
      if(updates?.installing&&!result.installing)reload++;
      updates=result;updateError='';
    }catch(e){
      if(request===generation){updateError=e instanceof Error?e.message:'Prüfung fehlgeschlagen.';updates=undefined}
    }finally{
      if(request===generation){
        checking=false;
        timer=setTimeout(()=>void readUpdates(),updates?.busy||updates?.installing?1200:30000);
      }
    }
  }
  $effect(()=>{
    void reload;
    if(updateCheck && (tab==='overview'||tab==='containers') && !selected){
      void readUpdates();
      return ()=>{generation++;clearTimeout(timer)};
    }
  });

  type Status = { reachable: boolean; engineVersion: string; pluginVersion: string; socket: string };
  let status = $state<Status | null>(null);

  type Tab = 'backups' | 'overview' | 'containers' | 'images' | 'networks' | 'volumes';
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Übersicht' },
    { id: 'containers', label: 'Container' },
    { id: 'backups', label: 'Sicherungen' },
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
  let pending=$state<{id:string;action:string;current?:Container}>();
  let typed=$state('');
  let target=$state('');
  let working=$state(false);
  let failure=$state('');
  let notice=$state('');
  const verbs:Record<string,string>={stop:'Stoppen',restart:'Neu starten',remove:'Entfernen',discard:'Sicherung entfernen',restore:'Wiederherstellen'};
  function ask(c:Container,action:string){
    failure=notice=typed='';
    target=c.original||('recovered-'+c.idFull.slice(0,12));
    pending={id:c.idFull,action,current:containers.find(x=>x.name===c.original)};
  }
  async function perform(c:Container,action:string){
    if (!containerAction||working)return;
    failure=notice='';
    working=true;
    const cmd:Record<string,string>={id:c.idFull,name:c.name,state:c.state,action};
    if(action!=='start'&&action!=='edit'&&action!=='update')cmd.confirm=(action==='remove'||action==='discard')?typed:c.name;
    if(action==='restore'){
      cmd.target=target;
      if(pending?.current){cmd.current=pending.current.idFull;cmd.currentState=pending.current.state}
    }
    try{
      await containerAction(cmd);
      pending=undefined;
      if(action!=='edit'&&action!=='update'){
        notice=action==='restore'?'Wiederhergestellt als '+target+'.':c.name+' · Aktion ausgeführt.';
        reload++;
      }
    }catch(e){failure=e instanceof Error?e.message:'Aktion fehlgeschlagen.'}
    finally{working=false}
  }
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
        } else if (t === 'containers' || t === 'backups') {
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
        <button class='tab' class:active={tab === t.id} type='button' aria-pressed={tab === t.id} disabled={working} onclick={() => {pending=undefined;notice=failure='';tab=t.id}}>{t.label}</button>
      {/each}
    </div>
    <button class='btn' type='button' disabled={refreshing||working} onclick={() => {pending=undefined;failure=notice='';reload++}}>{refreshing ? 'Aktualisiert …' : 'Aktualisieren'}</button>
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
    {#if updateCheck}{@render checks(true)}{/if}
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
  {:else if tab === 'containers' || tab === 'backups'}
    {#if tab==='containers'&&updateCheck}{@render checks(false)}{/if}
    {#if failure}<p class="alert" role="alert">{failure}</p>{/if}
    {#if notice}<p class="badge ok" role="status">{notice}</p>{/if}
    {#if tab==='backups'}
      <section class="panel"><h2>Frühere Containerstände</h2>
        <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p>
      </section>
    {/if}
    {@render containerTable()}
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
  {#each containers.filter(c=>!!c.backup===(tab==='backups')) as c (c.idFull || c.id)}
    {@const st=stateInfo(c.state)}
    {@const stopped=c.state==='exited'||c.state==='created'}
    {@const web=c.state==='running'&&!c.backup?webTarget(c.ports,c.webUI,location.hostname):undefined}
    {@const kind=appKind(c.image)}
    {@const app=c.image.split('@')[0].split('/').pop()?.split(':')[0]}
    <section class="panel app-row" aria-label={c.name}>
      <div class="row">
        <div class="identity">
          <span class="symbol" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
              {#if c.backup}<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"/>
              {:else if app==='nginx'}<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"/>
              {:else if app==='httpd'}<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"/>
              {:else if app==='redis'}<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>
              {:else if app==='postgres'}<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"/>
              {:else if kind==='web'}<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>
              {:else if kind==='database'}<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>
              {:else if kind==='media'}<circle cx="12" cy="12" r="10"/><path d="M10 7v10l7-5z"/>
              {:else}<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>{/if}
            </svg>
          </span>
          <div>
            <button class="link" type="button" disabled={working} data-id={c.idFull || c.id} onclick={() => open(c)}>{c.original||c.name}</button>
            <div class="mono muted" title={c.image}>{c.image.split('@')[0]}{c.image.includes('@')?' · '+c.image.split('@')[1].slice(7,19):''}</div>
          </div>
        </div>
        <div><span class="badge {st.tone}">{st.label}</span> <span class="muted">{c.status}</span></div>
      </div>
      {#if c.backup}
        <p class="small mono">{c.name} · Container erstellt {formatDate(c.created)}</p>
        <p class="small muted">{c.original?'Ursprüngliche Neustartregel · '+c.originalPolicy:'Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.'}</p>
        {#each c.mounts??[] as mount}<div class="small mono">{mount.name||mount.source} → {mount.destination}</div>{/each}
      {:else}
        <div class="controls">
          {#each c.ports??[] as p}<span class="mono muted">{portText(p)}</span>{:else}<span class="muted">Keine Ports</span>{/each}
          {#if web?.local}<span class="badge" title={web.url}>WebUI · nur auf dem Server</span>
          {:else if web}<a class="btn launch" href={web.url} target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>{/if}
        </div>
      {/if}
      {#if updateCheck && c.managed && !c.backup}<div class="controls">{@render result(c)}</div>{/if}
      {#if containerAction && c.managed && c.idFull}
        <div class="controls">
          {#if c.backup && stopped}
            <button class="btn" disabled={working} onclick={()=>ask(c,'restore')}>Wiederherstellen</button>
            <button class="btn danger" disabled={working} onclick={()=>ask(c,'discard')}>Sicherung entfernen</button>
          {:else if !c.backup && (stopped||c.state==='running')}
            {#if stopped}
              <button class="btn" disabled={working} onclick={()=>perform(c,'start')}>Starten</button>
            {:else}
              <button class="btn" disabled={working} onclick={()=>ask(c,'stop')}>Stoppen</button>
              <button class="btn" disabled={working} onclick={()=>ask(c,'restart')}>Neu starten</button>
            {/if}
            <button class="btn" disabled={working} onclick={()=>perform(c,'edit')}>Bearbeiten</button>
            {#if stopped}<button class="btn danger" disabled={working} onclick={()=>ask(c,'remove')}>Entfernen</button>{/if}
          {:else}<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>{/if}
        </div>
      {:else if containerAction}<p class="small muted">Extern verwaltet · nur Anzeige</p>{/if}
      {#if pending?.id===c.idFull}
        {@const op=pending.action}
        {@const deleting=op==='remove'||op==='discard'}
        <div class="confirm">
          <strong>{verbs[op]} · {c.name}</strong>
          {#if deleting}
            <p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p>
            <label>Zum Bestätigen den Namen eingeben<input autocomplete="off" disabled={working} bind:value={typed}/></label>
          {:else if op==='restore'}
            {#if !c.original}<label>Freier Containername<input bind:value={target} disabled={working} maxlength="63"/></label>{/if}
            {#if pending.current}
              <p>Der aktuelle Container „{target}“ wird selbst zur Sicherung. {pending.current.state==='running'?'Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet.':'Der wiederhergestellte Container bleibt gestoppt.'}</p>
            {:else}<p>Der Container wird unter „{target}“ ohne sofortigen Start wiederhergestellt.</p>{/if}
            <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>
          {:else}<p>Die Anwendung wird {op==='restart'?'kurz unterbrochen und neu gestartet':'bis zum nächsten Start angehalten'}.</p>{/if}
          <div class="controls">
            <button class="btn" disabled={working} onclick={()=>pending=undefined}>Abbrechen</button>
            <button class="btn" class:danger={deleting} disabled={working||(deleting&&typed!==c.name)||(op==='restore'&&!target.trim())} onclick={()=>perform(c,op)}>{working?'Bitte warten …':verbs[op]+' bestätigen'}</button>
          </div>
        </div>
      {/if}
    </section>
  {:else}
    <p class="muted">{tab==='backups'?'Noch keine Sicherungen vorhanden.':'Keine Container vorhanden.'}</p>
  {/each}
{/snippet}

{#snippet checks(showRows:boolean)}
  <section class="panel" aria-label="Image-Updates">
    <div class="row">
      <div>
        <h2>Image-Updates {#if pendingUpdates}<span class="badge warn">{pendingUpdates} verfügbar</span>{/if}</h2>
        <span class="muted small">{updates?.last?'Letzte Gesamtprüfung · '+stamp(updates.last):'Noch keine Gesamtprüfung'}</span>
      </div>
      <button class="btn" disabled={working||checking||updates?.busy||!eligible.length} onclick={()=>readUpdates('')}>
        {updates?.busy&&!updates.only?'Prüfung läuft …':'Alle Updates prüfen'}
      </button>
    </div>
    {#if updateError||updates?.error}<p class="alert" role="alert">{updateError||updates?.error}</p>{/if}
    {#if !eligible.length}<p class="muted">Keine von NexOS verwalteten Container vorhanden.</p>
    {:else if showRows}
      {#each eligible as c (c.idFull)}
        <div class="row check-row"><strong>{c.name}</strong><div class="controls">{@render result(c)}</div></div>
      {/each}
    {/if}
  </section>
{/snippet}

{#snippet result(c:Container)}
  {@const r=updates?.results[c.idFull]}
  {@const busy=updates?.busy&&(!updates.only||updates.only===c.idFull)}
  {@const installing=updates?.installing===c.idFull}
  {#if installing}<span class="badge" role="status">Update läuft …</span>
  {:else if busy}<span class="badge" role="status">Prüfung läuft …</span>
  {:else if updates?.failed?.[c.idFull]}<span class="badge bad">Update fehlgeschlagen · siehe Aufträge</span>
  {:else if !r}<span class="badge">Noch nicht geprüft</span>
  {:else}
    {#if r.error}<span class="badge bad">Prüfung fehlgeschlagen</span><span class="muted">{r.error}</span>{/if}
    {#if available(r)}<span class="badge warn">{r.error?'Zuletzt Update verfügbar':'Update verfügbar'}</span>
    {:else if !r.error}<span class="badge ok">Aktuell</span>{/if}
    <span class="muted small">{stamp(r.checked)}</span>
  {/if}
  <button class="btn" disabled={installing||working||checking||updates?.busy} aria-label={'Updates prüfen für '+c.name} onclick={()=>readUpdates(c.idFull)}>Updates prüfen</button>
  {#if available(r)&&!busy&&!installing}
    <button class="btn launch" disabled={working||checking||updates?.busy} onclick={()=>perform(c,'update')}>Update vorbereiten</button>
  {/if}
{/snippet}
