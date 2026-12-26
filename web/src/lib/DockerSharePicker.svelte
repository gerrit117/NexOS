<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';

  type Info={folders:string[];users:string[];unknown:boolean;writable:boolean;canCreate:boolean;mode:string;uid:number;gid:number};
  let {id,title,initial,choose,close,onlogout}:{
    id:string;title:string;initial:string;choose:(path:string,readOnly:boolean)=>void;close:()=>void;onlogout:()=>void
  }=$props();
  let dialog:HTMLDialogElement;
  let info=$state<Info>(),path=$state(''),fresh=$state(''),filter=$state(''),problem=$state('');
  let busy=$state(false),creating=$state(false);
  const parts=$derived(path?path.split('/'):[]);
  const rows=$derived((info?.folders??[]).filter(n=>n.toLowerCase().includes(filter.toLowerCase())));
  const child=(n:string)=>path?path+'/'+n:n;
  function failed(e:unknown){
    if(e instanceof ApiError&&e.status===401)onlogout();
    else problem=e instanceof Error?e.message:'Ordner nicht erreichbar.';
  }
  async function load(next:string){
    busy=true;problem='';info=undefined;path=next;filter=fresh='';creating=false;
    try{info=await api<Info>('GET','/system/docker/directory?'+new URLSearchParams({id,path:next}))}
    catch(e){failed(e)}finally{busy=false}
  }
  async function create(){
    if(!info?.canCreate||!fresh.trim()||busy)return;
    const name=fresh.trim();
    busy=true;problem='';
    try{
      await api('POST','/system/docker/directory',{id,path,name});
      await load(child(name));
    }catch(e){failed(e)}finally{busy=false}
  }
  onMount(()=>{dialog.showModal();void load(initial)});
</script>

<dialog bind:this={dialog} aria-label="Ordner auswählen" oncancel={e=>{if(busy)e.preventDefault();else close()}} onkeydown={e=>{if(e.key==='Enter'&&e.target instanceof HTMLInputElement){e.preventDefault();if(creating)void create()}}}>
  <header>
    <h2>Ordner auswählen</h2>
    <button type="button" class="btn" aria-label="Schließen" disabled={busy} onclick={close}>×</button>
  </header>
  <nav aria-label="Ordnerpfad">
    <button type="button" disabled={busy} onclick={()=>load('')}>{title}</button>
    {#each parts as part,i}
      <span aria-hidden="true">›</span>
      <button type="button" disabled={busy} onclick={()=>load(parts.slice(0,i+1).join('/'))}>{part}</button>
    {/each}
  </nav>
  {#if busy}<p class="muted" role="status">Lädt …</p>
  {:else if info}
    <div class="tools">
      <input class="input" type="search" aria-label="Unterordner filtern" placeholder="Filtern" bind:value={filter}/>
      {#if info.canCreate}<button class="btn" type="button" onclick={()=>creating=!creating}>{creating?'Abbrechen':'+ Ordner'}</button>{/if}
    </div>
    {#if creating}
      <div class="tools">
        <input class="input" aria-label="Ordnername" placeholder="Ordnername" maxlength="255" bind:value={fresh}/>
        <button type="button" class="btn" disabled={!fresh.trim()} onclick={create}>Anlegen</button>
      </div>
    {/if}
    <div class="folders">
      {#each rows as name}
        <button type="button" onclick={()=>load(child(name))}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 19V5a1 1 0 011-1h6l3 3h7a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1z"/></svg>
          <span>{name}</span><span aria-hidden="true">›</span>
        </button>
      {:else}<p class="muted">{filter?'Keine Treffer':'Keine Unterordner'}</p>{/each}
    </div>
    <p class="muted">{info.writable?'Ordnerrechte':'Schreibgeschützt'} · {info.mode} · UID {info.uid} · GID {info.gid}</p>
    {#if info.unknown}<p>Containernutzung nicht abrufbar.</p>
    {:else if info.users.length}<p>Verwendet von {info.users.join(', ')}</p>{/if}
    <footer><button type="button" class="btn btn-primary" disabled={creating} onclick={()=>choose(path,!info?.writable)}>Ordner auswählen</button></footer>
  {/if}
  {#if problem}<p class="alert" role="alert">{problem}</p>{/if}
</dialog>

<style>
 dialog{box-sizing:border-box;width:min(560px,94vw);max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border-radius:16px;background:var(--nx-panel);color:var(--nx-ink);border:1px solid var(--nx-line);padding:clamp(16px,4vw,25px)}
 dialog::backdrop{background:#12233573}
 header,.tools,nav,footer{display:flex;align-items:center;gap:8px}
 header{justify-content:space-between}
 h2{margin:0}
 nav{flex-wrap:wrap;margin:15px 0}
 nav button,.folders button{background:transparent;color:inherit;border:0;cursor:pointer;text-align:left;font:inherit;overflow-wrap:anywhere}
 nav button{padding:4px 0;font-weight:600;max-width:100%}
 nav button:hover{text-decoration:underline}
 .tools{margin:8px 0}
 .tools input{flex:1;min-width:0}
 .folders{max-height:34vh;overflow:auto;margin:14px 0}
 .folders button{display:grid;grid-template-columns:22px 1fr 14px;align-items:center;gap:10px;width:100%;padding:12px 8px;border-bottom:1px solid var(--nx-line)}
 .folders button:hover{background:#528f7c18}
 footer{justify-content:flex-end;margin-top:18px}
</style>
