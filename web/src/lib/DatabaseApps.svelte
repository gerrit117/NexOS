<script lang="ts">
  import {api,ApiError} from './api';
  type App={id:string;name:string;state:string};
  type Link={id:string;name:string;engine:string;database:string};
  type Inventory={available:boolean;apps:App[];links:Link[]};
  let {revision,onunauthorized}:{revision:number;onunauthorized:()=>void}=$props();
  let dialog=$state<HTMLDialogElement>(),data=$state<Inventory>(),error=$state(''),busy=$state(false);
  let engine=$state(''),database=$state(''),selected=$state('');
  const links=$derived(data?.links.filter(link=>link.engine===engine&&link.database===database)??[]);
  const choices=$derived(data?.apps.filter(app=>!links.some(link=>app.id===link.id&&app.name===link.name))??[]);
  const app=$derived(choices.find(a=>a.id===selected));

  export function names(id:string,name:string){
    return data?.links.filter(link=>link.engine===id&&link.database===name).map(link=>link.name)??[];
  }
  export function open(id:string,name:string){
    engine=id;database=name;selected='';
    dialog?.showModal();
    void load();
  }
  let sequence=0;
  async function load(change?:Link,remove=false){
    const seq=++sequence;
    busy=true;error='';
    try{
      const result=change?await api<Inventory>('PUT','/databases/apps',{...change,remove}):
        await api<Inventory>('GET','/databases/apps');
      if(seq===sequence){data=result;selected=''}
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else if(seq===sequence)error=e instanceof Error?e.message:'Anfrage fehlgeschlagen.';
    }finally{if(seq===sequence)busy=false}
  }
  $effect(()=>{if(revision>0)void load()});
</script>

<dialog bind:this={dialog} aria-labelledby="apps-title">
  <h2 id="apps-title">Apps · {database}</h2>
  {#if error}<p role="alert">{error}</p>{/if}
  {#each links as link}
    {@const current=data?.apps.find(c=>c.id===link.id&&c.name===link.name)}
    <div class="row">
      <div>{link.name}
        <small>{current?(current.state==='running'?'Läuft':'Gestoppt'):data?.available?'Container fehlt oder wurde ersetzt':'Status unbekannt'}</small>
      </div>
      <button class="btn btn-small" disabled={busy} onclick={()=>load(link,true)}>Zuordnung lösen</button>
    </div>
  {/each}
  {#if choices.length}
    <label>Docker-Container<select class="input" bind:value={selected} disabled={busy}>
      <option value="">Auswählen</option>
      {#each choices as c}<option value={c.id}>{c.name}</option>{/each}
    </select></label>
    <p class="muted">Die Zuordnung dokumentiert die Nutzung. Netzwerk und Zugang bleiben unverändert.</p>
  {:else if !busy&&!links.length&&!error}
    <p>{data?.available?'Keine von NexOS verwalteten Container.':'Docker nicht verfügbar.'}</p>
  {/if}
  <div class="row">
    <button class="btn" onclick={()=>dialog?.close()}>Schließen</button>
    {#if choices.length}<button class="btn btn-primary" disabled={busy||!app} onclick={()=>app&&load({engine,database,id:app.id,name:app.name})}>Zuordnen</button>{/if}
  </div>
</dialog>
<style>
  dialog{background:var(--nx-panel);color:inherit;border:1px solid var(--nx-line);border-radius:1rem;width:min(92vw,29rem);padding:1.3rem;box-sizing:border-box;overflow-wrap:anywhere}
  dialog::backdrop{background:#10182066}
  h2{margin:0;font-size:1.05rem}
  .row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem;padding-top:1rem}
  .row>div{min-width:0}
  label{display:grid;gap:.4rem;margin-top:1rem}
  small{display:block;opacity:.75}
  .input{min-width:0;width:100%;box-sizing:border-box}
</style>
