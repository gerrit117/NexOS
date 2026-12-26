<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';
  type Entry={name:string;directory:boolean;modified:string;size:number};
  type Version={id:string;name:string;created:string};
  let {id,name,shares,cwd,focus,close,queue,onunauthorized,size}:{
    id:string;name:string;shares:{id:string;name:string}[];cwd:string;focus:string;close:()=>void;
    queue:(q:object)=>Promise<void>;onunauthorized:()=>void;size:(n:number)=>string
  }=$props();
  let dialog:HTMLDialogElement;
  let versions=$state<Version[]>([]),version=$state(''),folder=$state(''),selected=$state(''),query=$state('');
  let rows=$state<Entry[]>([]),live=$state<Entry[]>(),busy=$state(false),error=$state(''),progress=$state('');
  let restoring=$state(false),target=$state(''),dest=$state(''),filename=$state(''),dirs=$state<Entry[]>([]),valid=$state(false);
  let rule=$state('keep'),fileRule=$state('ask'),safety=$state(false);
  const chosen=$derived(rows.find(f=>f.name===selected));
  const now=$derived(new Map(live?.map(f=>[f.name,f])));
  const matching=$derived(rows.filter(f=>f.name.toLowerCase().includes(query.toLowerCase())));
  const exists=$derived(dirs.some(f=>f.name===filename));
  const join=(p:string,s:string)=>p?p+'/'+s:s;
  const up=(p:string)=>p.split('/').slice(0,-1).join('/');
  const stamp=(s:string)=>new Date(s).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'});
  const list=(share:string,path:string,v?:string)=>api<Entry[]>('POST','/storage/files',{op:'list',id:share,path,version:v});
  function describe(f:Entry){return (f.directory?'Ordner':size(f.size))+' · '+stamp(f.modified)}
  async function run(fn:()=>Promise<void>){
    if(busy)return;
    busy=true;error=progress='';
    try{await fn()}catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      error=e instanceof Error?e.message:'Anfrage fehlgeschlagen.';
    }finally{busy=false;progress=''}
  }
  async function browse(v:string,path:string,pick=''){
    version=v;folder=path;rows=[];selected=pick;query='';live=undefined;
    rows=(await list(id,path,v)).sort((a,b)=>Number(b.directory)-Number(a.directory)||a.name.localeCompare(b.name,'de',{numeric:true}));
    try{live=await list(id,path)}catch(e){if(e instanceof ApiError&&e.status===401)throw e}
  }
  async function destination(share:string,path:string){
    valid=false;target=share;dest=path;dirs=[];
    dirs=await list(share,path);valid=true;
  }
  function prepare(){
    restoring=true;filename=selected;rule='keep';fileRule='ask';safety=false;
    void run(()=>destination(id,folder));
  }
  async function restore(){
    if(!chosen||!valid||!filename)return;
    await queue({source:id,version,path:join(folder,selected),directory:chosen.directory,target,to:join(dest,filename),conflict:rule,
      ...(rule==='merge'?{fileConflict:fileRule}:{}),safety});
    dialog.close();
  }
  async function download(){
    if(!chosen||chosen.directory)return;
    const file=chosen;
    if(file.size>268435456)throw new Error('Browser-Download bis 256 MiB.');
    const chunks:BlobPart[]=[];
    for(let offset=0;offset<file.size;offset+=524288){
      const raw=atob(await api<string>('POST','/storage/files',{op:'read',id,path:join(folder,file.name),offset,version}));
      if(raw.length!==Math.min(524288,file.size-offset))throw new Error('Download unvollständig.');
      chunks.push(Uint8Array.from(raw,c=>c.charCodeAt(0)));
      progress=size(offset+raw.length)+' / '+size(file.size);
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(chunks,{type:'application/octet-stream'}));
    a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  onMount(()=>{
    dialog.showModal();
    void run(async()=>{
      versions=await api<Version[]>('POST','/storage/files',{op:'versions',id});
      if(versions.length)await browse(versions[0].id,cwd,focus);
    });
  });
</script>
<dialog bind:this={dialog} onclose={close} oncancel={e=>{if(busy)e.preventDefault()}} aria-label="Frühere Versionen">
  <header><h2>{restoring?'Wiederherstellen':'Frühere Versionen'}</h2><button class="btn" aria-label="Schließen" disabled={busy} onclick={()=>dialog.close()}>×</button></header>
  {#if !restoring&&versions.length}
    <select class="input" aria-label="Snapshot" disabled={busy} value={version} onchange={e=>{const v=e.currentTarget.value;void run(()=>browse(v,folder,selected))}}>
      {#each versions as v}<option value={v.id}>{stamp(v.created)} · {v.name}</option>{/each}
    </select>
    <div class="line"><strong>{name}/{folder}</strong>
      {#if folder}<button class="btn" disabled={busy} onclick={()=>run(()=>browse(version,up(folder)))}>Eine Ebene höher</button>{/if}
    </div>
    <input class="input" type="search" placeholder="Im Snapshot suchen" aria-label="In diesem Ordner suchen" bind:value={query}/>
    <div class="entries">
      {#each matching as f}
        <div class="entry" class:current={f.name===selected}>
          <button class="pick" disabled={busy} aria-pressed={f.name===selected} onclick={()=>selected=f.name}>
            <strong>{f.name}</strong><small>{describe(f)}</small>
          </button>
          {#if live&&!now.has(f.name)}<span class="badge">Nur im Snapshot</span>{/if}
          {#if f.directory}<button class="btn" disabled={busy} aria-label={f.name+' öffnen'} onclick={()=>run(()=>browse(version,join(folder,f.name)))}>Öffnen</button>{/if}
        </div>
      {:else}{#if !busy&&!error}<small>{query?'Keine Treffer':'Ordner leer'}</small>{/if}{/each}
    </div>
    {#if chosen}
      {@const current=now.get(selected)}
      <strong>{selected}</strong>
      <div class="compare"><div><small>Snapshot</small>{describe(chosen)}</div><div><small>Heute</small>{current?describe(current):live?'Nicht vorhanden':'Unbekannt'}</div></div>
      <div class="actions">
        {#if !chosen.directory}<button class="btn" disabled={busy} onclick={()=>run(download)}>Download</button>{/if}
        <button class="btn btn-primary" disabled={busy} onclick={prepare}>Wiederherstellen …</button>
      </div>
    {:else if selected&&!busy&&!error}<small>„{selected}“ fehlt in diesem Snapshot.</small>{/if}
  {:else if restoring&&chosen}
    <strong>{name}/{join(folder,selected)}</strong>
    <small>{versions.find(v=>v.id===version)?.name} · {describe(chosen)}</small>
    <label>Ziel<select class="input" disabled={busy} value={target} onchange={e=>{const v=e.currentTarget.value;void run(()=>destination(v,''))}}>
      {#each shares as share}<option value={share.id}>{share.name}</option>{/each}
    </select></label>
    <div class="line"><strong>/{dest}</strong>{#if dest}<button class="btn" disabled={busy} onclick={()=>run(()=>destination(target,up(dest)))}>Eine Ebene höher</button>{/if}</div>
    <div class="entries">
      {#each dirs.filter(f=>f.directory) as dir}<button class="pick" disabled={busy} onclick={()=>run(()=>destination(target,join(dest,dir.name)))}>{dir.name} ›</button>{/each}
    </div>
    <label>Name<input class="input" bind:value={filename} disabled={busy}/></label>
    <label>{exists?'Name bereits vergeben':'Bei gleichem Namen'}
      <select class="input" bind:value={rule} disabled={busy}>
        <option value="keep">Beide behalten</option><option value="skip">Überspringen</option>
        {#if chosen.directory}<option value="merge">Zusammenführen</option>
        {:else}<option value="ask">Nachfragen</option><option value="replace">Ersetzen</option>{/if}
      </select>
    </label>
    {#if rule==='merge'}
      <label>Gleichnamige Dateien<select class="input" bind:value={fileRule} disabled={busy}>
        <option value="ask">Nachfragen</option><option value="keep">Beide behalten</option><option value="skip">Überspringen</option><option value="replace">Ersetzen</option>
      </select></label>
    {/if}
    <label class="safety"><input type="checkbox" bind:checked={safety} disabled={busy}/> Vorher Snapshot des Ziels erstellen</label>
    <div class="actions"><button class="btn" disabled={busy} onclick={()=>{restoring=false;error=''}}>Zurück</button>
      <button class="btn btn-primary" disabled={busy||!valid||!filename||filename.includes('/')||['.','..'].includes(filename)} onclick={()=>run(restore)}>Wiederherstellen</button>
    </div>
  {:else if !busy&&!error}<p>Noch keine Snapshots für {name}.</p>{/if}
  {#if busy}<small role="status">{progress||'Lädt …'}</small>{/if}
  {#if error}<span role="alert">{error}</span>{/if}
</dialog>
<style>
  dialog{width:min(94vw,640px);max-height:90dvh;box-sizing:border-box;border:1px solid var(--nx-line);border-radius:16px;background:var(--nx-panel);color:inherit;padding:18px;overflow-wrap:anywhere}
  dialog[open],label{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
  dialog::backdrop{background:#10182055}
  header,.line,.entry,.safety{display:flex;align-items:center;gap:8px;justify-content:space-between}
  h2{margin:0}
  .input{width:100%;min-width:0}
  .entries{max-height:29dvh;overflow:auto}
  .entry{border-bottom:1px solid var(--nx-line);padding-right:6px}
  .pick{background:none;color:inherit;text-align:left;border:0;padding:10px;flex:1;cursor:pointer;min-width:0;width:100%;font:inherit;overflow-wrap:anywhere}
  .current,.pick:hover{background:var(--nx-soft);color:var(--nx-accent)}
  small{display:block;color:var(--nx-muted)}
  .compare{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px}
  .safety{justify-content:start}
  [role=alert]{color:var(--nx-red)}
  @media(max-width:500px){.entry{flex-wrap:wrap}.pick{min-width:110px}.compare{grid-template-columns:1fr}}
</style>
