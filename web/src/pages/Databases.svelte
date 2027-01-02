<script lang="ts">
  import DatabaseApps from '../lib/DatabaseApps.svelte';
  let apps=$state<DatabaseApps>();
  import DatabaseArchives from '../lib/DatabaseArchives.svelte';
  let archives:DatabaseArchives;
  let revision=$state(0);
  import {onMount} from 'svelte';
  import {api, ApiError, bytes} from '../lib/api';

  type Engine = {
    id:'postgresql'|'mariadb';
    state:'online'|'missing'|'unavailable';
    version?:string;
    port?:number;
    usage?:Record<string,{bytes:number;connections:number}>;
    databases:string[];managed?:string[];pending?:string[];
  };
  let {onunauthorized}:{onunauthorized:()=>void}=$props();
  const names={postgresql:'PostgreSQL',mariadb:'MariaDB'};
  const states={online:'Aktiv',missing:'Nicht installiert',unavailable:'Nicht erreichbar'};
  let engines=$state<Engine[]>([]), busy=$state(false), error=$state(''), query=$state('');
  const count=$derived(engines.reduce((n,e)=>n+e.databases.length,0));
  const filter=$derived(query.trim().toLowerCase());

  let dialog:HTMLDialogElement;
  let engine=$state<Engine['id']>('postgresql'),database=$state(''),issue=$state(''),creating=$state(false);
  let credentials=$state<{user:string;password:string}>();
  let verified=$state(false);
  const pending=$derived(engines.find(e=>e.id===engine)?.pending?.includes(database));
  async function checkAccess(){
    if(submitting)return;
    submitting=true;
    issue='';
    verified=false;
    credentials=undefined;
    try{
      await api('POST','/databases/check',{engine,database});
      verified=true;
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else issue=e instanceof Error?e.message:'Anmeldung fehlgeschlagen.';
    }finally{submitting=false}
  }
  let changing=$state(false),changed=$state(false);
  async function rotate(){
    if(submitting)return;
    submitting=true;
    issue='';
    credentials=undefined;
    try{
      verified=false;
      await api('POST','/databases/password',{engine,database});
      changed=true;
      changing=false;
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else issue=e instanceof Error?e.message:'Passwortwechsel fehlgeschlagen.';
    }finally{await load();submitting=false}
  }
  let submitting=$state(false);
  const online=$derived(engines.filter(e=>e.state==='online'));

  function open(id:Engine['id'],name=''){
    database=name;
    engine=id;
    creating=!name;
    changing=false;changed=false;verified=false;
    issue='';
    credentials=undefined;
    dialog.showModal();
  }
  async function submit(){
    if(submitting)return;
    submitting=true;
    issue='';
    try{
      if(creating){
        await api('POST','/databases',{engine,database});
        creating=false;
        await load();
      }else{
        credentials=await api<{user:string;password:string}>('POST','/databases/access',{engine,database});
      }
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else issue=e instanceof Error?e.message:'Anfrage fehlgeschlagen.';
    }finally{submitting=false}
  }

  async function load(){
    if(busy)return;
    busy=true;
    error='';
    try{
      engines=await api<Engine[]>('GET','/databases');
      revision++;
      if(!count)query='';
    }catch(e){
      engines=[];
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else error=e instanceof Error?e.message:'Abfrage fehlgeschlagen.';
    }finally{busy=false}
  }
  onMount(()=>{void load()});
</script>

<div class="titlebar">
  <h1>Datenbanken</h1>
  <div class="actions">
  {#if online.length}<button class="btn btn-primary" disabled={busy} onclick={()=>open(online[0].id)}>Neue Datenbank</button>{/if}
  <button class="btn" disabled={busy} onclick={load}>{busy?'Lädt …':'Aktualisieren'}</button>
  </div>
</div>
{#if error}<p role="alert" class="alert alert-error">{error}</p>{/if}
{#if count}
  <input class="input search" aria-label="Datenbanken suchen" placeholder="Datenbanken suchen" type="search" bind:value={query}/>
{/if}
{#each engines as engine (engine.id)}
  {@const matches=engine.databases.filter(name=>name.toLowerCase().includes(filter))}
  <section class="panel" aria-label={names[engine.id]}>
    <header>
      <div>
        <h2>{names[engine.id]}</h2>
        {#if engine.version}<small class="muted">{engine.version.split(/[ -]/)[0]} · Port {engine.port}</small>{/if}
      </div>
      <span class="badge" class:good={engine.state==='online'}>{states[engine.state]}</span>
    </header>
    {#if engine.state==='online'}
      <ul>
        {#each matches as name}
          {@const linked=apps?.names(engine.id,name)??[]}
          {@const usage=Object.hasOwn(engine.usage??{},name)?engine.usage?.[name]:undefined}
          <li><span>{name}
            {#if usage}
              <small class="muted">{engine.id==='mariadb'?'≈ ':''}{bytes(usage.bytes)} · {usage.connections===1?'1 Verbindung':usage.connections+' Verbindungen'}</small>
            {/if}{#if engine.pending?.includes(name)}<small>Passwortwechsel offen</small>{/if}{#if linked.length}<small class="muted">{linked.join(', ')}</small>{/if}</span>
            {#if engine.managed?.includes(name)}
              <div class="actions">
                <button class="btn btn-small" onclick={()=>apps?.open(engine.id,name)}>Apps</button>
                <button class="btn btn-small" onclick={()=>archives.open(engine.id,name)}>Sichern</button>
                <button class="btn btn-small" onclick={()=>open(engine.id,name)}>Zugang</button>
              </div>
            {/if}
          </li>
        {:else}
          <li class="muted">{filter?'Keine Treffer':'Keine App-Datenbanken'}</li>
        {/each}
      </ul>
    {/if}
  </section>
{/each}
<DatabaseApps bind:this={apps} {revision} {onunauthorized}/>
<DatabaseArchives bind:this={archives} {revision} {onunauthorized}/>
<dialog bind:this={dialog} oncancel={e=>{if(submitting)e.preventDefault()}} onclose={()=>credentials=undefined} aria-labelledby="db-title">
  <form onsubmit={e=>{e.preventDefault();if(!changing)void submit()}}>
    <h2 id="db-title">{creating?'Neue Datenbank':database}</h2>
    {#if creating}
      <label>Server<select class="input" bind:value={engine} disabled={submitting}>
        {#each online as item}<option value={item.id}>{names[item.id]} {item.version?.split(/[ -]/)[0]}</option>{/each}
      </select></label>
      <label>Datenbankname<input class="input" bind:value={database} disabled={submitting} required maxlength="40" pattern="[a-z][a-z0-9_]*" placeholder="z. B. fotos" autocapitalize="off" spellcheck="false"/></label>
      <small class="muted">Mit einem Kleinbuchstaben beginnen. Ziffern und Unterstriche sind erlaubt.</small>
      {#if database}<p>Benutzer <strong>nx_{database}</strong></p>{/if}
    {:else}
      <div>{names[engine]} · 127.0.0.1 · Port {engines.find(e=>e.id===engine)?.port}</div>
      <label>Benutzer<input class="input" readonly value={'nx_'+database}/></label>
      {#if !changing}
        <button type="button" class="btn" disabled={submitting} onclick={checkAccess}>Zugang prüfen</button>
        {#if verified}<p role="status">Anmeldung erfolgreich</p>{/if}
      {/if}
      {#if changing}
        {@const linked=apps?.names(engine,database)??[]}
        <p>Nach dem Wechsel brauchen Apps das neue Passwort für die nächste Anmeldung.</p>
        {#if linked.length}<p>Zugeordnet · {linked.join(', ')}</p>{/if}
        <div class="actions">
          <button type="button" class="btn" disabled={submitting} onclick={()=>changing=false}>Abbrechen</button>
          <button type="button" class="btn btn-primary" disabled={submitting} onclick={rotate}>Neues Passwort erzeugen</button>
        </div>
      {:else if changed}
        <p role="status">Passwort geändert</p>
      {:else}
        <button type="button" class="btn" disabled={submitting} onclick={()=>{changing=true;credentials=undefined;issue=''}}>{pending?'Passwortwechsel fortsetzen':'Passwort ändern'}</button>
      {/if}
      {#if credentials}<label>Passwort<input class="input" readonly autocomplete="off" value={credentials.password} onfocus={e=>e.currentTarget.select()}/></label>{/if}
    {/if}
    {#if issue}<p role="alert">{issue}</p>{/if}
    {#if !changing}
    <div class="actions">
      <button type="button" class="btn" disabled={submitting} onclick={()=>dialog.close()}>{creating?'Abbrechen':'Schließen'}</button>
      {#if !credentials}<button class="btn btn-primary" disabled={submitting}>{submitting?'Bitte warten …':creating?'Anlegen':'Passwort anzeigen'}</button>{/if}
    </div>
    {/if}
  </form>
</dialog>
<style>
  .actions,li{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;justify-content:space-between}
  dialog{background:var(--nx-panel);color:inherit;border:1px solid var(--nx-line);border-radius:1rem;width:min(92vw,28rem);padding:1.3rem;box-sizing:border-box;overflow-wrap:anywhere}
  dialog::backdrop{background:#10182066}
  form,label{display:grid;gap:1rem;min-width:0}
  label{gap:.4rem}
  .input{box-sizing:border-box;min-width:0;width:100%}
  form p{margin:0}
  li span{min-width:0}
  li small{display:block}
  .search{width:min(100%,26rem);box-sizing:border-box}
  section{margin-top:1rem}
  header{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;justify-content:space-between;padding:1rem 1.2rem}
  h2{margin:0;font-size:1.05rem}
  ul{list-style:none;padding:0;margin:0}
  li{padding:.85rem 1.2rem;border-top:1px solid var(--nx-line);overflow-wrap:anywhere}
</style>
