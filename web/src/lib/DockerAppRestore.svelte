<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';
  import {activity} from './activity.svelte';
  import DockerSharePicker from './DockerSharePicker.svelte';

  type Share={id:string;name:string;offline?:boolean};
  type Snapshot={time:string;id:string;frozen?:boolean;profile?:string};
  type Migration={
    version:number;reference:string;local:boolean;network:string;keys:string[];
    rule?:{after:Record<string,boolean>|null;delay:number};
    ports:{host:number;container:number;protocol:string;ip:string}[]|null;
    storage:{purpose:string;source:string;subpath?:string;target:string;readOnly:boolean;included:boolean}[];
  };
  type Contents={source:{id:string;path:string};apps:{name:string;image:string;bytes:number;variables:number;mounts:number;migration?:Migration}[]};
  type Plan={bytes:number;free:number;existing:string[];running:string[];attached:string[];confirm:string};
  let {shares,close,submitted,onlogout}:{shares:Share[];close:()=>void;submitted:(id:number)=>void;onlogout:()=>void}=$props();
  let dialog:HTMLDialogElement;
  let targets=$state<string[]>([]),target=$state(''),password=$state('');
  let snapshots=$state<Snapshot[]>([]),snapshot=$state(''),contents=$state<Contents>(),plan=$state<Plan>();
  let names=$state<string[]>([]),id=$state(''),path=$state(''),mode=$state('copy');
  let error=$state(''),busy=$state(true),picking=$state(false);
  const original=$derived(shares.find(s=>s.id===contents?.source.id));
  const destination=$derived(mode==='original'?contents?.source:{id,path});
  const current=$derived(shares.find(s=>s.id===destination?.id));
  const ready=$derived(!busy&&(contents?names.length>0&&current&&!current.offline:snapshots.length?!!snapshot:target&&password.length>=12));
  const active=$derived(snapshots.find(s=>s.id===snapshot));

  function size(bytes:number){
    const u=Math.min(5,Math.floor(Math.log(Math.max(1,bytes))/Math.log(1024)));
    return (bytes/1024**u).toLocaleString('de-DE',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB','PiB'][u];
  }
  function downloadManifest(){
    if(!contents)return;
    const apps=contents.apps.filter(a=>names.includes(a.name)).map(a=>{
      const {local,...config}=a.migration!;
      return {name:a.name,image:a.image,...config};
    });
    const data={format:'nexos-appdata-migration-v1',snapshot,source:contents.source,apps};
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    link.download='nexos-migration-'+snapshot.slice(0,12)+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function date(s:Snapshot){return (s.frozen?'Vor Update · ':s.profile?'Zeitplan · ':'')+new Date(s.time).toLocaleString('de-DE')+' · '+s.id.slice(0,8)}
  function fail(e:unknown){
    if(e instanceof ApiError&&e.status===401)onlogout();
    error=e instanceof Error?e.message:'Archiv nicht verfügbar.';
  }
  async function load(){
    try{
      const data=await api<{options:{available:boolean;targets:{name:string;hasArchive:boolean}[]}}>('GET','/backups');
      if(!data.options.available)throw new Error('Restic ist nicht installiert.');
      targets=data.options.targets.filter(t=>t.hasArchive).map(t=>t.name);
      if(!targets.length)error='Kein Sicherungsarchiv gefunden.';
    }catch(e){fail(e)}finally{busy=false}
  }
  onMount(()=>{dialog.showModal();void load()});

  function back(){
    error='';
    if(plan)plan=undefined;
    else if(contents){contents=undefined;names=[];mode='copy';id=path=''}
    else if(snapshots.length){snapshots=[];snapshot=password=''}
    else{password='';close()}
  }
  async function submit(ev:SubmitEvent){
    ev.preventDefault();
    if(!ready)return;
    busy=true;error='';
    const url='/system/docker/appdata/restore';
    const auth={target,password};
    try{
      if(!snapshots.length){
        snapshots=await api<Snapshot[]>('POST',url,{...auth,action:'list'});
        if(!snapshots.length)error='Keine geprüfte Appdata-Sicherung gefunden.';
      }else if(!contents){
        contents=await api<Contents>('POST',url,{...auth,action:'inspect',snapshot});
      }else{
        const data={...auth,snapshot,names,destination,replace:mode==='original'};
        if(!plan)plan=await api<Plan>('POST',url,{...data,action:'preview'});
        else{
          const job=await api<{id:number}>('POST',url,{...data,action:'restore',confirm:plan.confirm});
          password='';submitted(job.id);void activity.refresh();
        }
      }
    }catch(e){fail(e);plan=undefined}finally{busy=false}
  }
</script>

<dialog bind:this={dialog} aria-label="Appdata wiederherstellen" oncancel={e=>{e.preventDefault();if(!busy){password='';close()}}}>
  <form onsubmit={submit}>
    <h2>Appdata wiederherstellen</h2>
    {#if !snapshots.length}
      <label class="field">Archiv
        <select class="input" bind:value={target} disabled={busy} onchange={()=>{password=error=''}}>
          <option value="">Auswählen</option>
          {#each targets as t}<option value={t}>{t}</option>{/each}
        </select>
      </label>
      <label class="field">Archivpasswort
        <input type="password" class="input" autocomplete="current-password" bind:value={password} disabled={busy}/>
      </label>
    {:else if !contents}
      <label class="field">Sicherungsstand
        <select class="input" bind:value={snapshot} disabled={busy}>
          <option value="">Auswählen</option>
          {#each snapshots as s}<option value={s.id}>{date(s)}</option>{/each}
        </select>
      </label>
    {:else}
      {#if active}<p class="muted">{target} · {date(active)}</p>{/if}
      <div class="summary">
        {#each contents.apps as app}
          {#if !plan||names.includes(app.name)}
            <div class="entry">
              <label>{#if !plan}<input type="checkbox" disabled={busy} bind:group={names} value={app.name}/>{/if} <strong>{app.name}</strong></label>
              <span>{size(app.bytes)}</span>
              <small>{app.image} · {app.mounts} {app.mounts===1?'Einbindung':'Einbindungen'}{#if app.variables} · {app.variables} {app.variables===1?'Variable':'Variablen'} ohne Werte{/if}</small>
              {#if plan}
                <small>{plan.existing.includes(app.name)?'Vorhandener Ordner':'Neuer Ordner'} · {plan.running.includes(app.name)?'Neustart':plan.attached.includes(app.name)?'Bleibt gestoppt':'Ohne Containerwechsel'}</small>
              {/if}
            </div>
          {/if}
        {/each}
      </div>
      {#if !plan && names.length}
        <details class="migration">
          <summary>Umzug prüfen</summary>
          {#each contents.apps.filter(a=>names.includes(a.name)) as app}
            {@const m=app.migration}
            <article>
              <strong>{app.name}</strong>
              {#if m}
                <div>Image · {m.local?'Lokal vorhanden':'Lokal nicht bestätigt'}</div>
                <small class="mono">{m.reference}</small>
                <div>Netzwerk · {m.network}</div>
                {#each m.ports??[] as port}
                  <div>{port.ip}:{port.host} → {port.container}/{port.protocol}</div>
                {/each}
                {#each m.storage as mount}
                  <div>{mount.included?'Appdata gesichert':mount.purpose==='volume'?'Volume separat sichern':mount.purpose==='share'?'Freigabe neu zuordnen':'Ordner separat sichern'} · {mount.target}{mount.readOnly?' (nur lesen)':''}</div>
                {/each}
                {#if m.keys.length}<div>Neu eingeben · {m.keys.join(', ')}</div>{/if}
                {#if !m.rule}
                  <div>Startabhängigkeiten unbekannt</div>
                {:else}
                  {#each Object.entries(m.rule.after??{}) as [dep,healthy]}
                    <div>Start nach {dep}{healthy?' (Healthcheck)':''} · {names.includes(dep)?'ausgewählt':'separat bereitstellen'}</div>
                  {/each}
                {/if}
              {:else}
                <div>Nur Dateiwiederherstellung verfügbar</div>
              {/if}
            </article>
          {/each}
          {#if contents.apps.filter(a=>names.includes(a.name)).every(a=>a.migration)}
            <button type="button" class="btn btn-small" onclick={downloadManifest}>Manifest herunterladen</button>
          {/if}
        </details>
      {/if}
      {#if !plan}
        <label class="field">Ziel
          <select class="input" disabled={busy} bind:value={mode} onchange={()=>error=''}>
            <option value="copy">Separater Ordner oder andere Freigabe</option>
            <option value="original" disabled={!original||original.offline}>Ursprünglicher Ort · {original?.name??contents.source.id}/{contents.source.path}</option>
          </select>
        </label>
        {#if mode==='copy'}
          <label class="field">Freigabe
            <select class="input" disabled={busy} bind:value={id} onchange={()=>{path=error=''}}>
              <option value="">Auswählen</option>
              {#each shares as share}<option value={share.id} disabled={share.offline}>{share.name}</option>{/each}
            </select>
          </label>
          {#if current}<button type="button" class="btn" disabled={busy} onclick={()=>picking=true}>Ordner wählen</button>{/if}
        {/if}
      {/if}
      {#if current}<p>Ziel · <strong>{[current.name,destination?.path].filter(Boolean).join('/')}</strong></p>{/if}
      {#if plan}
        <p>{size(plan.bytes)} ausgewählt · {size(plan.free)} frei</p>
        <p>Appdata wird ohne Änderungen an der Containerkonfiguration wiederhergestellt.</p>
        {#if plan.existing.length}<p class="alert alert-warn">NexOS ersetzt vorhandene Ordner und bewahrt den bisherigen Stand separat auf.</p>{/if}
      {/if}
    {/if}
    {#if error}<p role="alert" class="alert alert-warn">{error}</p>{/if}
    <footer>
      <button type="button" class="btn" disabled={busy} onclick={back}>{snapshots.length?'Zurück':'Abbrechen'}</button>
      <button class="btn btn-primary" type="submit" disabled={!ready}>{busy?'Bitte warten …':plan?'Wiederherstellen':contents?'Ziel prüfen':snapshots.length?'Inhalt anzeigen':'Archiv öffnen'}</button>
    </footer>
  </form>
  {#if picking&&current}
    <DockerSharePicker {id} title={current.name} initial={path} {onlogout} close={()=>picking=false}
      choose={(next,locked)=>{picking=false;error=locked?'Ordner ist schreibgeschützt.':'';if(!locked)path=next}}/>
  {/if}
</dialog>
<style>
  .migration{margin:.85rem 0}
  summary{cursor:pointer;font-weight:600}
  article{display:grid;grid-template-columns:minmax(0,1fr);gap:.3rem;font-size:.9rem;padding:.7rem 0}
  article small{white-space:normal;overflow-wrap:anywhere}

  .entry small{flex-basis:100%} .field,p{margin-bottom:.75rem}
  dialog{width:min(34rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid #8794ab55;border-radius:1rem;background:var(--panel,Canvas);color:inherit;padding:1.25rem}
  dialog::backdrop{background:#15263d70}
  h2{margin-top:0}
  .summary{display:grid;gap:.45rem;background:#8190a514;padding:.9rem;border-radius:.65rem;max-height:24vh;overflow:auto}
  .summary .entry,footer{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
  .field,p,footer{margin-top:1rem}
  .field{display:grid;gap:.3rem}
  .input{min-width:0}
</style>
