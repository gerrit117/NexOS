<script lang="ts">
  import { onMount, onDestroy, tick } from 'svelte';
  import { api, ApiError } from './api';
  import DockerSharePicker from './DockerSharePicker.svelte';
  import { imageRef } from './dockerImage';

  let { mode, close, onlogout, editID='', preparing=false }: { preparing?:boolean;editID?:string; mode:string; close: () => void; onlogout: () => void } = $props();
  type Hit = { repo_name: string; short_description: string; is_official: boolean; star_count: number };
  type Preview = { digest: string; ports: string[]; volumes: string[]; keys: string[] };
  type Job = { state: string; message: string; error?: string; progress: number };
  type Binding = { host?: number; container?: number; ip: string; protocol: string };
  type Mount = { subpath?:string;type: string; source: string; target: string; readOnly: boolean };
  let shares=$state<{id:string;name:string;offline?:boolean}[]>([]);
  async function loadShares(){
    try{shares=await api('GET','/system/docker/shares')}catch{shares=[]}
  }
  $effect(()=>{if(step===1&&mounts.some(m=>m.type==='share'))void loadShares()});
  let webUI=$state('');
  type StartRule={after:Record<string,boolean>;delay:number};
  let managedStart=$state(false),startRule=$state<StartRule>(),transfer=$state(''),changedTag=$state(false);

  type Plan = {managedStart?:boolean;startRule?:StartRule;webUI?:string;name:string;repo:string;tag:string;digest:string;replace?:string;network:string;restart:string;cpus:number;memory:number;env:{key:string;value:string;keep?:boolean}[];ports:Binding[];mounts:Mount[]};
  let managed=$state<{id:string;name:string;state:string}[]>([]);
  let updates=$state<Record<string,{current:Plan;running:boolean;latest:Preview}>>({});
  async function checkUpdate(id:string){
    busy=true;error='';
    try{
      const {plan,running}=await api<{plan:Plan;running:boolean}>('GET','/system/docker/managed?id='+id);
      const latest=await api<Preview>('GET','/system/docker/hub?'+new URLSearchParams({repo:plan.repo,tag:plan.tag}));
      updates[id]={current:plan,running,latest};
    }catch(e){fail(e)}finally{busy=false}
  }
  function prepareUpdate(id:string){
    const u=$state.snapshot(updates[id]);
    original=u.current;running=u.running;applyPlan(u.current,u.latest);
  }
  let original=$state<Plan>();
  let running=$state(false);
  onMount(()=>{if(mode==='duplicate')void transferPlan();else if(mode==='manage'){if(editID&&preparing)void openUpdate(editID);else if(editID)void edit(editID);else void listManaged()}});
  async function openUpdate(id:string){
    await checkUpdate(id);
    const u=updates[id];
    if(!u)return;
    if(u.latest.digest===u.current.digest){error='Das Image ist bereits aktuell.';return}
    prepareUpdate(id);
  }
  async function listManaged(){
    busy=true;
    try{managed=await api<typeof managed>('GET','/system/docker/managed')}
    catch(e){fail(e)}finally{busy=false}
  }
  async function transferPlan(file?:File){
    busy=true;error='';
    try{
      if(file&&file.size>48*1024)throw new Error('Maximal 48 KiB.');
      const {plan:p}=file
        ?await api<{plan:Plan}>('POST','/system/docker/transfer',JSON.parse(await file.text()))
        :await api<{plan:Plan}>('GET','/system/docker/transfer?id='+encodeURIComponent(editID));
      const data=await api<Preview>('GET','/system/docker/hub?'+new URLSearchParams({repo:p.repo,tag:p.tag}));
      if(!file){
        p.name=p.name.slice(0,57)+'-kopie';
        p.webUI='';
        for(const port of p.ports??[])delete port.host;
      }
      for(const m of p.mounts??[]){
        if(m.type==='share'){m.source='';m.subpath='';m.readOnly=true}
        if(!file&&m.type==='bind'&&!m.readOnly)m.source='';
      }
      fromTemplate=true;
      applyPlan(p,data);
      transfer=file?'Import':'Duplikat';
      changedTag=data.digest!==p.digest;
    }catch(e){if(e instanceof SyntaxError)error='Ungültige JSON-Datei.';else fail(e)}
    finally{busy=false}
  }
  function applyPlan(p:Plan,data:Preview){
    managedStart=!!p.managedStart;startRule=p.startRule;transfer='';changedTag=false;
    webUI=p.webUI??'';name=p.name;repo=p.repo;tag=p.tag;network=p.network;restart=p.restart;
    cpus=p.cpus||undefined;memory=p.memory||undefined;
    ports=structuredClone(p.ports||[]);mounts=structuredClone(p.mounts||[]);
    env=(p.env||[]).map(v=>({...v,hidden:true}));
    preview=data;
    void move(1);
  }
  async function edit(id:string){
    busy=true;error='';
    try{
      const data=await api<{plan:Plan;running:boolean}>('GET','/system/docker/managed?id='+id);
      original=data.plan; running=data.running;
      applyPlan(data.plan,{digest:data.plan.digest,keys:[],ports:[],volumes:[]});
    }catch(e){fail(e)}finally{busy=false}
  }
  let configInput=$state<HTMLInputElement>();
  let lockedMounts=$state<Mount[]>([]);
  let sharePicker=$state<Mount>();
  let picker=$state<Mount>();
  let folder=$state('');
  let fresh=$state('');
  let dirs=$state<string[]>([]);
  function child(part:string){return folder?folder+'/'+part:part}
  async function browse(m:Mount,path=''){
    busy=true;error='';
    try{
      const data=await api<string[]>('GET','/system/docker/folders?path='+encodeURIComponent(path));
      dirs=data.sort();folder=path;fresh='';picker=m;
    }catch(e){fail(e)}finally{busy=false}
  }
  let templates=$state<Record<string,Plan>>({});
  let templateName=$state('');
  let saved=$state('');
  let removing=$state('');
  let fromTemplate=$state(false);
  onMount(()=>{if(mode==='new') void loadTemplates()});
  async function loadTemplates(){
    try{templates=await api<Record<string,Plan>>('GET','/system/docker/templates')}
    catch(e){fail(e)}
  }
  async function saveTemplate(){
    if(!preview || busy)return;
    busy=true;error='';
    try{
      const plan={webUI,repo,tag,digest:preview.digest,name,network,restart,cpus:cpus??0,memory:memory??0,
        env:env.map(v=>({key:v.key,value:''})),ports:published,mounts};
      await api('POST','/system/docker/templates',{name:templateName.trim(),plan});
      saved=templateName.trim();templateName='';await loadTemplates();
    }catch(e){fail(e)}finally{busy=false}
  }
  async function removeTemplate(title:string){
    busy=true;error='';
    try{await api('POST','/system/docker/templates',{name:title,remove:true});removing='';await loadTemplates()}
    catch(e){fail(e)}finally{busy=false}
  }
  async function useTemplate(p:Plan){
    busy=true;error='';
    try{
      const data=await api<Preview>('GET','/system/docker/hub?'+new URLSearchParams({repo:p.repo,tag:p.tag}));
      fromTemplate=true;
      applyPlan($state.snapshot(p),data);
    }catch(e){fail(e)}finally{busy=false}
  }
  type App={title:string;description:string;icon:string;repo:string;tag:string;host:number;container:number;target:string;keys:string[]};
  let apps=$state<App[]>([]);
  let filter=$state('');
  let selected=$state<App>();
  onMount(()=>{if(mode==='catalog') void loadApps()});
  async function loadApps(){
    busy=true;
    try{apps=await api<App[]>('GET','/system/docker/catalog')}
    catch(e){fail(e)}finally{busy=false}
  }
  async function useApp(a:App){
    busy=true;error='';
    try{
      const data=await api<Preview>('GET','/system/docker/hub?'+new URLSearchParams({repo:a.repo,tag:a.tag}));
      selected=a;
      applyPlan({repo:a.repo,tag:a.tag,name:a.repo.split('/')[1],digest:data.digest,network:'bridge',restart:'no',cpus:0,memory:0,
        env:a.keys.map(key=>({key,value:''})),ports:[{...port(a.container),host:a.host}],
        mounts:[{...mount(a.target),type:'volume',source:'data'}]},data);
    }catch(e){fail(e)}finally{busy=false}
  }
  let step = $state(0);
  let query = $state('');
  let hits = $state<Hit[]>([]);
  let searched = $state(false);
  let repo = $state('');
  let tag = $state('');
  let tags = $state<string[]>([]);
  let preview = $state<Preview>();
  const updating=$derived(!!original && preview?.digest!==original.digest);
  let name = $state('');
  let env = $state<{key: string; value: string; keep?: boolean; hidden: boolean}[]>([]);
  let ports = $state<Binding[]>([]);
  let mounts = $state<Mount[]>([]);
  type Appdata = {id:string; path:string; admin:boolean};
  let appdata = $state<Appdata>();
  const appMount = $derived(mounts.find(m=>m.type==='appdata'));
  const appPath = $derived([appdata?.path,name].filter(Boolean).join('/'));
  const appShare = $derived(shares.find(s=>s.id===appdata?.id));
  const resolvedMounts = $derived(mounts.map(m=>m.type==='appdata'
    ? {...m,type:'share',source:appdata?.id??'',subpath:appPath,readOnly:false} : m));
  onMount(()=>{
    if(mode!=='manage') void api<Appdata>('GET','/system/docker/appdata').then(a=>{
      if(a.admin && a.id){appdata=a;void loadShares()}
    }).catch(e=>{if(e instanceof ApiError&&e.status===401)onlogout()});
  });
  let network = $state('bridge');
  let bridges=$state<string[]>([]);
  let networkError=$state('');
  onMount(()=>{
    api<{name:string;managed?:boolean}[]|null>('GET','/plugins/docker/networks')
      .then(rows=>bridges=(rows??[]).filter(n=>n.managed).map(n=>n.name).sort())
      .catch(e=>{if(e instanceof ApiError&&e.status===401)onlogout();else networkError='Eigene Netzwerke konnten nicht geladen werden.'});
  });
  let restart = $state('no');
  const automaticStart=$derived(['always','unless-stopped'].includes(restart));
  const guardedStart=$derived(automaticStart&&(managedStart||resolvedMounts.some(m=>m.type==='share')||!!startRule));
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
  const titles = $derived([mode==='manage'?'Container auswählen':mode==='catalog'?'App-Katalog':'Image auswählen', 'Container einrichten', 'Prüfen und starten', 'Installation']);
  async function move(next: number) {
    if(next===0 && (mode==='manage'||mode==='duplicate') && editID){close();return}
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
    if(fromTemplate){preview=undefined;fromTemplate=false}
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
        webUI='';fromTemplate=false;managedStart=false;startRule=undefined;transfer='';changedTag=false; name = repo.split('/')[1];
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
    if(resolvedMounts.some(m=>m.type==='share'&&!shares.some(s=>s.id===m.source&&!s.offline))){error='Freigabe fehlt oder ist gesperrt.';return}
    saved="";
    if(webUI && webUI!=='none' && !published.some(p=>p.protocol==='tcp' && String(p.host)===webUI.split(':')[1])){error='Bitte den WebUI-Port neu auswählen.';return}
    if(selected?.keys.some(k=>!env.some(v=>v.key===k&&v.value.trim()))){error='Bitte die erforderlichen Variablen ausfüllen.';return}
    if(selected?.repo==='library/redis'&&published.some(p=>p.ip!=='127.0.0.1')){error='Die Redis-Vorlage erlaubt nur lokale Ports.';return}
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
        webUI, managedStart:automaticStart&&(managedStart||!!startRule)||undefined,startRule,replace:original?.replace, env: env.map(({key, value,keep}) => ({key, value,keep})), ports: published, mounts:resolvedMounts, appdataTarget:appMount?.target,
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
    <div><p class="muted">{mode==='manage'?'Container bearbeiten':'Container hinzufügen'} · Schritt {step + 1} von 4</p>
      <h1 bind:this={heading} tabindex="-1">{titles[step]}</h1></div>
    <button class="btn" type="button" disabled={busy} onclick={close}>{step === 3 ? 'Zur Docker-Übersicht' : 'Abbrechen'}</button>
  </div>
  <div class="steps" aria-hidden="true">{#each titles as title,i}<span class:filled={i <= step}></span>{/each}</div>
    {#if step===0 && mode==='catalog'}
    <label class="field">Apps suchen<input class="input" placeholder="Name oder Beschreibung" bind:value={filter}/></label>
    <div class="catalog">
      {#each apps.filter(a=>(a.title+' '+a.description+' '+a.repo).toLowerCase().includes(filter.trim().toLowerCase())) as a}
        <section class="panel panelbody">
          <div class="actions">
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              {#if a.icon==='web'}<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>
              {:else}<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>{/if}
            </svg>
            <h2>{a.title}</h2>
          </div>
          <p>{a.description}</p>
          <p class="muted mono">{a.repo}:{a.tag}</p>
          <div class="line"><span>127.0.0.1:{a.host}</span><button class="btn btn-primary" disabled={busy} onclick={()=>useApp(a)}>Einrichten</button></div>
        </section>
      {:else}<p>{busy?'Lädt …':'Keine passende App gefunden.'}</p>{/each}
    </div>
  {:else if step===0 && mode==='manage'}
    <section class="panel panelbody">
      <h2>Von NexOS eingerichtete Container</h2>
      {#each managed as c}
        <div class="row"><div class="row-main"><strong>{c.name}</strong> · {c.state}</div>
          <div class="actions">
            <button class="btn" disabled={busy} onclick={()=>edit(c.id)}>Bearbeiten</button>
            <button class="btn" disabled={busy} onclick={()=>checkUpdate(c.id)}>Update prüfen</button>
          </div></div>
          {#if updates[c.id]}
            {@const u=updates[c.id]}
            <div class="line"><span>{u.current.repo}:{u.current.tag}</span>
            {#if u.current.digest===u.latest.digest}<span class="badge good">Aktuell</span>
            {:else}
              <span class="mono">{u.current.digest.slice(7,19)} → {u.latest.digest.slice(7,19)}</span>
              <button class="btn btn-primary" disabled={busy} onclick={()=>prepareUpdate(c.id)}>Update vorbereiten</button>
            {/if}</div>
          {/if}
      {:else}<p class="muted">{busy?'Lädt …':'Keine verwalteten Container gefunden.'}</p>{/each}
    </section>
  {:else if step===0 && mode==='duplicate'}
    {#if busy}<p>Konfiguration wird geladen …</p>{/if}
  {:else if step === 0}
    <section class="panel panelbody">
      <input hidden type="file" accept=".json,application/json" bind:this={configInput} onchange={e=>{
        const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void transferPlan(file)
      }}/>
      <button class="btn" disabled={busy} onclick={()=>configInput?.click()}>Konfiguration importieren</button>
      {#if Object.keys(templates).length}
        <h2>Meine Vorlagen</h2>
        {#each Object.entries(templates) as [title,p]}
          <div class="line"><strong>{title}</strong><span class="muted">{p.repo}:{p.tag}</span>
            <div class="actions">
              {#if removing===title}
                <button class="btn" disabled={busy} onclick={()=>removeTemplate(title)}>Vorlage endgültig löschen</button>
                <button class="btn" onclick={()=>removing=''}>Behalten</button>
              {:else}
                <button class="btn" disabled={busy} onclick={()=>useTemplate(p)}>Übernehmen</button>
                <button class="btn" disabled={busy} onclick={()=>removing=title}>Löschen</button>
              {/if}
            </div>
          </div>
        {/each}
      {/if}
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
        {#if transfer}
          <p class="muted">{transfer} · Variablenwerte ergänzen und Datenquellen prüfen.</p>
          {#if changedTag}<p class="alert alert-warn">Der Tag verweist inzwischen auf ein anderes Image. Beim Installieren wird die aktuelle Version geladen.</p>{/if}
          {#if startRule}
            <p>Start nach {Object.entries(startRule.after).map(([n,h])=>n+(h?' (Healthcheck)':'')).join(', ')} · {startRule.delay} s</p>
            <button type="button" class="btn" onclick={()=>startRule=undefined}>Startregel weglassen</button>
          {/if}
        {:else if fromTemplate}<p class="alert alert-warn">Vorlage geladen. Bitte Variablenwerte neu eintragen und Ports sowie Datenordner prüfen. Gleiche Quellen können vorhandene Daten verwenden.</p>{/if}
        <div class="fields">
          <label class="field">Containername<input class="input" readonly={!!original} bind:value={name} maxlength="63" required /></label>
          <label class="field">Netzwerk<select class="input" bind:value={network}><option value="bridge">Bridge</option>{#each bridges as net}<option value={net}>{net}</option>{/each}{#if network && !['bridge','none',...bridges].includes(network)}<option value={network}>{network} · prüfen</option>{/if}<option value="none">Kein Netzwerk</option></select>{#if networkError}<small>{networkError}</small>{/if}</label>
          <label class="field">Neustart<select class="input" bind:value={restart}><option value="no">Nie</option><option value="unless-stopped">Außer bei manuellem Stopp</option><option value="always">Immer</option><option value="on-failure">Bei Fehler</option></select></label>
        </div>
        {#if automaticStart}
          {#if startRule||resolvedMounts.some(m=>m.type==='share')}
            <p class="muted">NexOS startet nach Prüfung der Abhängigkeiten.</p>
          {:else}
            <label class="check"><input type="checkbox" bind:checked={managedStart}/> Autostart über NexOS</label>
            <p class="muted">{managedStart?'NexOS prüft die Startregeln alle 30 Sekunden.':'Docker startet unabhängig von den NexOS-Startregeln.'}</p>
          {/if}
        {/if}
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
        <label class="field">WebUI
          <select class="input" bind:value={webUI}>
            <option value="">Automatisch erkennen</option>
            <option value="none">Kein Link</option>
            {#each published.filter(p=>p.protocol==='tcp') as p}
              <option value={'http:'+p.host}>HTTP · {p.host}</option>
              <option value={'https:'+p.host}>HTTPS · {p.host}</option>
            {/each}
          </select>
        </label>
      </section>
      <section class="panel panelbody">
        <div class="line"><h2>Ordner und Volumes</h2>
          {#if appdata && !original && !appMount}
            <button type="button" class="btn" disabled={!appShare||appShare.offline} onclick={()=>mounts.push({...mount(),type:'appdata'})}>+ Appdata</button>
          {/if}<button class="btn" type="button" onclick={() => mounts.push(mount())}>+ Mount</button></div>
        {#if mounts.some(m=>m.type==='bind')}<p class="muted">Host-Ordner · /nexdata/appdata/</p>{/if}
        {#each mounts as m,i}
          <div class="fields">
            <label class="field">Typ<select class="input" bind:value={m.type} onchange={e=>{lockedMounts=lockedMounts.filter(item=>item!==m);m.source='';m.subpath=undefined;m.readOnly=e.currentTarget.value==='share'}}>{#if appdata&&!original&&(!appMount||m.type==='appdata')}<option value="appdata" disabled={!appShare||appShare.offline}>Appdata</option>{/if}<option value="bind">Host-Ordner</option><option value="volume">Docker-Volume</option><option value="share">Gemeinsamer Ordner</option></select></label>
            {#if m.type==='appdata'}
              <div class="field">Neuer Ordner<span class="mono" style="overflow-wrap:anywhere">{appShare?.name??'Nicht verfügbar'}/{appPath}</span></div>
            {:else if m.type==='share'}
              <label class="field">Freigabe<select class="input" required bind:value={m.source} onchange={()=>{lockedMounts=lockedMounts.filter(item=>item!==m);m.subpath=undefined;m.readOnly=true}}><option value="">Ordner wählen</option>
                {#if m.source&&!shares.some(s=>s.id===m.source)}<option value={m.source}>Nicht verfügbar · {m.source}</option>{/if}{#each shares as s}<option value={s.id} disabled={s.offline}>{s.name}{s.offline?' · Nicht verfügbar':''}</option>{/each}</select></label>
              {#if !shares.length}<small>Keine Freigaben verfügbar</small>{/if}
              {#if m.source}
                <button type="button" class="btn" disabled={busy||!shares.some(s=>s.id===m.source&&!s.offline)} onclick={()=>sharePicker=m}>Durchsuchen</button>
              {/if}
            {:else}<label class="field">Quelle<input class="input" required maxlength={m.type==='bind'?240:63} placeholder="z. B. mediendaten" bind:value={m.source}/></label>{/if}
            {#if m.type==='bind'}<button type="button" class="btn" disabled={busy} onclick={()=>browse(m)}>Durchsuchen</button>{/if}
            <label class="field">Pfad im Container<input class="input" required placeholder="/data" bind:value={m.target}/></label>
            {#if m.type!=='appdata'}<label class="check"><input type="checkbox" disabled={lockedMounts.includes(m)} bind:checked={m.readOnly}/> Nur lesen</label>{/if}
            <button type="button" class="btn" aria-label={'Mount entfernen ' + (i+1)} onclick={() => mounts.splice(i,1)}>Entfernen</button>
          </div>
          {#if m.type==='share'&&m.source}
            <p class="mono" style="overflow-wrap:anywhere">{shares.find(s=>s.id===m.source)?.name??'Nicht verfügbar'} / {m.subpath??''}</p>
            {#if sharePicker===m}
              <DockerSharePicker id={m.source} title={shares.find(s=>s.id===m.source)?.name??m.source}
                initial={m.subpath??''} {onlogout} close={()=>sharePicker=undefined}
                choose={(path,locked)=>{
                  lockedMounts=lockedMounts.filter(item=>item!==m);
                  if(locked)lockedMounts.push(m);
                  m.subpath=path;m.readOnly=true;sharePicker=undefined
                }}/>
            {/if}
          {/if}
          {#if picker===m && m.type==='bind'}
            <div class="panel panelbody">
              <div class="line"><strong class="mono">/nexdata/appdata/{folder}</strong>
                <button type="button" class="btn" onclick={()=>picker=undefined}>Schließen</button></div>
              <div class="actions">
                {#if folder}<button type="button" class="btn" disabled={busy} onclick={()=>browse(m,folder.split('/').slice(0,-1).join('/'))}>↑ Eine Ebene höher</button>{/if}
                {#each dirs as dir}<button type="button" class="btn" disabled={busy} onclick={()=>browse(m,child(dir))}>{dir} ›</button>{/each}
              </div>
              <div class="fields">
                <label class="field">Neuer Unterordner<input class="input" placeholder="Optional" maxlength="63" bind:value={fresh}/></label>
                <button type="button" class="btn" disabled={busy||(!folder&&!fresh)||!!fresh&&!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(fresh)} onclick={()=>{m.source=fresh?child(fresh):folder;picker=undefined}}>Ordner übernehmen</button>
              </div>
              <p class="muted">Neue Ordner werden beim Anlegen des Containers erstellt.</p>
            </div>
          {/if}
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
            <label class="field">Name<input class="input" readonly={v.keep} required bind:value={v.key} placeholder="TZ" autocomplete="off"/></label>
            {#if v.keep}
              <span class="muted">Wert bleibt erhalten</span>
              <button type="button" class="btn" onclick={()=>v.keep=false}>Wert ersetzen</button>
            {:else}
            <label class="field">Wert<input class="input" required={fromTemplate || selected?.keys.includes(v.key)} type={v.hidden ? 'password' : 'text'} bind:value={v.value} autocomplete="off"/></label>
            <label class="check"><input type="checkbox" bind:checked={v.hidden}/> Wert verdecken</label>
            {/if}
            <button type="button" class="btn" aria-label={'Variable entfernen ' + (i+1)} onclick={() => env.splice(i,1)}>Entfernen</button>
          </div>
        {/each}
        {#if env.length}<p class="muted">Docker speichert Variablen in der Containerkonfiguration. Verdecken schützt nur die Eingabe.</p>{/if}
      </section>
      <div class="line"><button type="button" class="btn" onclick={() => move(0)}>Zurück</button><button class="btn btn-primary" disabled={busy}>Weiter zur Prüfung</button></div>
    </form>
  {:else if step === 2}
    <section class="panel panelbody">
      <h2>{name}</h2>
      <dl class="kv">
        <dt>Image</dt><dd class="mono">{image}</dd>
        <dt>Netzwerk</dt><dd>{network}</dd>
        <dt>Neustart</dt><dd>{restart}{automaticStart?(guardedStart?' · NexOS':' · Docker'):''}</dd>
        {#if startRule}<dt>Start nach</dt><dd>{Object.keys(startRule.after).join(', ')}</dd>{/if}
        <dt>CPU / RAM</dt><dd>{cpus ?? 'Unbegrenzt'} / {memory ? memory + ' MiB' : 'Unbegrenzt'}</dd>
        <dt>Ports</dt><dd>{#each published as p}<div class="mono">{p.ip}:{p.host} → {p.container}/{p.protocol}</div>{:else}Keine veröffentlicht{/each}</dd>
        <dt>WebUI</dt><dd>{webUI==='none'?'Kein Link':webUI || 'Automatisch'}</dd>
        {#if appMount}<dt>Neuer Appdata-Ordner</dt><dd>{appShare?.name}/{appPath}</dd>{/if}
        <dt>Mounts</dt><dd>{#each resolvedMounts as m}<div class="mono">{m.type==='share'?(shares.find(s=>s.id===m.source)?.name??m.source)+(m.subpath?'/'+m.subpath:''):(m.type==='bind'?'/nexdata/appdata/':'nexos-'+name+'-')+m.source} → {m.target} ({m.readOnly ? 'nur lesen' : 'lesen und schreiben'})</div>{:else}Keine{/each}</dd>
        <dt>Variablen</dt><dd>{env.map(v=>v.key).join(', ') || 'Keine Änderungen'}</dd>
      </dl>
      {#if published.some(p => p.ip === '0.0.0.0')}<p class="alert alert-warn">Mindestens ein Port ist über alle IPv4-Adressen des Servers erreichbar. Prüfe, wer darauf zugreifen kann.</p>{/if}
      {#if original}
        {#if updating}<p class="mono">Update von {original.digest.slice(7,19)} auf {preview?.digest.slice(7,19)}</p>
          <p class="alert alert-warn">Sichere die App-Daten vor dem Update. Eine neue Version kann Datenformate ändern.</p>{/if}
        <p class="alert alert-warn">{running?'Kurze Unterbrechung beim Wechsel.':'Der Container bleibt gestoppt.'} Das Original bleibt unter nx-backup- als gestoppte Sicherung erhalten. Daten in eingebundenen Ordnern und Volumes werden gemeinsam genutzt. Änderungen in der internen Schreibschicht werden nicht übertragen.</p>
      {:else}
      <p class="muted">NexOS lädt das Image von Docker Hub und startet dessen Software. Verwende nur vertrauenswürdige Images.</p>
      {/if}
    </section>
    {#if !appMount}
    <section class="panel panelbody">
      <h2>Als Vorlage speichern</h2>
      <p class="muted">Nur für dein Konto. Variablennamen werden gespeichert, alle Werte bleiben leer.</p>
      <div class="fields">
        <label class="field">Vorlagenname<input class="input" maxlength="60" bind:value={templateName}/></label>
        <button class="btn" disabled={busy||!templateName.trim()} onclick={saveTemplate}>Vorlage speichern</button>
      </div>
      {#if saved}<p role="status">Vorlage „{saved}“ gespeichert.</p>{/if}
    </section>
    {/if}
    <div class="line"><button type="button" disabled={busy} class="btn" onclick={() => move(1)}>Zurück</button>
      <button class="btn btn-primary" disabled={busy} onclick={install}>{updating?'Update laden und übernehmen':original?'Änderungen übernehmen':'Image laden und starten'}</button></div>
  {:else if step === 3}
    <section class="panel panelbody" role="status">
      <h2>{name} · {image}</h2>
      {#if job?.state === 'done'}
        <p class="alert alert-ok">{original?'Änderungen übernommen.':'Container gestartet.'} Den aktuellen Zustand findest du in der Containerliste.</p>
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
  .catalog {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px}
  .catalog svg {color:var(--nx-accent)}
  .mono,strong {overflow-wrap:anywhere}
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
