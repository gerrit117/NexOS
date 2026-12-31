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
  let plan=$state<Plan>(),busy=$state(false),error=$state('');
  let dialog:HTMLDialogElement;
  let target=$state(''),password=$state(''),repeat=$state(''),confirm=$state(''),problem=$state('');
  let job=$state<number>();
  const destination=$derived(plan?.targets.find(t=>t.identity===target&&!t.blocked));
  async function save(){
    if(!plan||!destination||busy||password!==repeat||confirm!==plan.device)return;
    const bytes=new TextEncoder().encode(password);
    if(bytes.length<12||bytes.length>512||password.trim()!==password){problem='12 bis 512 Byte, ohne Leerzeichen am Rand.';bytes.fill(0);return}
    const input={source:plan.identity,target,confirm,password:btoa(String.fromCharCode(...bytes))};
    bytes.fill(0);
    password=repeat=problem='';
    busy=true;
    try{
      const data=await api<{id:number}>('POST','/storage/images',input);
      job=data.id;
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else problem=e instanceof Error?e.message:'Sicherung nicht gestartet.';
    }finally{input.password='';busy=false}
  }
  async function load(){
    if(busy)return;
    busy=true;error=target=confirm=password=repeat=problem='';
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

<dialog bind:this={dialog} aria-labelledby="image-title" oncancel={e=>{if(busy)e.preventDefault()}} onclose={close}>
  <h2 id="image-title">Laufwerksabbild</h2>
  {#if job}
    <p role="status">Auftrag #{job} · <a href="#/jobs" onclick={()=>dialog.close()}>Fortschritt anzeigen</a></p>
  {:else if error}<p role="alert">{error}</p>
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
      {#each plan.targets as choice}
        <div class="row">
          <label><input type="radio" name="target" disabled={busy||!!choice.blocked} bind:group={target} value={choice.identity}/>
            <span><b>{choice.mount}</b><span class="muted"> · /dev/{choice.device}</span></span>
          </label>
          <div>{size(choice.free)} frei
            {#if choice.blocked}<div class="warn">{choice.blocked}</div>
            {:else}<div class="muted">{size(choice.free-plan.required)} übrig</div>{/if}
          </div>
        </div>
      {:else}
        <p>Kein separates Ziel gefunden. Ein ext4- oder XFS-Laufwerk unter /mnt oder /media einhängen.</p>
      {/each}
      {#if destination}
        <form onsubmit={e=>{e.preventDefault();void save()}} autocomplete="off">
          <label>Archivpasswort<input class="input" type="password" required minlength="12" bind:value={password} autocomplete="new-password"/></label>
          <label>Passwort wiederholen<input class="input" type="password" required bind:value={repeat} autocomplete="new-password"/></label>
          <p>Für die Wiederherstellung brauchst du dieses Passwort. Bewahre es außerhalb des Servers auf.</p>
          <label>Zur Bestätigung {plan.device} eingeben<input class="input" required bind:value={confirm}/></label>
          {#if problem}<p role="alert">{problem}</p>{/if}
          <button class="btn btn-primary" disabled={busy||password.length<12||password!==repeat||confirm!==plan.device}>Abbild sichern</button>
        </form>
      {/if}
    {/if}
  {:else if busy}<p role="status">Prüfe Laufwerke …</p>{/if}
  <footer>
    {#if !job}<button class="btn btn-quiet" onclick={load} disabled={busy}>Aktualisieren</button>{/if}
    <button class="btn" disabled={busy} onclick={()=>dialog.close()}>Schließen</button>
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
  form{display:grid;gap:12px;margin-top:12px}
  form label{display:grid;gap:6px;min-width:0}
  .row label{display:flex;align-items:center;gap:8px}
  input[type=radio]{accent-color:var(--nx-accent);flex-shrink:0}
  form p{margin:0;color:var(--nx-muted)}
  form .input{min-width:0;width:100%}
  footer{justify-content:flex-end;margin-top:18px}
</style>
