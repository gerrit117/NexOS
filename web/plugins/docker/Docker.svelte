<svelte:options customElement={{ tag: 'nexos-plugin-docker', extend: withStyles }} />

<script lang='ts' module>
  import { withStyles } from './shadowStyles';
</script>

<script lang='ts'>
  import { get, PluginApiError, UNAUTHORIZED_EVENT } from './api';
  import { webTarget, appKind, formatPercent, formatBytes, formatDate, portText, stateInfo } from './format';
  import Timers from './Timers.svelte';
  import GroupDialog from './GroupDialog.svelte';
  import ContainerDetail from './ContainerDetail.svelte';
  import type { Container, DockerImage, DockerInfo, DockerNetwork, DockerVolume } from './types';

  // Der Kern setzt apiBase, username und permissions. Die Ansicht wählt der Kern über view: Das Plugin
  // selbst prüft das Recht und antwortet sonst mit 403, das die Seite als Meldung zeigt.
  let { timerAction,groupStatus,groupAction,layout,networkAction,manageList,containerAction, updateCheck, apiBase = '/api/v1/plugins/docker', view = 'operation' }: {
    timerAction?:(method:'GET'|'PUT'|'POST',data?:unknown)=>Promise<any>;
    groupStatus?:(id:number)=>Promise<{state:string;message:string;error?:string}>;
    groupAction?:(method:'GET'|'PUT'|'POST',data?:unknown)=>Promise<any>;
    layout?:(data?:Layout)=>Promise<Layout>;
    networkAction?:(data:Record<string,string>)=>Promise<void>;
    manageList?:()=>void;
    updateCheck?: (id?:string|string[])=>Promise<UpdateStatus>;
    containerAction?: (command:Record<string,string>)=>Promise<void>;
    apiBase?: string;
    view?: 'operation' | 'settings';
  } = $props();


  const suggestions=[['Medien','🎬'],['Datenbanken','🗄️'],['Netzwerk','🌐'],['Smart Home','🏠'],['Sicherung','💾'],['Entwicklung','🛠️'],['Monitoring','📈'],['Cloud','☁️'],['Gaming','🕹️'],['Downloads','📥'],['Archiv','🗃️']];
  const icons=[...suggestions.map(v=>v[1]),'📁','🎧','📷','💬','🔒','🎮','⚡','📚'];
  let board=$state<Layout>({revision:0,folders:[],cards:{}});
  let ready=$state(false),saving=$state(false),layoutError=$state('');
  let query=$state(''),filter=$state(''),tag=$state('');
  let editor=$state(''),key=$state(''),label=$state(''),icon=$state(''),folder=$state(''),tags=$state(''),invalid=$state('');
  let netName=$state(''),removeNet=$state<DockerNetwork>(),confirmNet=$state('');
  let members=$state<string[]>([]),memberSearch=$state('');
  const folded=$derived(board.folders.length>0&&board.folders.every(f=>f.closed));
  function foldAll(){
    const d=copyBoard();
    for(const f of d.folders)f.closed=!folded;
    void saveBoard(d);
  }
  let more=$state(false),expanded=$state('');
  $effect(()=>{
    const load=layout;
    if(!load||view==='settings')return;
    let active=true;
    load().then(d=>{if(active){board=d;ready=true}}).catch(()=>{if(active)layoutError='Persönliche Ansicht nicht verfügbar. Bitte Seite neu laden.'});
    return ()=>{active=false};
  });
  function card(name:string):Card{
    return Object.hasOwn(board.cards,name)?board.cards[name]:{alias:'',icon:'',tags:[],folder:''};
  }
  let containers = $state<Container[]>([]);
  const apps=$derived(containers.filter(c=>!c.backup));
  import {arrange,automatic,compareCards,ensure,insertAt,pictureFrom,type Layout,type Card} from './board';
  import {usageQueue,type Sample} from './usage';
  let picture=$state(''),decoding=$state(false),organizing=$state(false),preferences=$state(false);
  let dragged=$state<{kind:'folder'|'card';name:string}>(),hover=$state('');
  const pinned=$derived(apps.filter(c=>card(c.name).pinned).sort((a,b)=>compareCards(board,a.name,b.name)));
  const metrics=$derived(!!(board.cpu||board.ram||board.network));
  let readings=$state<Record<string,Sample|undefined>>({});
  const usage=$derived(usageQueue(apiBase,(id,s)=>readings[id]=s,unauthorized));
  $effect(()=>{const active=usage;return ()=>active.close()});
  function observe(node:HTMLElement,id:string){
    const active=usage;
    const io=new IntersectionObserver(([entry])=>entry.isIntersecting?active.show(id):active.hide(id));
    io.observe(node);
    return {destroy(){io.disconnect();active.hide(id);delete readings[id]}};
  }
  async function upload(file?:File){
    if(!file||decoding)return;
    decoding=true;invalid='';
    try{picture=await pictureFrom(file);icon=''}
    catch(e){invalid=e instanceof Error?e.message:'Bild nicht lesbar.'}
    finally{decoding=false}
  }
  function setting(field:'cpu'|'ram'|'network'){
    const d=copyBoard();d[field]=!d[field];void saveBoard(d)
  }
  function mode(value:Layout['mode']){const d=copyBoard();d.mode=value;void saveBoard(d)}
  function flag(name:string,field:'favorite'|'pinned'){
    const d=copyBoard(),a=ensure(d,name);
    a[field]=!a[field];void saveBoard(d)
  }
  function place(name:string,folder:string,index:number){
    const d=copyBoard(),names=groups.find(g=>g.name===folder)?.list.map(c=>c.name)??[];
    arrange(d,name,folder,names,index);
    void saveBoard(d);
  }
  function orderFolder(name:string,index:number){
    const d=copyBoard(),item=d.folders.find(f=>f.name===name);
    if(item){d.folders=insertAt(d.folders,item,index);void saveBoard(d)}
  }
  function startOrder(e:DragEvent,kind:'folder'|'card',name:string){
    if(!organizing||searching||saving||!e.dataTransfer){e.preventDefault();return}
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',name);dragged={kind,name}
  }
  function finishOrder(){dragged=undefined;hover=''}
  function dropZone(node:HTMLElement,initial:{folder:string;name?:string}){
    let zone=initial;
    const target=()=>zone.name?'card:'+zone.name:'folder:'+zone.folder;
    function accepts(){
      return dragged&&!saving&&!searching&&organizing&&(dragged.kind==='card'||(!zone.name&&zone.folder));
    }
    function over(e:DragEvent){if(accepts()){e.preventDefault();hover=target()}}
    function leave(){if(hover===target())hover=''}
    function drop(e:DragEvent){
      if(!accepts()||!dragged)return;
      e.preventDefault();
      const {kind,name}=dragged;finishOrder();
      if(kind==='folder')orderFolder(name,board.folders.findIndex(f=>f.name===zone.folder));
      else if(name!==zone.name){
        const list=groups.find(g=>g.name===zone.folder)?.list??[];
        place(name,zone.folder,zone.name?list.findIndex(c=>c.name===zone.name):list.length);
      }
    }
    node.addEventListener('dragover',over);node.addEventListener('dragleave',leave);node.addEventListener('drop',drop);
    return {update(next:typeof initial){zone=next},destroy(){
      node.removeEventListener('dragover',over);node.removeEventListener('dragleave',leave);node.removeEventListener('drop',drop)
    }}
  }
  const allTags=$derived([...new Set(apps.flatMap(c=>card(c.name).tags))].sort());
  const searching=$derived(!!(query.trim()||filter||tag));
  const groups=$derived.by(()=>{
    const buckets=new Map<string,Container[]>();
    for(const c of apps){
      const a=card(c.name);
      if(filter==='favorites'&&!a.favorite)continue;
      if(filter==='updates'&&!available(updates?.results[c.idFull]))continue;
      if(filter==='running'&&c.state!=='running'||filter==='other'&&c.state==='running')continue;
      if(tag&&!a.tags.includes(tag))continue;
      if(![c.name,c.image,a.alias,a.folder,...a.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()))continue;
      if(!buckets.has(a.folder))buckets.set(a.folder,[]);
      buckets.get(a.folder)!.push(c);
    }
    return [...board.folders,{name:'',icon:'',closed:false}].map(f=>{
      const list=buckets.get(f.name)??[];
      list.sort((a,b)=>compareCards(board,a.name,b.name));
      return {...f,list,count:list.filter(c=>available(updates?.results[c.idFull])).length};
    }).filter(g=>g.list.length||(!searching&&(g.name||organizing)));
  });
  function editView(mode:string,name=''){
    const a=card(name),f=board.folders.find(v=>v.name===name);
    key=name;editor=mode;invalid='';memberSearch='';
    members=name&&mode==='folder'?apps.filter(c=>card(c.name).folder===name).map(c=>c.name):[];
    label=mode==='card'?a.alias:name;
    icon=mode==='card'?a.icon:f?.icon??'';
    picture=(mode==='card'?a.picture:f?.picture)??'';
    tags=a.tags.join(', ');folder=a.folder;
  }
  function copyBoard():Layout{return structuredClone($state.snapshot(board))}
  async function saveBoard(d:Layout){
    if(!layout||saving)return;
    saving=true;
    try{
      if(new Blob([JSON.stringify(d)]).size>2*1024*1024)throw Error('Ansicht zu groß. Bitte weniger eigene Bilder verwenden.');
      board=await layout(d);editor='';layoutError='';
      if(tag&&!allTags.includes(tag))tag='';
    }catch(e){
      const msg=e instanceof Error?e.message:'Speichern fehlgeschlagen.';
      if(editor)invalid=msg;else layoutError=msg;
    }finally{saving=false}
  }
  function saveEditor(remove=false){
    const d=copyBoard(),name=label.trim();
    if(editor==='folder'){
      if(!remove&&(!name||d.folders.some(f=>f.name!==key&&f.name.toLowerCase()===name.toLowerCase()))){invalid='Bitte einen freien Ordnernamen wählen.';return}
      const i=d.folders.findIndex(f=>f.name===key);
      if(i<0)d.folders.push({name,picture,icon:icon.trim(),closed:false});
      else{
        if(remove)d.folders.splice(i,1);
        else d.folders[i]={...d.folders[i],name,picture,icon:icon.trim()};
        for(const a of Object.values(d.cards))if(a.folder===key){a.folder=remove?'':name;if(remove)delete a.rank}
      }
      if(!remove)for(const c of apps){
        const prev=card(c.name);
        if(members.includes(c.name))d.cards[c.name]={...prev,folder:name,rank:prev.folder===key&&key?prev.rank:undefined};
        else if(key&&prev.folder===key){d.cards[c.name].folder='';delete d.cards[c.name].rank}
      }
    }else{
      const items=[...new Set(tags.split(',').map(t=>t.trim()).filter(Boolean))];
      if(items.length>12||items.some(t=>t.length>32)){invalid='Maximal zwölf Tags mit je 32 Zeichen.';return}
      if(remove)delete d.cards[key];
      else d.cards[key]={...card(key),rank:folder===card(key).folder?card(key).rank:undefined,alias:name,folder,picture,icon:icon.trim(),tags:items};
    }
    void saveBoard(d);
  }
  function fold(name:string){
    const d=copyBoard(),f=d.folders.find(v=>v.name===name);
    if(f){f.closed=!f.closed;void saveBoard(d)}
  }
  async function changeNetwork(n?:DockerNetwork){
    if(!networkAction||working)return;
    working=true;failure=notice='';
    const name=n?.name??'nx-'+netName.trim();
    try{
      await networkAction(n?{action:'remove',name,id:n.idFull,confirm:confirmNet}:{action:'create',name});
      notice=name+(n?' entfernt.':' erstellt.');netName=confirmNet='';removeNet=undefined;reload++;
    }catch(e){failure=e instanceof Error?e.message:'Netzwerk konnte nicht geändert werden.'}
    finally{working=false}
  }
  function modal(node:HTMLDialogElement){node.showModal()}
  type UpdateResult={checked:number;installed:string;latest:string;error?:string;image:string};
  type UpdateStatus={installing?:string;failed?:Record<string,boolean>;results:Record<string,UpdateResult>;last:number;busy:boolean;only:string;error?:string};
  let updates=$state<UpdateStatus>();
  let checking=$state(false);
  let updateError=$state('');
  let generation=0;
  let timer:ReturnType<typeof setTimeout>;
  let timers=$state<Container[]>();
  let lastGroup=$state(0);
  $effect(()=>{
    const id=lastGroup,status=groupStatus;
    if(!id||!status)return;
    let active=true,timeout:ReturnType<typeof setTimeout>;
    async function refresh(){
      try{
        const job=await status!(id);
        if(!active)return;
        if(['done','failed','canceled'].includes(job.state)){
          lastGroup=0;notice=job.message;failure=job.error??'';reload++;
        }else timeout=setTimeout(refresh,1200);
      }catch{if(active){lastGroup=0;failure='Status unter Aufträge prüfen.'}}
    }
    void refresh();
    return ()=>{active=false;clearTimeout(timeout)};
  });
  let choosing=$state(false),picked=$state<string[]>([]),batch=$state<Container[]>(),rulesMode=$state(false);
  function openBatch(items:Container[],edit=false){
    rulesMode=edit;
    batch=items.filter(c=>c.managed&&!c.backup);
  }
  const eligible=$derived(containers.filter(c=>c.managed&&!c.backup));
  const pendingUpdates=$derived(eligible.filter(c=>available(updates?.results[c.idFull])).length);
  function available(r?:UpdateResult){return !!r?.latest && r.latest!==r.installed}
  function stamp(seconds:number){return new Date(seconds*1000).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'})}
  async function readUpdates(id?:string|string[]){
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
    if(updateCheck && tab==='containers' && !selected){
      void readUpdates();
      return ()=>{generation++;clearTimeout(timer)};
    }
  });

  type Status = { reachable: boolean; engineVersion: string; pluginVersion: string; socket: string };
  let status = $state<Status | null>(null);

  type Tab = 'backups' | 'containers' | 'images' | 'networks' | 'volumes';
  const tabs: { id: Tab; label: string }[] = [

    { id: 'containers', label: 'Container' },
    { id: 'backups', label: 'Sicherungen' },
    { id: 'images', label: 'Images' },
    { id: 'networks', label: 'Netzwerke' },
    { id: 'volumes', label: 'Volumes' },
  ];

  let tab = $state<Tab>('containers');
  let selected = $state<string | null>(null);
  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let error = $state('');
  let reload = $state(0);
  // H5: Schon geladene Bereiche zeigen beim Aktualisieren weiter ihren alten Inhalt.
  let refreshing = $state(false);
  const loaded = new Set<Tab | 'settings'>();

  let info = $state<DockerInfo | null>(null);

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
      if(action==='duplicate'||action==='export')return;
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
          info=status.reachable?await get<DockerInfo>(base,'/info',ac.signal).catch(()=>null):null;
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

  function changeTab(next:Tab){
    more=false;pending=undefined;notice=failure='';removeNet=undefined;confirmNet='';tab=next;
  }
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
{#if info}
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
  {/if}
{:else if selected}
  <ContainerDetail {apiBase} id={selected} onback={back} onunauthorized={unauthorized} />
{:else}
  <div class='bar'>
    <div class='tabs' role='group' aria-label='Bereiche von Docker'>
      <button class="tab" class:active={tab==='containers'} disabled={working} onclick={()=>changeTab('containers')}>Container</button>
      <button class="tab" aria-expanded={more} class:active={tab!=='containers'} onclick={()=>more=!more}>{tab==='containers'?'Weitere':tabs.find(t=>t.id===tab)?.label} ▾</button>
      {#if more}
        <div class="submenu">
          {#each tabs.slice(1) as t}<button class="tab" disabled={working} onclick={()=>changeTab(t.id)}>{t.label}</button>{/each}
          {#if manageList}<button class="tab" onclick={()=>manageList?.()}>Container & Updates</button>{/if}
        </div>
      {/if}
    </div>
    <button class='btn' type='button' disabled={refreshing||working} onclick={() => {pending=undefined;failure=notice='';reload++}}>{refreshing ? 'Lädt …' : 'Neu laden'}</button>
  </div>

  <div class='content' aria-busy={refreshing}>
  {#if phase === 'loading'}
    <p class='muted' role='status'>Lädt …</p>
  {:else if phase === 'error'}
    <div class='alert' role='alert'>
      <p>{error}</p>
      <button class='btn' type='button' onclick={() => reload++}>Erneut versuchen</button>
    </div>
  {:else if tab === 'containers' || tab === 'backups'}

    {#if failure}<p class="alert" role="alert">{failure}</p>{/if}
    {#if notice}<p class="badge ok" role="status">{notice}</p>{/if}
    {#if tab==='backups'}
      <section class="panel"><h2>Frühere Containerstände</h2>
        <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p>
      </section>
      {@render containerTable(containers.filter(c=>c.backup))}
    {:else}
      {@render dashboard()}
    {/if}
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
      {#if networkAction}
        <h2>Eigenes Bridge-Netzwerk</h2>
        <p class="muted">Container im selben Netz erreichen sich über ihren Docker-Namen. Neue Ports werden dadurch nicht veröffentlicht.</p>
        <form class="controls" onsubmit={e=>{e.preventDefault();void changeNetwork()}}>
          <label>nx-<input aria-label="Netzwerkname" required maxlength="44" placeholder="medien" pattern={'[a-z0-9][a-z0-9_\\-]{0,43}'} bind:value={netName}/></label>
          <button class="btn" disabled={working||!netName.trim()}>Netzwerk erstellen</button>
        </form>
        {#if removeNet}
          <div class="confirm">
            <label>Zum Entfernen {removeNet.name} eingeben<input bind:value={confirmNet}/></label>
            <button class="btn" disabled={working} onclick={()=>removeNet=undefined}>Abbrechen</button>
            <button class="btn danger" disabled={working||confirmNet!==removeNet.name} onclick={()=>changeNetwork(removeNet)}>Entfernen bestätigen</button>
          </div>
        {/if}
        {#if failure}<p class="alert" role="alert">{failure}</p>{/if}
        {#if notice}<p role="status">{notice}</p>{/if}
      {/if}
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
                  <td>{n.driver}{#if n.managed&&networkAction}<button class="btn danger" disabled={working||!!n.containers?.length} onclick={()=>{removeNet=n;confirmNet=''}}>Entfernen</button>{/if}</td>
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

{#snippet containerTable(rows:Container[])}
  {#each rows as c,i (c.idFull || c.id)}
    {@const a=card(c.name)}
    {@const st=stateInfo(c.state)}
    {@const stopped=c.state==='exited'||c.state==='created'}
    {@const web=c.state==='running'&&!c.backup?webTarget(c.ports,c.webUI,location.hostname):undefined}
    {@const kind=appKind(c.image)}
    {@const app=c.image.split('@')[0].split('/').pop()?.split(':')[0]}
    <section class="panel app-row" use:dropZone={{folder:a.folder,name:c.name}} class:target={hover==='card:'+c.name} class:tile={!c.backup} aria-label={c.name}>
      {#if !c.backup&&organizing&&!searching}
        <div class="sortline">
          <button class="grip" aria-label={'Verschieben '+c.name} draggable="true" ondragstart={e=>startOrder(e,'card',c.name)} ondragend={finishOrder} onclick={()=>editView('card',c.name)}>⠿ Verschieben</button>
          <button class="mini" aria-label={c.name+' nach oben'} disabled={saving||i===0} onclick={()=>place(c.name,a.folder,i-1)}>↑</button>
          <button class="mini" aria-label={c.name+' nach unten'} disabled={saving||i===rows.length-1} onclick={()=>place(c.name,a.folder,i+1)}>↓</button>
        </div>
      {/if}
      <div class="row">
        <div class="identity">
          <span class="symbol" aria-hidden="true">
            {#if a.picture&&!c.backup}<img alt="" src={'data:image/png;base64,'+a.picture}/>
            {:else if a.icon&&!c.backup}{a.icon}
            {:else if !c.backup&&automatic(c.image)}{automatic(c.image)}{:else}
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
            </svg>{/if}
          </span>
          <div>
            <button class="link" title={(a.alias?a.alias+' · ':'')+c.name+' · '+c.image} type="button" disabled={working} data-id={c.idFull || c.id} onclick={() => open(c)}>{c.original||a.alias||c.name}</button>
            <div class="muted subtitle" title={c.image}>{a.alias?c.name:updates?.results[c.idFull]?.image?.replace('library/','')||c.image.split('@')[0].replace('docker.io/library/','')}</div>
          </div>
        </div>
        <div class="markers">
          {#if choosing&&c.managed&&!c.backup}
            <input type="checkbox" aria-label={'Auswählen '+c.name} bind:group={picked} value={c.idFull}/>
          {/if}
          {#if ready&&!c.backup}
            <button class="mini star" title="Favorit" aria-label={'Favorit '+c.name} aria-pressed={!!a.favorite} disabled={saving} onclick={()=>flag(c.name,'favorite')}>{a.favorite?'★':'☆'}</button>
            <button class="mini" title={a.pinned?'Lösen':'Anheften'} aria-label={'Anheften '+c.name} aria-pressed={!!a.pinned} disabled={saving} onclick={()=>flag(c.name,'pinned')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={a.pinned?'currentColor':'none'} stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h10l-1 8 3 3v1H5v-1l3-3zM12 15v7"/></svg>
            </button>
          {/if}
          <span class="badge {st.tone}" title={c.status}>{st.label}</span>
        </div>
      </div>
      {#if !c.backup&&a.tags.length}<div class="tagline">{#each a.tags as t}<button onclick={()=>tag=tag===t?'':t} aria-pressed={tag===t}>#{t}</button>{/each}</div>{/if}
      {#if c.backup}
        <p class="small mono">{c.name} · Container erstellt {formatDate(c.created)}</p>
        <p class="small muted">{c.original?'Ursprüngliche Neustartregel · '+c.originalPolicy:'Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.'}</p>
        {#each c.mounts??[] as mount}<div class="small mono">{mount.name||mount.source} → {mount.destination}</div>{/each}
      {:else}
        {#if metrics&&c.state==='running'}
          {@const s=readings[c.idFull]}
          <div class="usage" use:observe={c.idFull}>
            {#if board.cpu}<span>CPU <b>{s?formatPercent(s.cpu):'–'}</b></span>{/if}
            {#if board.ram}<span>RAM <b>{s?formatBytes(s.ram):'–'}</b></span>{/if}
            {#if board.network}<span title="Empfangen / Senden">↓ {s?.rx!=null?formatBytes(s.rx)+'/s':'–'} ↑ {s?.tx!=null?formatBytes(s.tx)+'/s':'–'}</span>{/if}
          </div>
        {/if}
        <div class="foot">
          {#if web?.local}<span class="muted small" title={web.url}>WebUI · lokal</span>
          {:else if web}<a class="launch" href={web.url} target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>{/if}
          {#if updateCheck&&c.managed}
            {@const r=updates?.results[c.idFull]}
            {#if updates?.installing===c.idFull}<span class="badge">Update läuft …</span>
            {:else if updates?.busy&&(!updates.only||updates.only.split(',').includes(c.idFull))}<span class="badge">Prüfung läuft …</span>
            {:else if updates?.failed?.[c.idFull]}<span class="badge bad">Update fehlgeschlagen</span>
            {:else if r?.error}<span class="badge bad">Prüfung fehlgeschlagen</span>
            {:else if available(r)}<button class="badge warn" disabled={working||!!updates?.installing} onclick={()=>perform(c,'update')}>Update verfügbar</button>
            {:else if r}<span class="muted small" title={stamp(r.checked)}>✓ Aktuell</span>{/if}
          {/if}
        </div>
        <div class="tools" class:opened={expanded===c.idFull}>
          {#if ready}<button class="plain" disabled={saving} aria-label={'Anpassen '+c.name} onclick={()=>editView('card',c.name)}>Anpassen</button>{/if}
          {#if updateCheck&&c.managed}<button class="plain" disabled={working||checking||updates?.busy||updates?.installing===c.idFull} aria-label={'Updates prüfen für '+c.name} onclick={()=>readUpdates(c.idFull)}>Updates prüfen</button>{/if}
          <button class="plain" aria-label={'Aktionen '+c.name} aria-expanded={expanded===c.idFull} disabled={working} onclick={()=>{pending=undefined;expanded=expanded===c.idFull?'':c.idFull}}>Aktionen {expanded===c.idFull?'▴':'▾'}</button>
        </div>
      {/if}
      {#if c.backup||expanded===c.idFull}
        {#if !c.backup}
          <div class="extra muted">
            <div>{c.status}</div>
            {#each c.ports??[] as p}<div class="mono">{portText(p)}</div>{:else}Keine Ports{/each}
            {#each c.networks??[] as n}<div>{n.name} · {n.ip||'–'}</div>{/each}
            {#if updateCheck&&c.managed}
              {@const r=updates?.results[c.idFull]}
              <div>{r?.error||(r?'Geprüft · '+stamp(r.checked):'Noch nicht geprüft')}</div>
              {#if available(r)}<button class="btn" disabled={working||updates?.busy||!!updates?.installing} onclick={()=>perform(c,'update')}>Update vorbereiten</button>{/if}
            {/if}
          </div>
        {/if}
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
            <button class="btn" disabled={working} onclick={()=>perform(c,'duplicate')}>Duplizieren</button>
            <button class="btn" disabled={working} onclick={()=>perform(c,'export')}>Exportieren</button>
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
      {/if}
    </section>
  {:else}
    <p class="muted">{tab==='backups'?'Noch keine Sicherungen vorhanden.':'Keine Container vorhanden.'}</p>
  {/each}
{/snippet}

{#snippet dashboard()}
  <div class="toolbar">
    {#if timerAction}<button class="btn" onclick={()=>timers=choosing?eligible.filter(c=>picked.includes(c.idFull)):[]}>Zeitpläne</button>{/if}
    {#if groupAction&&eligible.length}
      <button class="btn" aria-pressed={choosing} onclick={()=>{choosing=!choosing;picked=[]}}>{choosing?'Auswahl beenden':'Auswählen'}</button>
      {#if choosing}
        <button class="btn" disabled={!picked.length} onclick={()=>openBatch(eligible.filter(c=>picked.includes(c.idFull)))}>Aktionen ({picked.length})</button>
      {:else}
        <button class="btn" onclick={()=>openBatch(eligible,true)}>Startregeln</button>
      {/if}
    {/if}
    <input type="search" aria-label="Container suchen" placeholder="Name, Image oder Tag suchen" bind:value={query}/>
    <select aria-label="Status filtern" bind:value={filter}>
      <option value="">Alle ({apps.length})</option>
      <option value="running">Laufend ({apps.filter(c=>c.state==='running').length})</option>
      <option value="other">Inaktiv</option>
      <option value="favorites">Favoriten ({apps.filter(c=>card(c.name).favorite).length})</option>
      <option value="updates">Updates ({pendingUpdates})</option>
    </select>
    {#if allTags.length}<select aria-label="Tag filtern" bind:value={tag}><option value="">Alle Tags</option>{#each allTags as t}<option value={t}>{t}</option>{/each}</select>{/if}
    {#if ready}<button class="btn" aria-expanded={preferences} onclick={()=>preferences=!preferences}>Ansicht ▾</button>
      <button class="btn" aria-pressed={organizing} disabled={saving||searching&&!organizing} onclick={()=>{organizing=!organizing;finishOrder()}}>{organizing?'Fertig':'Sortieren'}</button>
      <button class="btn" disabled={saving} onclick={()=>editView('folder')}>+ Ordner</button>{/if}
    {#if updateCheck}<button class="btn" disabled={working||checking||updates?.busy||!eligible.length} onclick={()=>readUpdates('')}>{updates?.busy&&!updates.only?'Prüfung läuft …':'Alle Updates prüfen'}</button>{/if}
  </div>
  {#if updateCheck&&(pendingUpdates||updates?.last)}
    <div class="summary muted">
      {#if pendingUpdates}<button class="badge warn" onclick={()=>{filter='updates';query=tag=''}}>{pendingUpdates} {pendingUpdates===1?'Container-Update':'Container-Updates'}</button>{/if}
      {updates?.last?'Letzte Gesamtprüfung · '+stamp(updates.last):''}
    </div>
  {/if}
  {#if layoutError||updateError||updates?.error}<p class="alert" role="alert">{layoutError||updateError||updates?.error}</p>{/if}
  {#if preferences}
    <div class="preferences panel">
      <div class="modes" role="group" aria-label="Darstellung">
        <button class="tab" disabled={saving} aria-pressed={!board.mode||board.mode==='tiles'} onclick={()=>mode('tiles')}>Kacheln</button>
        <button class="tab" disabled={saving} aria-pressed={board.mode==='list'} onclick={()=>mode('list')}>Liste</button>
        <button class="tab" disabled={saving} aria-pressed={board.mode==='compact'} onclick={()=>mode('compact')}>Kompakt</button>
      </div>
      <div class="modes" role="group" aria-label="Auslastung">
        <button class="tab" disabled={saving} aria-pressed={!!board.cpu} onclick={()=>setting('cpu')}>CPU</button>
        <button class="tab" disabled={saving} aria-pressed={!!board.ram} onclick={()=>setting('ram')}>RAM</button>
        <button class="tab" disabled={saving} aria-pressed={!!board.network} onclick={()=>setting('network')}>Netzwerk</button>
      </div>
    </div>
  {/if}
  {#if pinned.length&&!searching}
    <div class="pins"><strong>Angeheftet</strong>
      {#each pinned as c}
        {@const a=card(c.name)}
        <button class="btn" disabled={working} title={c.name} onclick={()=>open(c)}><span class:online={c.state==='running'}>●</span> {a.alias||c.name}</button>
      {/each}
    </div>
  {/if}
  {#if board.folders.length>1&&!searching}<button class="plain fold" disabled={saving} onclick={foldAll}>{folded?'Alle aufklappen':'Alle zuklappen'}</button>{/if}
  <div class:compact={board.mode==='compact'} class:listing={board.mode==='list'} class:sorting={organizing&&!searching}>
  {#each groups as g,j (g.name)}
    {#if g.name}
      <div class="groupbar" class:target={hover==='folder:'+g.name} use:dropZone={{folder:g.name}}>
        {#if organizing&&!searching}
          <button class="grip" draggable="true" aria-label={'Verschieben Ordner '+g.name} ondragstart={e=>startOrder(e,'folder',g.name)} ondragend={finishOrder} onclick={()=>editView('folder',g.name)}>⠿</button>
          <button class="mini" disabled={saving||j===0} aria-label={'Ordner '+g.name+' nach oben'} onclick={()=>orderFolder(g.name,j-1)}>↑</button>
          <button class="mini" disabled={saving||j>=board.folders.length-1} aria-label={'Ordner '+g.name+' nach unten'} onclick={()=>orderFolder(g.name,j+1)}>↓</button>
        {/if}
        <button class="groupname" disabled={saving||searching} aria-expanded={!g.closed||searching} onclick={()=>fold(g.name)}>
          <span aria-hidden="true">{g.closed&&!searching?'▸':'▾'} {#if g.picture}<img alt="" width="24" height="24" src={'data:image/png;base64,'+g.picture}/>{:else}{g.icon||'📁'}{/if}</span>
          {g.name} <span class="muted">{g.list.length}</span>
          {#if g.count}<span class="badge warn">{g.count} {g.count===1?'Update':'Updates'}</span>{/if}
        </button>
        {#if groupAction&&g.list.some(c=>c.managed&&!c.backup)}
          <button class="plain" aria-label={'Aktionen '+g.name} onclick={()=>openBatch(g.list)}>{searching?'Treffer':'Aktionen'}</button>
        {/if}
        <button class="plain" disabled={saving} aria-label={'Ordner bearbeiten '+g.name} onclick={()=>editView('folder',g.name)}>Bearbeiten</button>
      </div>
    {:else if board.folders.length}<h2 class="groupbar" class:target={hover==='folder:'} use:dropZone={{folder:''}}>Ohne Ordner <span class="muted">{g.list.length}</span></h2>{/if}
    {#if !g.closed||searching}
      {#if g.list.length}<div class="tiles">{@render containerTable(g.list)}</div>
      {:else}<p class="muted">Keine Container</p>{/if}
    {/if}
  {:else}
    <section class="panel">{#if searching}Keine passenden Container. <button class="btn" onclick={()=>query=tag=filter=''}>Filter löschen</button>{:else}Keine Container vorhanden.{/if}</section>
  {/each}
  </div>
  {#if timers&&timerAction}
    <Timers call={timerAction} items={eligible} initial={timers} close={()=>timers=undefined}/>
  {/if}
  {#if batch&&groupAction}
    <GroupDialog schedule={()=>{timers=batch;batch=undefined}} items={batch} edit={rulesMode} call={groupAction} check={readUpdates} close={(msg,id)=>{
      batch=undefined;
      if(id){lastGroup=id;failure=''}
      if(msg){notice=msg;choosing=false;picked=[];reload++}
    }}/>
  {/if}
  {#if editor}
    <dialog use:modal aria-labelledby="edit-title" oncancel={e=>{if(saving||decoding)e.preventDefault();else editor=''}}>
      <form onsubmit={e=>{e.preventDefault();saveEditor()}}>
        <h2 id="edit-title">{editor==='card'?'Anzeige anpassen':key?'Ordner bearbeiten':'Ordner erstellen'}</h2>
        {#if editor==='folder'}
          <label>Ordnername<input maxlength="48" required bind:value={label}/></label>
          {#if !key}<div class="picks">{#each suggestions as s}
            <button type="button" class="btn" onclick={()=>{label=s[0];icon=s[1];picture=''}}>{s[1]} {s[0]}</button>
          {/each}</div>{/if}
        {:else}
          <p class="muted">Docker-Name · {key}</p>
          <label>Anzeigename<input maxlength="64" placeholder={key} bind:value={label}/></label>
          <label>Ordner<select bind:value={folder}><option value="">Ohne Ordner</option>{#each board.folders as f}<option value={f.name}>{f.icon} {f.name}</option>{/each}</select></label>
          <label>Tags, mit Komma trennen<input bind:value={tags} placeholder="Privat, LAN, Test"/></label>
          <div class="picks">{#each allTags.slice(0,12) as t}<button type="button" class="btn" onclick={()=>tags=tags?tags+', '+t:t}>{t}</button>{/each}</div>
        {/if}
        <label>Eigenes Icon · PNG oder SVG<input type="file" accept="image/png,image/svg+xml" disabled={saving||decoding} onchange={e=>upload(e.currentTarget.files?.[0])}/></label>
        {#if picture}<div class="picks"><img width="40" height="40" alt="Eigenes Icon" src={'data:image/png;base64,'+picture}/><button type="button" class="plain" onclick={()=>picture=''}>Bild entfernen</button></div>{/if}
        <label>Symbol<input oninput={()=>picture=''} maxlength="8" placeholder="Automatisch" bind:value={icon}/></label>
        <div class="picks">{#each icons as i}<button type="button" class="btn" aria-pressed={icon===i} onclick={()=>{picture='';icon=icon===i?'':i}}>{i}</button>{/each}</div>
        {#if editor==='folder'&&apps.length}
          <fieldset>
            <legend>Container im Ordner ({members.length})</legend>
            {#if apps.length>8}<input type="search" aria-label="Auswahl durchsuchen" placeholder="Auswahl durchsuchen" bind:value={memberSearch}/>{/if}
            <div class="members">
              {#each apps.filter(c=>[c.name,card(c.name).alias].join(' ').toLowerCase().includes(memberSearch.trim().toLowerCase())) as c (c.name)}
                {@const a=card(c.name)}
                <label><input type="checkbox" value={c.name} bind:group={members}/>
                  <span>{a.alias||c.name}{#if a.alias} · {c.name}{/if}{#if a.folder&&a.folder!==key}<small class="muted"> aus {a.folder} verschieben</small>{/if}</span>
                </label>
              {/each}
            </div>
          </fieldset>
        {/if}
        {#if invalid}<p class="alert" role="alert">{invalid}</p>{/if}
        {#if key&&editor==='folder'}<p class="muted">Beim Auflösen bleiben alle Container unter „Ohne Ordner“ erhalten.</p>{/if}
        <div class="controls">
          {#if key}<button type="button" class="btn danger" disabled={saving||decoding} onclick={()=>saveEditor(true)}>{editor==='card'?'Zurücksetzen':'Ordner auflösen'}</button>{/if}
          <button type="button" class="btn" disabled={saving||decoding} onclick={()=>editor=''}>Abbrechen</button>
          <button class="btn primary" disabled={saving||decoding}>Speichern</button>
        </div>
      </form>
    </dialog>
  {/if}
{/snippet}
