<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';
  type Volume={identity:string,device:string,mount:string,names:string[],partial:number};
  type Info={
    manifest:{size:number,sector:number,sha256:string},
    targets:{identity:string,device:string,mount:string,free:number,blocked?:string}[]
  };
  let {size,close,onunauthorized}:{size:(n:number)=>string,close:()=>void,onunauthorized:()=>void}=$props();
  let dialog:HTMLDialogElement;
  let locations=$state<Volume[]>([]),volume=$state<Volume>(),archive=$state('');
  let busy=$state(false),problem=$state(''),password=$state(''),target=$state(''),confirm=$state('');
  let info=$state<Info>(),job=$state<number>();
  const destination=$derived(info?.targets.find(t=>t.identity===target&&!t.blocked));
  function choose(v?:Volume,name=''){
    volume=v;archive=name;
    info=undefined;
    confirm=target=problem=password='';
  }
  async function request(){
    if(busy)return;
    busy=true;problem='';
    try{
      if(!volume){
        locations=await api<Volume[]>('GET','/storage/archives');
        return;
      }
      const bytes=new TextEncoder().encode(password);
      if(bytes.length>512||bytes.length<12){bytes.fill(0);problem='Passwortlänge prüfen.';return}
      const q={archive,source:volume.identity,password:btoa(String.fromCharCode(...bytes))};
      bytes.fill(0);
      if(!info){
        info=await api<Info>('POST','/storage/archives',q);
      }else{
        if(target&&(!destination||confirm!==destination.device))return;
        const result=await api<{id:number}>('POST','/storage/images',{...q,target,confirm:target?confirm:'',digest:info.manifest.sha256});
        job=result.id;
      }
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else problem=e instanceof Error?e.message:'Archiv nicht erreichbar.';
    }finally{busy=false;password=''}
  }
  onMount(()=>{dialog.showModal();void request()});
</script>

<dialog bind:this={dialog} aria-labelledby="archive-title" onclose={close} oncancel={e=>{if(busy)e.preventDefault()}}>
  <h2 id="archive-title">Laufwerksarchive</h2>
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if job}
    <p role="status">Auftrag #{job} · <a href="#/jobs" onclick={()=>dialog.close()}>Fortschritt anzeigen</a></p>
  {:else if volume}
    <b>{volume.mount}</b>
    <p class="muted">{archive}</p>
    <form onsubmit={e=>{e.preventDefault();void request()}} autocomplete="off">
      {#if info}
        <div>{size(info.manifest.size)} · {info.manifest.sector} Byte pro Sektor</div>
        <details><summary>SHA-256</summary><code>{info.manifest.sha256}</code></details>
        <label>Aktion
          <select class="input" disabled={busy} bind:value={target} onchange={()=>confirm=''}>
            <option value="">Archiv vollständig prüfen</option>
            {#each info.targets as t}
              <option value={t.identity} disabled={!!t.blocked}>Abbilddatei auf {t.mount} · {t.blocked||size(t.free)+' frei'}</option>
            {/each}
          </select>
        </label>
        {#if destination}
          <p>Die neue .img-Datei auf {destination.mount} enthält alle Sektoren ohne den Passwortschutz des Archivs.</p>
          <label>Zur Bestätigung {destination.device} eingeben<input class="input" disabled={busy} required bind:value={confirm}/></label>
        {:else if !info.targets.some(t=>!t.blocked)}
          <p class="muted">Für eine Abbilddatei fehlt ein separates Laufwerk mit genügend Platz.</p>
        {/if}
      {/if}
      <label>{info?'Archivpasswort erneut eingeben':'Archivpasswort'}<input class="input" type="password" required bind:value={password} disabled={busy} autocomplete="off"/></label>
      <button class="btn btn-primary" disabled={busy||!password||!!target&&(!destination||confirm!==destination.device)}>{!info?'Archiv öffnen':destination?'Abbilddatei erstellen':'Archiv prüfen'}</button>
    </form>
  {:else}
    {#each locations as v}
      <h3>{v.mount}</h3>
      {#if v.partial}<p class="muted">Unvollständige Sicherungen · {v.partial}</p>{/if}
      {#each v.names as name}
        <button class="entry" disabled={busy} onclick={()=>choose(v,name)}>{name}</button>
      {/each}
    {:else}
      <p>{busy?'Suche auf eingehängten Laufwerken …':'Keine Archive auf geeigneten Laufwerken gefunden.'}</p>
    {/each}
  {/if}
  <footer>
    {#if !job}
      {#if volume}<button class="btn btn-quiet" disabled={busy} onclick={()=>choose()}>Zurück</button>
      {:else}<button class="btn btn-quiet" disabled={busy} onclick={request}>Aktualisieren</button>{/if}
    {/if}
    <button class="btn" disabled={busy} onclick={()=>dialog.close()}>Schließen</button>
  </footer>
</dialog>
<style>
  dialog{width:min(36rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid var(--nx-line);border-radius:var(--nx-radius);padding:20px;background:var(--nx-panel);color:var(--nx-ink)}
  dialog::backdrop{background:#121c2c70}
  h2{font-size:1.12rem;margin:0 0 16px}
  h3{font-size:1rem}
  summary{cursor:pointer;color:var(--nx-accent)}
  .entry{color:var(--nx-accent);padding:12px 0;width:100%;text-align:left;background:none;border:none;border-top:1px solid var(--nx-line);cursor:pointer;overflow-wrap:anywhere}
  .entry:hover{text-decoration:underline}
  form,label{display:grid;min-width:0;gap:12px;grid-template-columns:minmax(0,1fr)}
  .input{min-width:0;width:100%}
  p{margin:6px 0 14px;line-height:1.5}
  [role=alert]{color:var(--nx-amber)}
  footer{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:18px}
</style>
