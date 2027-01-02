<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError,bytes,dateTime} from './api';
  import {activity} from './activity.svelte';
  type Archive={engine:string;database:string;target:string;id:string;created:string;bytes:number};
  type Data={available:boolean;archives:Archive[];targets:{name:string;onSystemDisk:boolean}[]};
  let {onunauthorized,revision}:{onunauthorized:()=>void;revision:number}=$props();
  let dialog=$state<HTMLDialogElement>();
  let data=$state<Data>(),item=$state<Archive>(),target=$state(''),engine=$state(''),database=$state('');
  let destination=$state(''),password=$state(''),busy=$state(false),error=$state(''),job=$state(0);
  let ready=$state(false);
  onMount(()=>{ready=true});
  $effect(()=>{if(ready&&revision>=0)void load()});

  function fail(e:unknown){
    if(e instanceof ApiError&&e.status===401)onunauthorized();
    else error=e instanceof Error?e.message:'Anfrage fehlgeschlagen.';
  }
  async function load(){
    error='';
    try{data=await api<Data>('GET','/databases/archives')}catch(e){data=undefined;fail(e)}
  }
  export function open(id:string,name:string,a?:Archive){
    engine=id;database=name;item=a;error='';password='';destination='';
    target=a?.target??data?.targets?.[0]?.name??'';
    dialog?.showModal();
  }
  async function submit(){
    if(busy)return;
    busy=true;error='';
    try{
      const result=await api<{id:number}>('POST','/databases/archives',{
        engine,database,target,password,...(item?{id:item.id,destination}:{})
      });
      job=result.id;
      dialog?.close();
      void activity.refresh();
    }catch(e){fail(e)}finally{password='';busy=false}
  }
  $effect(()=>{
    const current=job?activity.jobs[job]:undefined;
    if(current&&['done','failed','canceled'].includes(current.state)){
      job=0;void load();
    }
  });
</script>
{#if error&&!dialog?.open}<p role="alert">{error}</p>{/if}
{#if job}<p role="status"><a href="#/jobs">Auftrag {job}</a></p>{/if}
{#if data?.archives?.length}
  <section class="panel">
    <h2>Sicherungen</h2>
    {#each data.archives as a}
      <div class="row">
        <div><strong>{a.database}</strong> · {a.engine==='postgresql'?'PostgreSQL':'MariaDB'}
          <div class="muted">{dateTime(a.created)} · {bytes(a.bytes)} · {a.target}</div>
        </div>
        <button class="btn btn-small" onclick={()=>open(a.engine,a.database,a)}>Wiederherstellen</button>
      </div>
    {/each}
  </section>
{/if}
<dialog bind:this={dialog} oncancel={e=>{if(busy)e.preventDefault()}} onclose={()=>{password='';error=''}} aria-labelledby="archive-title">
  <form onsubmit={e=>{e.preventDefault();void submit()}}>
    <h2 id="archive-title">{database} {item?'wiederherstellen':'sichern'}</h2>
    {#if error}<p role="alert">{error}</p>{/if}
    {#if !data?.available}<p>Restic oder Sicherungsdienst nicht verfügbar.</p>
    {:else if !data.targets.length}<p>Kein freigegebenes Sicherungsziel.</p>
    {:else}
      {#if item}
        <small>{dateTime(item.created)} · {target}</small>
        <label>Neue Datenbank<input class="input" bind:value={destination} required pattern="[a-z][a-z0-9_]*" maxlength="40" autocapitalize="off"/></label>
      {:else}
        <label>Sicherungsziel<select class="input" bind:value={target}>
          {#each data.targets as t}<option value={t.name}>{t.name}{t.onSystemDisk?' · Systemlaufwerk':''}</option>{/each}
        </select></label>
      {/if}
      <label>Archivpasswort<input class="input" type="password" autocomplete="new-password" bind:value={password} minlength="12" required placeholder="Mindestens 12 Zeichen"/></label>
    {/if}
    <div class="buttons">
      <button class="btn" type="button" disabled={busy} onclick={()=>dialog?.close()}>Abbrechen</button>
      {#if data?.available&&data.targets.length}<button class="btn btn-primary" disabled={busy||!target||!!item&&database===destination}>{item?'Als Kopie wiederherstellen':'Sichern'}</button>{/if}
    </div>
  </form>
</dialog>
<style>
  section{margin-top:1rem;padding:1rem 1.2rem}
  h2{margin:0;font-size:1.05rem}
  .row,.buttons{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.6rem}
  .row{padding-top:.85rem;margin-top:.85rem;border-top:1px solid var(--nx-line);overflow-wrap:anywhere}
  .row>div{min-width:0}
  dialog{background:var(--nx-panel);color:inherit;border:1px solid var(--nx-line);border-radius:1rem;width:min(92vw,28rem);padding:1.3rem;box-sizing:border-box;overflow-wrap:anywhere}
  dialog::backdrop{background:#10182066}
  form,label{display:grid;gap:1rem;min-width:0}
  label{gap:.4rem}
  .input{min-width:0;width:100%;box-sizing:border-box}
</style>
