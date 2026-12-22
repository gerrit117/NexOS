<script lang="ts">
  import {onMount,untrack} from 'svelte';
  import {api,ApiError} from './api';
  import {activity} from './activity.svelte';
  import {jobDone} from './api';
  type Clip={source:string;path:string;directory:boolean};
  let {id,name,shares,onunauthorized,clip=$bindable([]),cut=$bindable(false)}:{clip:Clip[];cut:boolean;shares:{id:string;name:string}[];id:string;name:string;onunauthorized:()=>void}=$props();
  type Entry={name:string;size:number;directory:boolean;modified:string;mode:string};
  let cwd=$state(''),entries=$state<Entry[]>([]),busy=$state(false),problem=$state(''),query=$state(''),tiles=$state(false),bin=$state(false);
  let picked=$state<string[]>([]),upload=$state<HTMLInputElement>(),progress=$state('');
  let dialog=$state<HTMLDialogElement>(),op=$state(''),value=$state(''),preview=$state(''),menu=$state('');
  let target=$state(''),folder=$state(''),dirs=$state<string[]>([]),targetError=$state(''),loading=$state(false),pending=$state<number[]>([]),conflict=$state("keep"),fileConflict=$state("ask");
  const selection=()=>picked.map(n=>({source:id,path:path(n),directory:!!entries.find(e=>e.name===n)?.directory}));
  const queue=async (fields:object,copy=false)=>{
    const row=await api<{id:number}>('POST',copy?'/storage/transfers':'/storage/files',copy?fields:{...fields,id,queue:true});
    pending.push(row.id);
    void activity.refresh();
  };
  $effect(()=>{
    const finished=pending.map(n=>activity.jobs[n]).filter(j=>j&&jobDone(j));
    if(!finished.length||busy||editing)return;
    untrack(()=>{
      pending=pending.filter(n=>!finished.some(j=>j.id===n));
      const failed=finished.find(j=>j.state==='failed');
      if(failed)problem=failed.error||'Dateiaktion fehlgeschlagen.';
      const folder=cwd,trash=bin;
      void call<Entry[]>(trash?'bin':'list',{path:folder}).then(rows=>{
        if(cwd===folder&&bin===trash&&!busy){entries=rows;picked=picked.filter(n=>rows.some(r=>r.name===n))}
      }).catch(()=>{});
    });
  });
  let request=0;
  let editing=$state(false);
  async function browse(v:string,p:string){
    const seq=++request;
    target=v;folder=p;dirs=[];loading=true;targetError='';
    try{
      const items=await api<Entry[]>('POST','/storage/files',{id:v,op:'list',path:p});
      if(seq===request)dirs=items.filter(f=>f.directory).map(f=>f.name).sort();
    }catch(e){if(seq===request)targetError=e instanceof Error?e.message:'Ziel nicht erreichbar.'}
    finally{if(seq===request)loading=false}
  }
  let favorites=$state<string[]>([]);
  const visible=$derived(entries.filter(e=>e.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>Number(b.directory)-Number(a.directory)||a.name.localeCompare(b.name,'de',{numeric:true})));
  const item=$derived(entries.find(e=>e.name===picked[0]));
  const titles:Record<string,string>={transfer:'Kopieren nach …',relocate:'Verschieben nach …',mkdir:'Neuer Ordner',file:'Neue Datei',move:'Umbenennen',trash:'In den Papierkorb',restore:'Wiederherstellen',details:'Eigenschaften',preview:'Vorschau'};
  const join=(p:string,s:string)=>p?p+'/'+s:s;
  const path=(n:string)=>join(cwd,n);
  const display=(s:string)=>bin?s.slice(13):s;
  function size(n:number){let i=0;while(n>=1024&&i<4){i++;n/=1024}return n.toLocaleString('de-DE',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB'][i]}
  function call<T>(action:string,fields:object={}){return api<T>('POST','/storage/files',{id,op:action,...fields})}
  async function run(fn:()=>Promise<void>){
    if(busy)return;
    busy=true;problem='';menu='';
    try{await fn()}catch(e){if(e instanceof ApiError&&e.status===401)onunauthorized();problem=e instanceof Error?e.message:'Anfrage fehlgeschlagen.'}finally{busy=false;progress=''}
  }
  async function load(p=cwd,b=bin){
    entries=await call<Entry[]>(b?'bin':'list',{path:p});
    cwd=p;bin=b;picked=[];query='';
  }
  function go(p:string,b=false){void run(()=>load(p,b))}
  onMount(()=>{try{favorites=JSON.parse(localStorage.getItem('nx-fav-'+id)??'[]')}catch{}go('')});
  function favorite(){
    favorites=favorites.includes(cwd)?favorites.filter(p=>p!==cwd):[...favorites,cwd];
    try{localStorage.setItem('nx-fav-'+id,JSON.stringify(favorites))}catch{}
  }
  function ask(action:string){
    menu='';op=action;value=action==='move'?picked[0]:action==='restore'?display(picked[0]):'';
    if(action==='restore'||action==='move')conflict='keep';
    if(action==='transfer'||action==='relocate'){
      conflict='keep';fileConflict='ask';value=picked[0];void browse(shares.find(f=>f.id!==id)?.id??id,'')
    }
    editing=true;dialog?.showModal()
  }
  function stash(move:boolean){cut=move;clip=selection();conflict='keep';fileConflict='ask';menu=''}
  const choosing=$derived(op==='transfer'||op==='relocate');
  const sameDestination=$derived(target===id&&(op==='relocate'||conflict!=='keep')&&picked.some(n=>join(folder,picked.length===1?value:n)===path(n)));
  async function transfer(src:Clip,destination:string,to:string,moving:boolean){
    const local=moving&&src.source===destination;
    const advanced=conflict==='merge'&&!src.directory?fileConflict:conflict;
    const rule=(local&&!['keep','skip'].includes(advanced))||(moving&&['replace','newer'].includes(advanced))?'keep':advanced;
    const files=moving&&['replace','newer'].includes(fileConflict)?'ask':fileConflict;
    if(moving&&src.source===destination){
      if(src.path===to)throw new Error('Anderen Zielordner wählen.');
      await queue({op:'move',path:src.path,to,conflict:rule});
    }else{
      await queue({...src,target:destination,to,conflict:rule,...(rule==='merge'?{fileConflict:files}:{}),...(moving?{move:true}:{})},true);
    }
  }
  async function paste(){
    for(const src of [...clip]){
      const to=path(src.path.split('/').pop()!);
      await transfer(src,id,to,cut);
      clip=clip.slice(1);
    }
    cut=false;conflict='keep'
  }
  function token(){return Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('')}
  async function put(file:File){
    const tag=token(),block=524288;
    for(let offset=0;offset<file.size||offset===0;offset+=block){
      const bytes=new Uint8Array(await file.slice(offset,offset+block).arrayBuffer());
      let raw='';
      for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
      await call('upload',{path:path(file.name),token:tag,offset,final:offset+block>=file.size,data:btoa(raw)});
      progress=file.name+' · '+Math.min(100,Math.round((offset+block)/Math.max(1,file.size)*100))+' %';
    }
  }
  function send(files:File[]){
    if(bin||!files.length)return;
    void run(async()=>{for(const f of files)await put(f);await load()})
  }
  async function read(show:boolean){
    if(!item||item.directory)return;
    const target=item;
    if(target.size>(show?524288:268435456))throw new Error(show?'Vorschau bis 512 KiB.':'Browser-Download bis 256 MiB.');
    const chunks:BlobPart[]=[];
    for(let offset=0;offset<target.size;offset+=524288){
      const raw=atob(await call<string>('read',{path:path(target.name),offset}));
      if(raw.length!==Math.min(524288,target.size-offset))throw new Error('Datei wurde verändert.');
      chunks.push(Uint8Array.from(raw,c=>c.charCodeAt(0)));progress=size(offset+raw.length)+' / '+size(target.size);
    }
    const blob=new Blob(chunks,{type:'application/octet-stream'});
    if(show){preview=await blob.text();ask('preview');return}
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=target.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  function apply(){
    dialog?.close();
    void run(async()=>{
      if(choosing){
        for(const src of selection()){
          await transfer(src,target,join(folder,picked.length===1?value:src.path.split('/').pop()!),op==='relocate')
        }
        picked=[];return
      }
      if(op==='trash'){for(const file of picked)await queue({op:'trash',path:path(file)})}
      else if(op==='file'){await put(new File([],value));await load()}
      else if(op==='mkdir')await queue({op,path:path(value)});
      else if(op==='restore')await queue({op,path:picked[0],to:path(value),conflict});
      else if(op==='move')await queue({op,path:path(picked[0]),to:path(value),conflict});
      picked=[]
    })
  }
</script>
{#snippet fileRules(moving:boolean)}
  <option value="ask">Nachfragen</option>
  <option value="identical">Identische überspringen, sonst beide behalten</option>
  {#if !moving}
    <option value="newer">Nur neuere übernehmen</option>
    <option value="replace">Ersetzen</option>
  {/if}
{/snippet}
{#snippet policy(folders:boolean,advanced=false,moving=false)}
  <label class="policy">Bei gleichem Namen
    <select class="input" bind:value={conflict}>
      <option value="keep">Beide behalten</option>
      <option value="skip">Überspringen</option>
      {#if advanced}
        {#if folders}<option value="merge">Zusammenführen</option>
        {:else}{@render fileRules(moving)}{/if}
      {/if}
    </select>
  </label>
  {#if advanced&&folders&&conflict==='merge'}
    <label class="policy">Gleichnamige Dateien
      <select class="input" bind:value={fileConflict}>
        {@render fileRules(moving)}
        <option value="keep">Beide behalten</option>
        <option value="skip">Überspringen</option>
      </select>
    </label>
  {/if}
{/snippet}
<section class="panel panelbody" aria-label="Dateimanager" ondragover={e=>e.preventDefault()} ondrop={e=>{e.preventDefault();send(Array.from(e.dataTransfer?.files??[]))}}>
  <div class="line">
    <div class="actions">
      <button class="crumb" disabled={busy} onclick={()=>go('')}>{name}</button>
      {#each cwd.split('/').filter(Boolean) as part,i}
        <span class="muted">/</span><button class="crumb" disabled={busy} onclick={()=>go(cwd.split('/').slice(0,i+1).join('/'))}>{part}</button>
      {/each}
      {#if bin}<b> / Papierkorb</b>{:else if cwd}<button class="btn" aria-label="Favorit" aria-pressed={favorites.includes(cwd)} onclick={favorite}>{favorites.includes(cwd)?'★':'☆'}</button>{/if}
    </div>
    <div class="actions"><button class="btn" disabled={busy} onclick={()=>go(cwd,!bin)}>{bin?'Zurück':'Papierkorb'}</button>
      <button class="btn" onclick={()=>tiles=!tiles}>{tiles?'Liste':'Kacheln'}</button>
    </div>
  </div>
  {#if favorites.length}<div class="actions">{#each favorites as fav}<button class="crumb" onclick={()=>go(fav)}>★ {fav}</button>{/each}</div>{/if}
  <div class="line bar">
    {#if !bin}
      <div class="actions">
        <button class="btn btn-primary" disabled={busy} onclick={()=>upload?.click()}>Hochladen</button>
        <input bind:this={upload} type="file" multiple hidden onchange={e=>{send(Array.from(e.currentTarget.files??[]));e.currentTarget.value=''}}/>
        <button class="btn" disabled={busy} onclick={()=>ask('mkdir')}>+ Ordner</button>
        <button class="btn" disabled={busy} onclick={()=>ask('file')}>+ Datei</button>
        {#if clip.length}
          {@render policy(clip.some(x=>x.directory),!cut||clip[0].source!==id,cut)}
          <button class="btn btn-primary" disabled={busy} onclick={()=>run(paste)}>Einfügen ({clip.length})</button>
          <button class="crumb" aria-label="Zwischenablage leeren" onclick={()=>clip=[]}>×</button>
        {/if}
      </div>
    {/if}
    <input class="input search" type="search" aria-label="Dateien suchen" placeholder="Hier suchen" bind:value={query}/>
  </div>
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if busy}<p role="status">{progress||'Lädt …'}</p>{/if}
  {#if picked.length&&!busy}
    <div class="actions selected">
      <button class="btn" onclick={()=>{picked=[];menu=''}}>{picked.length} ausgewählt ×</button>
      {#if bin}
        {#if picked.length===1}<button class="btn" onclick={()=>ask('restore')}>Wiederherstellen</button>{/if}
      {:else}
        {#if picked.length===1}
          {#if !item?.directory}<button class="btn" onclick={()=>run(()=>read(false))}>Download</button><button class="btn" onclick={()=>run(()=>read(true))}>Textvorschau</button>{/if}
          <button class="btn" onclick={()=>ask('move')}>Umbenennen</button>
          <button class="btn" onclick={()=>ask('details')}>Eigenschaften</button>
        {/if}
        <button class="btn" onclick={()=>stash(false)}>Kopieren</button>
        <button class="btn" onclick={()=>ask('transfer')}>Kopieren nach …</button>
        <button class="btn" onclick={()=>stash(true)}>Ausschneiden</button>
        <button class="btn" onclick={()=>ask('relocate')}>Verschieben nach …</button>
        <button class="btn" onclick={()=>ask('trash')}>In den Papierkorb</button>
      {/if}
    </div>
  {/if}
  <div class="entries" class:tiles>
    {#each visible as f (f.name)}
      <div class="row" class:checked={picked.includes(f.name)}>
        <input type="checkbox" disabled={busy} aria-label={display(f.name)+' auswählen'} value={f.name} bind:group={picked}/>
        <button class="entry" disabled={busy} oncontextmenu={e=>{e.preventDefault();picked=[f.name];menu=f.name}}
          onclick={()=>{if(!bin&&f.directory)go(path(f.name));else{picked=[f.name];menu=''}}}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
            {#if f.directory}<path d="M3 5h7l2 3h9v12H3z" fill="var(--nx-soft)"/>{:else}<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5"/>{/if}
          </svg>
          <strong>{display(f.name)}</strong>
        </button>
        <small>{f.directory?'Ordner':size(f.size)}</small>
        <small>{new Date(f.modified).toLocaleDateString('de-DE')}</small>
        <button class="more" aria-label={'Aktionen für '+display(f.name)} onclick={()=>{picked=[f.name];menu=menu===f.name?'':f.name}}>•••</button>
        {#if menu===f.name&&!bin}<div class="actions context"><button class="btn" onclick={()=>ask('move')}>Umbenennen</button><button class="btn" onclick={()=>stash(false)}>Kopieren</button><button class="btn" onclick={()=>ask('trash')}>In den Papierkorb</button></div>{/if}
      </div>
    {:else}{#if !busy}<p class="muted">{query?'Keine Treffer':bin?'Papierkorb leer':'Leerer Ordner'}</p>{/if}{/each}
  </div>
  <small>{visible.length} Einträge</small>
</section>
<dialog bind:this={dialog} onclose={()=>editing=false}>
  <form onsubmit={e=>{e.preventDefault();apply()}}>
    <h2>{titles[op]}</h2>
    {#if choosing&&item}
      <small>{#if picked.length>1}{picked.length} Einträge{:else}{name} / {path(item.name)}{#if !item.directory} · {size(item.size)}{/if}{/if}</small>
      <label>Zielordner<select class="input" value={target} onchange={e=>{if(op==='relocate'&&e.currentTarget.value===id)conflict='keep';void browse(e.currentTarget.value,'')}}>{#each shares as share}<option value={share.id}>{share.name}</option>{/each}</select></label>
      <label>Unterordner<select class="input" disabled={loading} value="" onchange={e=>browse(target,e.currentTarget.value==='..'?folder.split('/').slice(0,-1).join('/'):join(folder,e.currentTarget.value))}>
        <option value="">{folder||'Hauptverzeichnis'}</option>
        {#if folder}<option value="..">↑ Eine Ebene höher</option>{/if}
        {#each dirs as dir}<option value={dir}>{dir}</option>{/each}
      </select></label>
      {#if picked.length===1}<label>{item.directory?'Ordnername':'Dateiname'}<input class="input" required maxlength="255" pattern="[^/]+" bind:value/></label>{/if}
      {@render policy(selection().some(x=>x.directory),op==='transfer'||target!==id,op==='relocate')}
      {#if targetError}<span role="alert">{targetError}</span>
      {:else if sameDestination}<small>Anderen Ordner oder Dateinamen wählen.</small>
      {/if}
    {:else if op==='details'&&item}<strong>{item.name}</strong><span>{size(item.size)} · {new Date(item.modified).toLocaleString('de-DE')}</span><code>{item.mode}</code>
    {:else if op==='preview'}<pre>{preview}</pre>
    {:else if op==='trash'}<p>{picked.length} Einträge verschieben?</p>
    {:else}<label>Name<input class="input" required maxlength="240" bind:value/></label>{#if op==='restore'||op==='move'}{@render policy(true)}{/if}{/if}
    <div class="actions"><button type="button" class="btn" onclick={()=>dialog?.close()}>Schließen</button>
      {#if !['details','preview'].includes(op)}<button class="btn btn-primary" disabled={choosing&&(loading||!!targetError||sameDestination)}>{op==='transfer'?'Kopieren':op==='relocate'?'Verschieben':titles[op]}</button>{/if}
    </div>
  </form>
</dialog>
<style>
  section{min-width:0;overflow-wrap:anywhere}
  .line,.entry{display:flex;gap:10px;align-items:center}
  .line{flex-wrap:wrap;justify-content:space-between}
  .bar{margin:18px 0}
  .crumb,.entry,.more{border:0;background:transparent;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:6px;overflow-wrap:anywhere}
  .crumb{font-size:1rem;font-weight:650}
  .entry:hover,.crumb:hover,svg{color:var(--nx-accent)}
  svg{width:24px;height:24px;flex:none}
  .search{max-width:210px}
  .row{display:grid;grid-template-columns:20px minmax(0,1fr) 80px 90px 36px;align-items:center;gap:8px;border-top:1px solid var(--nx-line);padding:10px 4px}
  .row:hover,.checked,.selected,.context{background:var(--nx-soft);border-radius:8px}
  .context{grid-column:1/-1}
  .selected{padding:10px}
  .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:10px}
  .tiles .row{border:1px solid var(--nx-line);border-radius:10px;grid-template-columns:20px 1fr 36px;grid-template-rows:auto auto auto;padding:10px}
  .tiles .entry{grid-area:2/1/3/-1;flex-direction:column;text-align:center}
  .tiles .more{grid-area:1/3}
  .tiles small{grid-column:1/-1;text-align:center}
  .tiles svg{width:42px;height:42px}
  small{color:var(--nx-muted)}
  dialog{border:1px solid var(--nx-line);border-radius:16px;background:var(--nx-panel);color:inherit;width:min(92vw,480px)}
  dialog::backdrop{background:#10182055}
  .actions .policy{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--nx-muted)}
  .actions .policy select{width:auto;flex:none}
  dialog{overflow-wrap:anywhere;box-sizing:border-box}
  dialog .input{min-width:0;width:100%;box-sizing:border-box}
  form,label{display:grid;gap:14px;min-width:0}
  pre{white-space:pre-wrap;overflow:auto;max-height:55vh}
  [role=alert]{color:var(--nx-red)}
  @media(max-width:740px){.row{grid-template-columns:20px minmax(0,1fr) 36px}.row small{display:none}.search{max-width:none}}
</style>
