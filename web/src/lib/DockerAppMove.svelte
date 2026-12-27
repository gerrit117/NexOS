<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from './api';
  import { activity } from './activity.svelte';
  import DockerSharePicker from './DockerSharePicker.svelte';

  type Location = {id:string; path:string};
  type Share = {id:string; name:string; offline?:boolean};
  type Preview = {bytes:number; free:number; files:number};
  type Mount = {type:string; source:string; subpath?:string; target:string; readOnly:boolean};
  let {name,source,shares,close,submitted,onlogout}:{
    name:string; source:Location; shares:Share[]; close:()=>void;
    submitted:(id:number)=>void; onlogout:()=>void;
  }=$props();

  let dialog:HTMLDialogElement;
  let id=$state(''), path=$state(''), container=$state(''), target=$state('');
  let busy=$state(true), picking=$state(false), running=$state(false);
  let error=$state(''), preview=$state<Preview>();
  const dest=$derived(shares.find(s=>s.id===id));
  const from=$derived(shares.find(s=>s.id===source.id));
  const sub=$derived([path,name].filter(Boolean).join('/'));
  const overlap=$derived(id===source.id && ((source.path+'/').startsWith(sub+'/') || (sub+'/').startsWith(source.path+'/')));
  const endpoint='/system/docker/appdata/move';

  function size(bytes:number){
    const unit=Math.min(5,Math.floor(Math.log(Math.max(1,bytes))/Math.log(1024)));
    return (bytes/1024**unit).toLocaleString('de-DE',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB','PiB'][unit];
  }
  function fail(e:unknown){
    if(e instanceof ApiError && e.status===401)onlogout();
    error=e instanceof Error?e.message:'Umzug nicht verfügbar.';
  }
  async function load(){
    try{
      const list=await api<{id:string;name:string}[]>('GET','/system/docker/managed');
      const match=list.find(c=>c.name===name);
      if(!match)throw new Error('Diesen Container verwaltet NexOS nicht.');
      const current=await api<{running:boolean;plan:{mounts:Mount[]}}>('GET','/system/docker/managed?id='+encodeURIComponent(match.id));
      const mounts=current.plan.mounts.filter(m=>m.type==='share'&&m.source===source.id&&m.subpath===source.path&&!m.readOnly);
      if(mounts.length!==1)throw new Error('Der Ordner muss einmal direkt mit Schreibzugriff eingebunden sein.');
      container=match.id;
      target=mounts[0].target;
      running=current.running;
    }catch(e){fail(e)}finally{busy=false}
  }
  onMount(()=>{dialog.showModal();void load()});

  async function submit(){
    if(busy||!container||!dest||dest.offline||overlap)return;
    busy=true;error='';
    const data={container,name,source,destination:{id,path},target,running};
    try{
      if(!preview)preview=await api<Preview>('POST',endpoint,data);
      else {
        const job=await api<{id:number}>('POST',endpoint,{...data,confirm:name});
        submitted(job.id);
        void activity.refresh();
      }
    }catch(e){fail(e);preview=undefined}finally{busy=false}
  }
</script>

<dialog bind:this={dialog} aria-label="Appdata verschieben" oncancel={e=>{e.preventDefault();if(!busy)close()}}>
  <h2>Appdata verschieben</h2>
  <p><strong>{name}</strong>{#if target} · <span class="mono">{target}</span>{/if}</p>
  <div class="paths">
    <small>Von</small><span>{from?.name??source.id}/{source.path}</span>
    {#if dest}<small>Nach</small><span>{dest.name}/{sub}</span>{/if}
  </div>
  {#if preview}
    <p>{preview.files} {preview.files===1?'Datei':'Dateien'} · {size(preview.bytes)} · {size(preview.free)} frei</p>
    <p>{running?'Der Container wird angehalten und am Ziel neu gestartet.':'Der Container bleibt gestoppt.'}</p>
    <p class="muted">Der bisherige Container und der Quellordner bleiben als Sicherung erhalten. Änderungen in der internen Schreibschicht werden nicht übernommen.</p>
  {:else if container}
    <label class="field">Zielfreigabe
      <select class="input" disabled={busy} bind:value={id} onchange={()=>{path='';error=''}}>
        <option value="">Auswählen</option>
        {#each shares as s}<option value={s.id} disabled={s.offline}>{s.name}{s.offline?' · Nicht verfügbar':''}</option>{/each}
      </select>
    </label>
    {#if dest}
      <button class="btn" disabled={busy} onclick={()=>picking=true}>Zielordner wählen</button>
      {#if overlap}<p role="status">Bitte einen anderen Zielordner wählen.</p>{/if}
    {/if}
  {/if}
  {#if error}<p role="alert" class="alert alert-warn">{error}</p>{/if}
  <footer>
    <button class="btn" disabled={busy} onclick={()=>{if(preview)preview=undefined;else close()}}>{preview?'Zurück':'Abbrechen'}</button>
    <button class="btn btn-primary" disabled={busy||!container||!dest||dest.offline||overlap} onclick={submit}>{busy?'Bitte warten …':preview?'Verschieben':'Umzug prüfen'}</button>
  </footer>
  {#if picking&&dest}
    <DockerSharePicker {id} title={dest.name} initial={path} {onlogout} close={()=>picking=false}
      choose={(next,locked)=>{picking=false;error=locked?'Der Zielordner ist schreibgeschützt.':'';if(!locked)path=next}}/>
  {/if}
</dialog>

<style>
  dialog{width:min(30rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid #8794ab55;border-radius:1rem;background:var(--panel,Canvas);color:inherit;padding:1.25rem}
  dialog::backdrop{background:#15263d70}
  h2{margin-top:0}
  .paths{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.65rem 1rem;align-items:baseline;background:#8190a514;padding:.9rem;border-radius:.65rem}
  small{font-weight:600}
  .field{margin:1rem 0}
  footer{margin-top:1.3rem;display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
</style>
