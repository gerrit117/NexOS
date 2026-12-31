<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';
  type Plan={
    device:string,identity:string,size:number,required:number,blocked?:string,
    parts:{device:string,size:number,format:string,mount?:string}[],
    targets:{identity:string,device:string,mount:string,free:number,blocked?:string}[]
  };
  let {device,size,close,onunauthorized}:{
    device:string,size:(bytes:number)=>string,close:()=>void,onunauthorized:()=>void
  }=$props();
  let dialog:HTMLDialogElement;
  let plan=$state<Plan>(),busy=$state(false),error=$state('');
  async function load(){
    if(busy)return;
    busy=true;error='';
    try{
      const data=await api<Plan[]>('GET','/storage/images');
      const current=data.find(d=>d.device===device);
      if(!current||plan&&plan.identity!==current.identity)throw Error('Laufwerk geändert. Speicherübersicht aktualisieren.');
      plan=current;
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else error=e instanceof Error?e.message:'Laufwerk nicht erreichbar.';
    }finally{busy=false}
  }
  onMount(()=>{dialog.showModal();void load()});
</script>

<dialog bind:this={dialog} aria-labelledby="image-title" onclose={close}>
  <h2 id="image-title">Laufwerksabbild</h2>
  {#if error}<p role="alert">{error}</p>
  {:else if plan}
    <div class="row"><b>/dev/{plan.device}</b><b>{size(plan.size)}</b></div>
    {#each plan.parts as part}
      <div class="row muted">
        <span>{part.device} · {part.format||'Unbekannt'}{part.mount?' · '+part.mount:''}</span>
        <span>{size(part.size)}</span>
      </div>
    {/each}
    {#if plan.blocked}
      <p role="status">{plan.blocked}</p>
    {:else}
      <h3>Sicherungsziel</h3>
      <p class="muted">{size(plan.required)} benötigt, inklusive Reserve</p>
      {#each plan.targets as target}
        <div class="row">
          <div><b>{target.mount}</b><div class="muted">/dev/{target.device}</div></div>
          <div>{size(target.free)} frei
            {#if target.blocked}<div class="warn">{target.blocked}</div>
            {:else}<div class="muted">{size(target.free-plan.required)} übrig</div>{/if}
          </div>
        </div>
      {:else}
        <p>Kein separates Ziel gefunden. Ein ext4- oder XFS-Laufwerk unter /mnt oder /media einhängen.</p>
      {/each}
    {/if}
  {:else if busy}<p role="status">Prüfe Laufwerke …</p>{/if}
  <footer>
    <button class="btn btn-quiet" onclick={load} disabled={busy}>Aktualisieren</button>
    <button class="btn" onclick={()=>dialog.close()}>Schließen</button>
  </footer>
</dialog>

<style>
  dialog{width:min(36rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid var(--nx-line);border-radius:var(--nx-radius);padding:20px;background:var(--nx-panel);color:var(--nx-ink)}
  dialog::backdrop{background:#121c2c70}
  h2{font-size:1.12rem;margin:0 0 16px}
  h3{margin:22px 0 0;font-size:1rem}
  .row,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .row{padding:10px 0;border-top:1px solid var(--nx-line)}
  p{margin:8px 0 14px;line-height:1.5}
  .warn,[role=alert]{color:var(--nx-amber)}
  footer{justify-content:flex-end;margin-top:18px}
</style>
