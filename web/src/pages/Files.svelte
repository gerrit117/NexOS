<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from '../lib/api';
  import {dropTarget,type FileDrag} from '../lib/fileDrag';
  const drag:FileDrag={};
  let revision=$state(0),dual=$state(false),right=$state(''),side=$state(0);
  function toggleSplit(){
    if(!dual&&!right)right=data?.shares.find(f=>f.id!==id)?.id??id;
    side=0;
    dual=!dual;
  }
  function focusPane(node:HTMLElement,index:number){
    const focus=()=>{side=index};
    node.addEventListener('pointerdown',focus,true);
    node.addEventListener('focusin',focus);
    return {destroy(){node.removeEventListener('pointerdown',focus,true);node.removeEventListener('focusin',focus)}};
  }
  import StorageRules from '../lib/StorageRules.svelte';
  import Connections from '../lib/Connections.svelte';
  import NetworkPaths from '../lib/NetworkPaths.svelte';
  import FileBrowser from '../lib/FileBrowser.svelte';
  let {onunauthorized}:{onunauthorized:()=>void}=$props();
  type Account={name:string;groups:string[];disabled:boolean};
  type Policy={smb:boolean;timeMachine?:boolean;rights:Record<string,string>};
  type Net={enabled:boolean;auto:boolean;server:string;workgroup:string};
  type Rule={clients:string[];write:boolean};
  type Data={timeMachineAvailable:boolean;nfsAvailable:boolean;nfsActive:boolean;nfs:{enabled:boolean;auto:boolean;rules:Record<string,Rule>|null};shares:{name:string;id:string;description:string;docker:boolean;path:string}[];users:Record<string,Account>;groups:string[];rules:Record<string,Policy>;network:Net;active:boolean;available:boolean;effective:Record<string,Record<string,string>>};
  let clients=$state(''),write=$state(false),enabled=$state(false),auto=$state(false);
  let cut=$state(false);
  let clip=$state<{source:string;path:string;directory:boolean}[]>([]);
  let view=$state('Dateimanager'),data=$state<Data>(),busy=$state(false),message=$state(''),error=$state('');
  let id=$state(''),policy=$state<Policy>({smb:false,rights:{}}),net=$state<Net>({server:'',workgroup:'',enabled:false,auto:false});
  let group=$state(''),account=$state<Account>({name:'',groups:[],disabled:false}),editing=$state(false),password=$state<HTMLInputElement>();
  const rules=$derived(data?.nfs?.rules??{});
  const current=$derived(data?.shares.find(f=>f.id===id));
  const second=$derived(data?.shares.find(f=>f.id===right)??current);
  const split=$derived(dual&&view==='Dateimanager');
  const names:Record<string,string>={deny:'Kein Zugriff',ro:'Lesen',rw:'Lesen und schreiben'};
  function select(v:string){id=v;clients=rules[v]?.clients.join("\n")??"";write=!!rules[v]?.write;policy=structuredClone($state.snapshot(data?.rules[v]??{smb:false,rights:{}}))}
  function edit(u?:Account){
    account={name:u?.name??'',groups:[...(u?.groups??[])],disabled:!!u?.disabled};
    editing=!!u;if(password)password.value='';
  }
  async function send(op='info',params:object={}){
    if(busy)return;
    busy=true;message='';error='';
    try{
      if(op!=='info'){
        await api('POST','/storage/files',{op,...params});
        if(op==='account')edit();if(op==='group')group='';
        message='Gespeichert';
      }
      data=await api<Data>('POST','/storage/files',{op:'info'});
      net={...data.network};enabled=!!data.nfs?.enabled;auto=!!data.nfs?.auto;
      select(data.shares.some(f=>f.id===id)?id:data.shares[0]?.id??'');
    }catch(e){if(e instanceof ApiError&&e.status===401)onunauthorized();error=e instanceof Error?e.message:'Anfrage fehlgeschlagen.'}
    finally{busy=false;if(password)password.value=''}
  }
  onMount(()=>{void send()});
</script>

<div class="titlebar">
  <h1>Dateien</h1>
  <div class="actions">{#if current&&view==='Dateimanager'}<button class="btn" aria-pressed={dual} onclick={toggleSplit}>{dual?'Ein Fenster':'Zwei Fenster'}</button>{/if}{#if data}<span class="badge">{data.active?'SMB aktiv':'SMB aus'}</span>{/if}<button class="btn" disabled={busy} onclick={()=>{revision++;void send()}}>Aktualisieren</button></div>
</div>
<nav aria-label="Dateidienste" class="tabs">
  {#each ['Dateimanager','Speicherregeln','Freigaben','Dateikonten','SMB','NFS','Verbindungen'] as tab}
    <button class="btn" class:btn-primary={view===tab} aria-pressed={view===tab} disabled={busy} onclick={()=>{view=tab;message=error=''}}>{tab}</button>
  {/each}
</nav>
{#if error}<p role="alert">{error}</p>{/if}
{#if message}<p role="status">{message}</p>{/if}
{#if data}
  {#if view==='Speicherregeln'}
    {#key revision}<StorageRules shares={data.shares} {onunauthorized}/>{/key}
  {:else if view==='Verbindungen'}
    {#key revision}<Connections {onunauthorized}/>{/key}
  {:else if view==='NFS'}
    <div class="cols">
      <section class="panel panelbody">
        <h2>NFSv4 <span class="badge">{data.nfsActive?'Aktiv':'Aus'}</span></h2>
        {#if !data.nfsAvailable}<p class="muted">Zum Starten fehlt nfs-ganesha-vfs.</p>{/if}
        <form onsubmit={e=>{e.preventDefault();void send('nfsNetwork',{enabled,auto})}}>
          <label class="choice"><input type="checkbox" bind:checked={enabled} disabled={!enabled&&(!data.nfsAvailable||!Object.keys(rules).length)} onchange={e=>{if(!e.currentTarget.checked)auto=false}}/> NFS aktivieren</label>
          <label class="choice"><input type="checkbox" bind:checked={auto} disabled={!enabled}/> Beim Systemstart</label>
          <button class="btn btn-primary" disabled={busy||enabled&&!data.nfsAvailable}>NFS anwenden</button>
        </form>
        {#each Object.keys(rules).filter(k=>!data?.shares.some(f=>f.id===k)) as key}
          <p>Offline · {key}</p><button class="btn" disabled={busy} onclick={()=>send('nfsPolicy',{id:key,enabled:false})}>Regel entfernen</button>
        {/each}
      </section>
      <section class="panel panelbody">
        <h2>NFS-Freigaben</h2>
        {#if current}
          <form onsubmit={e=>{e.preventDefault();void send('nfsPolicy',{id,enabled:true,nfs:{clients:clients.trim().split(/[\s,]+/),write}})}}>
            <label>Freigabe<select class="input" value={id} onchange={e=>select(e.currentTarget.value)} disabled={busy}>
              {#each data.shares as f}<option value={f.id}>{f.name}{rules[f.id]?rules[f.id].write?' · Lesen und schreiben':' · Lesen':''}</option>{/each}
            </select></label>
            {#if rules[id]}<NetworkPaths share={current.name} nfs/>{/if}
            <label>Erlaubte Rechner und Netze<textarea class="input" rows="3" placeholder="192.168.1.25&#10;192.168.2.0/24" bind:value={clients} required></textarea></label>
            <label class="choice"><input type="checkbox" bind:checked={write}/> Schreiben erlauben</label>
            <small>Alle Nutzer dieser Rechner erhalten Zugriff auf das gesamte Dataset einschließlich Papierkorb. SMB-Rechte gelten hier nicht.</small>
            {#if data.nfsActive}<small>Änderungen unterbrechen aktive NFS-Verbindungen.</small>{/if}
            <div class="actions">
              <button class="btn btn-primary" disabled={busy||!clients.trim()}>NFS-Regel speichern</button>
              {#if rules[id]}<button class="btn" type="button" disabled={busy} onclick={()=>send('nfsPolicy',{id,enabled:false})}>Regel entfernen</button>{/if}
            </div>
          </form>
        {:else}<p>Keine Freigaben eingerichtet.</p>{/if}
      </section>
    </div>
  {:else if view==='Dateikonten'}
    <div class="cols">
      <section class="panel panelbody">
        <div class="line"><h2>Dateikonten</h2><button class="btn" onclick={()=>edit()}>+ Konto</button></div>
        {#each Object.values(data.users) as u}
          <button class="line user" onclick={()=>edit(u)}><strong>nx_{u.name}</strong><span>{u.disabled?'Gesperrt':u.groups?.join(', ')||'Ohne Gruppe'}</span></button>
        {:else}<p class="muted">Noch keine Dateikonten.</p>{/each}
        <h3>Gruppen</h3>
        <div class="actions">{#each data.groups as g}<span class="badge">{g}</span>{/each}</div>
        <form onsubmit={e=>{e.preventDefault();void send('group',{account:{name:group}})}}>
          <label>Neue Gruppe<input class="input" required pattern={'[a-z][a-z0-9_]{1,23}'} bind:value={group}/></label>
          <button class="btn" disabled={busy}>Gruppe anlegen</button>
        </form>
      </section>
      <section class="panel panelbody">
        <h2>{editing?'Konto bearbeiten':'Neues Dateikonto'}</h2>
        <form autocomplete="off" onsubmit={e=>{e.preventDefault();void send('account',{account,password:password?.value??''})}}>
          <label>Name<input class="input" required pattern={'[a-z][a-z0-9_]{1,23}'} readonly={editing} bind:value={account.name}/></label>
          <small>SMB-Anmeldung als nx_{account.name||'name'} · kein Webzugang</small>
          <label>{editing?'Neues Passwort (optional)':'Passwort · mindestens 12 Zeichen'}<input type="password" class="input" required={!editing} minlength="12" maxlength="128" bind:this={password} autocomplete="new-password"/></label>
          {#each data.groups as g}<label class="choice"><input type="checkbox" value={g} bind:group={account.groups}/>{g}</label>{/each}
          <label class="choice"><input type="checkbox" bind:checked={account.disabled}/> Konto sperren</label>
          <button class="btn btn-primary" disabled={busy||!data.available}>Konto speichern</button>
        </form>
      </section>
    </div>
  {:else if view==='SMB'}
    <section class="panel panelbody">
      <h2>SMB</h2>
      {#if !data.available}<p>Samba ist nicht installiert.</p>{/if}
      <form onsubmit={e=>{e.preventDefault();void send('network',{network:net})}}>
        <label class="choice"><input type="checkbox" bind:checked={net.enabled} onchange={e=>{if(!e.currentTarget.checked)net.auto=false}}/> SMB aktivieren</label>
        <label class="choice"><input type="checkbox" bind:checked={net.auto} disabled={!net.enabled}/> Beim Systemstart starten</label>
        <label>Servername<input class="input" required maxlength="15" bind:value={net.server}/></label>
        <label>Arbeitsgruppe<input class="input" required maxlength="15" bind:value={net.workgroup}/></label>
        <small>Nur Dateikonten · kein Gastzugang. Beim Anwenden werden aktive SMB-Verbindungen getrennt.</small>
        <button class="btn btn-primary" disabled={busy||!data.available}>SMB anwenden</button>
      </form>
    </section>
  {:else if !current}
    <section class="panel panelbody"><h2>Keine gemeinsamen Ordner eingebunden</h2><a href="#/storage">Speicher öffnen</a></section>
  {:else}
    <div class="layout" class:split>
      {#if !split}<aside class="panel panelbody">
        <h2>Ordner</h2>
        {#each data.shares as f}
          <button class="user" use:dropTarget={()=>({drag,id:f.id,dir:'',disabled:view!=='Dateimanager'})} aria-pressed={f.id===id} onclick={()=>{select(f.id);message=''}} disabled={busy}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            {f.name}
          </button>
        {/each}
      </aside>{/if}
      {#if view==='Dateimanager'}
        <div class="pane" class:focused={split&&side===0} use:focusPane={0}>
          {#if split}<select class="input" aria-label="Linke Freigabe" value={id} onchange={e=>select(e.currentTarget.value)}>
            {#each data.shares as share}<option value={share.id}>{share.name}</option>{/each}
          </select>{/if}
          {#key id}<FileBrowser {drag} {revision} active={!split||side===0} activate={()=>side=0} bind:clip bind:cut shares={data.shares} {id} name={current.name} {onunauthorized}/>{/key}
        </div>
        {#if split&&second}
          <div class="pane" class:focused={side===1} use:focusPane={1}>
            <select class="input" aria-label="Rechte Freigabe" value={second.id} onchange={e=>right=e.currentTarget.value}>
              {#each data.shares as share}<option value={share.id}>{share.name}</option>{/each}
            </select>
            {#key second.id}<FileBrowser {drag} {revision} active={side===1} activate={()=>side=1} bind:clip bind:cut shares={data.shares} id={second.id} name={second.name} {onunauthorized}/>{/key}
          </div>
        {/if}
      {:else}
        <section class="panel panelbody">
          <h2>{current.name}</h2>
          {#if current.description}<p>{current.description}</p>{/if}
          <code>{current.path}</code>
          <form onsubmit={e=>{e.preventDefault();void send('policy',{id,policy:{smb:policy.smb,timeMachine:!!(policy.smb&&policy.timeMachine),rights:Object.fromEntries(Object.entries(policy.rights).filter(([,v])=>v))}})}}>
            <label class="choice"><input type="checkbox" bind:checked={policy.smb}/> Über SMB freigeben</label>
            {#if policy.smb}
              <label class="choice"><input type="checkbox" bind:checked={policy.timeMachine} disabled={!data.timeMachineAvailable&&!policy.timeMachine}/> Time Machine</label>
              {#if !data.timeMachineAvailable}<small>Samba-Module für Time Machine fehlen.</small>{/if}
            {/if}
            {#if data.rules[id]?.smb}<NetworkPaths share={current.name}/>{/if}
            <small>Verweigern hat Vorrang. Ohne Erlaubnis bleibt der Zugriff gesperrt.</small>
            {#each [...data.groups.map(g=>'g:'+g),...Object.keys(data.users).map(u=>'u:'+u)] as key}
              <label class="line">{key.startsWith('u:')?'nx_':'Gruppe · '}{key.slice(2)}
                <select class="input" value={policy.rights[key]??''} onchange={e=>policy.rights[key]=e.currentTarget.value}>
                  <option value="">Keine Vorgabe</option><option value="deny">Verweigern</option><option value="ro">Lesen</option><option value="rw">Lesen und schreiben</option>
                </select>
              </label>
            {:else}<small>Zuerst ein Dateikonto anlegen.</small>{/each}
            <button class="btn btn-primary" disabled={busy}>Rechte speichern</button>
          </form>
          <h3>Gespeicherte Rechte</h3>
          {#each Object.entries(data.effective[id]??{}) as [u,access]}<div class="line"><span>nx_{u}</span><b>{names[access]}</b></div>{/each}
        </section>
      {/if}
    </div>
  {/if}
{/if}
<style>
  :global(.nx-drop){outline:2px solid var(--nx-accent);outline-offset:-2px;background:var(--nx-soft)!important}
  .layout,.cols{display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:start}
  .pane{display:grid;min-width:0;gap:8px;grid-template-columns:minmax(0,1fr);container-type:inline-size}
  .focused>select{border-color:var(--nx-accent);box-shadow:0 0 0 1px var(--nx-accent)}
  .layout.split{grid-template-columns:repeat(2,minmax(0,1fr))}
  .split :global(.entries){max-height:52vh;overflow:auto}
  @media(max-width:850px){.layout.split{grid-template-columns:minmax(0,1fr)}}
  .cols{grid-template-columns:repeat(2,minmax(0,1fr))}
  .line,.tabs,.choice,.user{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .line{justify-content:space-between}
  .tabs{margin-bottom:18px}
  .user{background:transparent;cursor:pointer;color:inherit;width:100%;border:0;padding:12px 8px;font:inherit;border-radius:8px;overflow-wrap:anywhere}
  .user:hover,.user[aria-pressed=true]{background:var(--nx-soft);color:var(--nx-accent)}
  svg{width:20px;height:20px}
  form,label{display:grid;gap:8px;min-width:0}
  form{gap:14px;max-width:620px;margin-top:16px}
  .line select{width:auto;max-width:100%}
  button{justify-self:start}
  code{overflow-wrap:anywhere}
  small{color:var(--nx-muted)}
  [role=alert]{color:var(--nx-red)}
  @media(max-width:850px){.layout,.cols{grid-template-columns:minmax(0,1fr)}}
</style>
