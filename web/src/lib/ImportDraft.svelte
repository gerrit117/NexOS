<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';
  import type {UnraidPool} from './unraid';
  type Candidate={identity?:string,device:string,blocked:string,open:boolean};
  type Draft={source:'unraid'|'zfs',identities:string[],unraid?:UnraidPool};
  type RecordState={revision:number,draft:Draft|null,recovery?:{state:string,message:string,blocked:boolean}};
  let {step,candidates,selected,source,expected,resume,close,onunauthorized,working=$bindable(false)}:{
    step:number,candidates:Candidate[],selected:Candidate[],source:string,expected?:UnraidPool,
    resume:(source:string,devices:string[],pool?:UnraidPool)=>void,
    close:()=>void,onunauthorized:()=>void,working?:boolean
  }=$props();
  let saved=$state<RecordState>(),error=$state(''),discard=$state(false),replace=$state(false);
  const draft=$derived(saved?.draft);
  const matched=$derived((draft?.identities??[]).map(id=>candidates.filter(c=>c.identity===id)));
  const issues=$derived(matched.map(group=>{
    if(!group.length)return 'Nicht gefunden';
    if(group.length>1)return 'Kennung mehrfach vorhanden';
    const c=group[0];
    const reason=c.blocked||(c.open?'Bereits geöffnet':'');
    return reason?'/dev/'+c.device+' · '+reason:'';
  }));
  const missing=$derived(issues.some(Boolean));
  const saveable=$derived(selected.length>0&&selected.length<=32&&selected.every(c=>c.identity&&!c.open));
  async function request(action:'get'|'save'|'clear'){
    if(action!=='get')working=true;
    error='';
    try{
      const data=action==='save'?{revision:saved?.revision,draft:{
        source:source==='Unraid'?'unraid':'zfs',identities:selected.map(c=>c.identity),unraid:expected
      }}:action==='clear'?{revision:saved?.revision,clear:true}:undefined;
      const result=await api<RecordState>(data?'PUT':'GET','/storage/import-draft',data);
      if(Number.isInteger(result.revision))saved=result;
      discard=false;replace=false;
      if(action==='save')close();
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else error=e instanceof Error?e.message:'Entwurf nicht erreichbar.';
    }finally{if(action!=='get')working=false}
  }
  onMount(()=>{void request('get')});
</script>

{#if step===1&&draft}
  <section aria-label="Gespeicherte Auswahl">
    <strong>{draft.unraid?.name??(draft.source==='unraid'?'Unraid':'ZFS')} · {matched.length} {matched.length===1?'Gerät':'Geräte'}</strong>
    {#if saved?.recovery}
      <div role="status">{saved.recovery.message}</div>
      {#if saved.recovery.blocked}<button class="btn btn-quiet" onclick={()=>request('get')}>Status prüfen</button>{/if}
    {/if}
    {#if missing&&!saved?.recovery?.blocked}
      <div role="status">
        {#each issues as issue,i}
          {#if issue}<p>Gerät {i+1} · {issue}</p>{/if}
        {/each}
      </div>
    {/if}
    <div class="actions">
      {#if discard}
        <button class="btn" disabled={working} onclick={()=>request('clear')}>Entwurf verwerfen</button>
        <button class="btn btn-quiet" disabled={working} onclick={()=>discard=false}>Abbrechen</button>
      {:else}
        <button class="btn" disabled={working||missing||saved?.recovery?.blocked} onclick={()=>resume(draft!.source==='unraid'?'Unraid':'Anderes ZFS-System',matched.map(group=>group[0].device),draft!.unraid)}>Auswahl fortsetzen</button>
        <button class="btn btn-quiet" disabled={working} onclick={()=>discard=true}>Verwerfen</button>
      {/if}
    </div>
  </section>
{:else if step===2&&saveable&&saved}
  <div class="actions">
    {#if draft&&replace}
      <button class="btn" disabled={working} onclick={()=>request('save')}>Entwurf ersetzen</button>
      <button class="btn btn-quiet" disabled={working} onclick={()=>replace=false}>Abbrechen</button>
    {:else}
      <button class="btn btn-quiet" disabled={working} onclick={()=>draft?replace=true:request('save')}>Speichern und schließen</button>
    {/if}
  </div>
{/if}
{#if error}<p role="alert">{error}</p>{/if}
<style>
  section{padding:10px 0;border-bottom:1px solid var(--nx-line);margin-bottom:14px;overflow-wrap:anywhere}
  p{color:var(--nx-amber)}
</style>
