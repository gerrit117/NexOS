<script lang="ts">
  import {onMount} from 'svelte';
  import {api, ApiError} from '../lib/api';

  type Engine = {
    id:'postgresql'|'mariadb';
    state:'online'|'missing'|'unavailable';
    version?:string;
    port?:number;
    databases:string[];
  };
  let {onunauthorized}:{onunauthorized:()=>void}=$props();
  const names={postgresql:'PostgreSQL',mariadb:'MariaDB'};
  const states={online:'Aktiv',missing:'Nicht installiert',unavailable:'Nicht erreichbar'};
  let engines=$state<Engine[]>([]), busy=$state(false), error=$state(''), query=$state('');
  const count=$derived(engines.reduce((n,e)=>n+e.databases.length,0));
  const filter=$derived(query.trim().toLowerCase());

  async function load(){
    if(busy)return;
    busy=true;
    error='';
    try{
      engines=await api<Engine[]>('GET','/databases');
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
  <button class="btn" disabled={busy} onclick={load}>{busy?'Lädt …':'Aktualisieren'}</button>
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
          <li>{name}</li>
        {:else}
          <li class="muted">{filter?'Keine Treffer':'Keine App-Datenbanken'}</li>
        {/each}
      </ul>
    {/if}
  </section>
{/each}
<style>
  .search{width:min(100%,26rem);box-sizing:border-box}
  section{margin-top:1rem}
  header{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;justify-content:space-between;padding:1rem 1.2rem}
  h2{margin:0;font-size:1.05rem}
  ul{list-style:none;padding:0;margin:0}
  li{padding:.85rem 1.2rem;border-top:1px solid var(--nx-line);overflow-wrap:anywhere}
</style>
