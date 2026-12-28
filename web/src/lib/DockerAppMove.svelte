<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from './api';
  import { activity } from './activity.svelte';
  import DockerSharePicker from './DockerSharePicker.svelte';

  type Location = {id:string; path:string};
  type Share = {id:string; name:string; offline?:boolean};
  type Mount = {type:string; source:string; subpath?:string; target:string; readOnly:boolean};
  type Move = {container:string;name:string;source:Location;target:string;running:boolean};
  type Preview = {estimate:{bytes:number;free:number;files:number};confirm:string};
  let {names,source,shares,close,submitted,onlogout,pending}:{
    names:string[]; source:Location; shares:Share[]; close:()=>void;
    submitted:(id:number)=>void; onlogout:()=>void;pending?:{moves:(Move & {destination:Location})[]|null;setDefault:boolean};
  }=$props();

  let dialog:HTMLDialogElement;
  let id=$state(''), path=$state(''), moves=$state<Move[]>([]);
  let busy=$state(true), picking=$state(false), setDefault=$state(false);
  let error=$state(''), preview=$state<Preview>();
  const dest=$derived(shares.find(s=>s.id===id));
  const from=$derived(shares.find(s=>s.id===source.id));
  const endpoint='/system/docker/appdata/batch';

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
      const items:Move[]=[];
      for(const name of names){
        const match=list.find(c=>c.name===name);
        if(!match)throw new Error(name+' wird nicht von NexOS verwaltet.');
        const current=await api<{running:boolean;plan:{mounts:Mount[]}}>('GET','/system/docker/managed?id='+encodeURIComponent(match.id));
        const folder={id:source.id,path:[source.path,name].filter(Boolean).join('/')};
        const mounts=current.plan.mounts.filter(m=>m.type==='share'&&m.source===folder.id&&m.subpath===folder.path&&!m.readOnly);
        if(mounts.length!==1)throw new Error(name+' braucht genau eine direkte Einbindung mit Schreibzugriff.');
        const previous=pending?.moves?.find(m=>m.name===name);
        if(pending&&(!previous||previous.container!==match.id||previous.target!==mounts[0].target||
          previous.source.id!==folder.id||previous.source.path!==folder.path)){
          throw new Error(name+' wurde geändert. Bitte neu auswählen.');
        }
        items.push({name,source:folder,container:match.id,target:mounts[0].target,running:current.running});
      }
      moves=items;
    }catch(e){fail(e)}finally{busy=false}
  }
  onMount(()=>{
    const initial=pending?.moves?.[0]?.destination;
    id=initial?.id??'';path=initial?.path??'';setDefault=pending?.setDefault??false;
    dialog.showModal();void load();
  });

  async function submit(){
    if(busy||!moves.length||!dest||dest.offline)return;
    busy=true;error='';
    const data={moves:moves.map(m=>({...m,destination:{id,path}})),setDefault};
    try{
      if(!preview)preview=await api<Preview>('POST',endpoint,data);
      else {
        const job=await api<{id:number}>('POST',endpoint,{...data,confirm:preview.confirm});
        submitted(job.id);
        void activity.refresh();
      }
    }catch(e){fail(e);preview=undefined}finally{busy=false}
  }
</script>

<dialog bind:this={dialog} aria-label="Appdata verschieben" oncancel={e=>{e.preventDefault();if(!busy)close()}}>
  <h2>Appdata verschieben</h2>
  <div class="paths">
    <small>Von</small><span>{[from?.name??source.id,source.path].filter(Boolean).join('/')}</span>
    {#if dest}<small>Nach</small><span>{[dest.name,path].filter(Boolean).join('/')}</span>{/if}
    {#each moves as move}
      <strong>{move.name}</strong><span>{move.target} · {move.running?'Neustart':'bleibt gestoppt'}</span>
    {/each}
  </div>
  {#if preview}
    <p>{preview.estimate.files} Dateien · {size(preview.estimate.bytes)} · {size(preview.estimate.free)} frei</p>
    {#if setDefault}<p>Das Ziel wird nach dem Umzug Standard für neue Container.</p>{/if}
    <p class="muted">Änderungen in der internen Schreibschicht werden nicht übernommen. Die bisherigen Container bleiben gestoppt als Sicherung erhalten.</p>
  {:else if moves.length}
    <label class="field">Zielfreigabe
      <select class="input" disabled={busy} bind:value={id} onchange={()=>{path='';error=''}}>
        <option value="">Auswählen</option>
        {#each shares as s}<option value={s.id} disabled={s.offline}>{s.name}{s.offline?' · Nicht verfügbar':''}</option>{/each}
      </select>
    </label>
    {#if dest}
      <button class="btn" disabled={busy} onclick={()=>picking=true}>Zielordner wählen</button>
      <p><label><input type="checkbox" disabled={busy} bind:checked={setDefault}/> Als Standard für neue Container verwenden</label></p>
    {/if}
  {/if}
  {#if error}<p role="alert" class="alert alert-warn">{error}</p>{/if}
  <footer>
    <button class="btn" disabled={busy} onclick={()=>{if(preview)preview=undefined;else close()}}>{preview?'Zurück':'Abbrechen'}</button>
    <button class="btn btn-primary" disabled={busy||!moves.length||!dest||dest.offline} onclick={submit}>{busy?'Bitte warten …':preview?'Verschieben':'Umzug prüfen'}</button>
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
