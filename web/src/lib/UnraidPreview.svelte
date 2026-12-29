<script lang="ts">
  import {templateLinks} from './templateLinks';
  import {api,ApiError} from './api';
  import {readUnraid,supportedPool,type UnraidPool} from './unraid';
  type Report={
    pools:{name:string,expected:number,issue?:string,members:{device?:string,issue?:string}[]}[],
    shares:{name:string,locations:string[],uses:string[],templates?:number[],direct?:string[],issue?:string}[]
  };
  let {onunauthorized,select}:{onunauthorized:()=>void,select:(pool:UnraidPool,disks:string[])=>void}=$props();
  let report=$state<Report>(), source=$state<Awaited<ReturnType<typeof readUnraid>>>();
  let includeTemplates=$state(false);
  let templates=$state<Awaited<ReturnType<typeof templateLinks>>>();
  let busy=$state(false),problem=$state('');
  async function load(input:HTMLInputElement){
    const files=Array.from(input.files??[]);
    input.value='';
    if(!files.length||busy)return;
    busy=true;problem='';report=undefined;source=undefined;templates=undefined;
    try{
      const data=await readUnraid(files);
      if(includeTemplates)templates=await templateLinks(files,data.pools.map(p=>p.name));
      const body={...data,links:templates?.links};
      if(new TextEncoder().encode(JSON.stringify(body)).length>65536)throw Error('Zu viele Einträge. Ohne Docker-Vorlagen erneut versuchen.');
      report=await api<Report>('POST','/storage/unraid',body);
      source=data;
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      else problem=e instanceof Error?e.message:'Ordner nicht lesbar.';
    }finally{busy=false}
  }
</script>

<details>
  <summary>Unraid-Konfiguration vergleichen</summary>
  <p>Wähle den Ordner <code>config</code> vom Bootstick. NexOS erhält Pooldaten, Gerätekennungen und Freigabezuordnungen.</p>
  <label class="choice"><input type="checkbox" disabled={busy} bind:checked={includeTemplates} onchange={()=>{report=undefined;source=undefined;templates=undefined;problem=''}}/>Docker-Vorlagen einbeziehen</label>
  <label class="btn" class:busy>Ordner auswählen<input type="file" webkitdirectory disabled={busy} onchange={e=>load(e.currentTarget)}/></label>
  {#if busy}<p role="status">Vergleiche Geräte …</p>{/if}
  {#if problem}<p role="alert">{problem}</p>{/if}
  {#if report&&source}
    {#each report.pools as pool,i}
      {@const p=source.pools[i]}
      <div class="row">
        <b>{pool.name}</b> · {p.type} · {p.profile} · {p.groups} × {p.width}
        {#if pool.issue}<strong>{pool.issue}</strong>{/if}
        <details>
          <summary>{pool.members.filter(m=>!m.issue).length} von {pool.expected||'?' } Geräten zugeordnet</summary>
          {#each pool.members as member,j}
            <div>Gerät {j+1} {member.device?'/dev/'+member.device:''} {member.issue??''}</div>
          {/each}
        </details>
        {#if p.type==='luks:zfs'}<small>Erst alle LUKS-Geräte entsperren, dann die ZFS-Gruppen prüfen.</small>{/if}
        {#if !pool.issue&&supportedPool(p)}
          <button class="btn" onclick={()=>select(p,pool.members.map(m=>m.device??''))}>{pool.name} auswählen</button>
        {/if}
      </div>
    {/each}
    {#if templates}
      <p>{[
        templates.names.length+' '+(templates.names.length===1?'Vorlage':'Vorlagen')+' gelesen',
        templates.skipped?templates.skipped+' übersprungen':'',
        templates.unresolved?templates.unresolved+' '+(templates.unresolved===1?'Pfad offen':'Pfade offen'):''
      ].filter(Boolean).join(' · ')}</p>
    {/if}
    {#if report.shares.length}
      <h3>Freigaben laut Konfiguration</h3>
      {#each report.shares as share}
        <div class="row"><b>{share.name}</b> {share.uses.join(' · ')} · {share.locations.join(' / ')||'Unbekannt'}
          {#if share.direct?.length}<div>Direkt eingebunden über {share.direct.join(', ')}</div>{/if}
          {#if templates&&share.templates?.length}
            <details>
              <summary>{share.templates.length} {share.templates.length===1?'Docker-Vorlage':'Docker-Vorlagen'}</summary>
              {#each share.templates as id}<div>{templates.names[id]} <small>#{id+1}</small></div>{/each}
            </details>
          {/if}
          {#if share.issue}<strong>{share.issue}</strong>{/if}
        </div>
      {/each}
    {/if}
  {/if}
</details>
<style>
  details{margin:12px 0;overflow-wrap:anywhere}
  summary{cursor:pointer;padding:6px 0;font-weight:600}
  label{position:relative;overflow:hidden}
  label:focus-within{outline:2px solid var(--nx-accent)}
  .choice{display:flex;align-items:center;gap:8px;margin:12px 0}
  .choice input{width:18px;height:18px;accent-color:var(--nx-accent)}
  .btn input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}
  .busy{opacity:.6}
  .row{border-top:1px solid var(--nx-line);padding:10px 0;line-height:1.55}
  strong,[role=alert]{color:var(--nx-amber);display:block}
  small,p{color:var(--nx-muted)}
  h3{font-size:1rem}
</style>
