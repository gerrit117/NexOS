<script module lang="ts">
  type Folder={name:string;description:string;icon:string;docker:boolean;path:string};
  export type FS={plan?:import("./Protection.svelte").Schedule;snapshotIds?:Record<string,string>;snapshotBytes?:number;name:string;id:string;used:number;available:number;limit:number;compression:string;root:string;keyState:string;format:string;mounted:boolean;snapshots:string[]|null;folder?:Folder};
</script>
<script lang="ts">
  import Protection from './Protection.svelte';
  import {api} from './api';
  let {links,items,name,guid,manage,size,reload,working=$bindable(false)}:{links?:import("./Startup.svelte").Link[];items:FS[];name:string;guid:string;manage:boolean;size:(n:number)=>string;reload:()=>Promise<void>;working?:boolean}=$props();
  const labels:Record<string,string>={dataset:'Dataset anlegen',settings:'Einstellungen speichern',snapshot:'Snapshot erstellen',unlock:'ZFS entsperren',mount:'Einhängen',folder:'Gemeinsamen Ordner anlegen',share:'Ordner speichern',unshare:'Freigabe aufheben'};
  let target=$state(''),op=$state(''),child=$state(''),compression=$state('lz4'),limit=$state<number|undefined>(),error=$state('');
  let field=$state<HTMLInputElement>(),file=$state<HTMLInputElement>();
  let folder=$state({name:'',icon:'Ordner',description:'',docker:false});
  function start(d:FS,action:string){
    error='';target=d.id;op=action;child='';
    compression=op==='settings'?d.compression:'lz4';
    limit=op==='settings'&&d.limit?d.limit/1073741824:undefined;
    folder={name:d.folder?.name??d.name.split('/').pop()!,icon:d.folder?.icon??'Ordner',description:d.folder?.description??'',docker:d.folder?.docker??false};
  }
  async function submit(d:FS){
    if(working||target!==d.id)return;
    working=true;error='';
    try{
      let key='';
      if(op==='unlock'){
        const f=file?.files?.[0];
        if(f&&f.size>1048576)throw new Error('Maximal 1 MiB.');
        const bytes=f?new Uint8Array(await f.arrayBuffer()):new TextEncoder().encode(field?.value??'');
        let raw='';
        for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
        key=btoa(raw);bytes.fill(0);
        if(field)field.value='';
        if(file)file.value='';
      }
      if(op==='folder')folder.name=child;
      await api('POST','/storage/manage',{name,guid,dataset:d.name,datasetId:d.id,op,confirm:op+' '+name,child,compression,limit:Math.round((limit??0)*1073741824),key,folder});
      target='';await reload();
    }catch(e){error=e instanceof Error?e.message:'Vorgang fehlgeschlagen.'}finally{working=false}
  }
</script>
<section aria-label="Dataset-Verwaltung">
  <h3>Datasets und gemeinsame Ordner</h3>
  {#each items as d (d.id)}
    {@const link=links?.find(l=>l.id===d.id)}
    {@const capacity=d.limit||d.used+d.available}
    <div class="item">
      <div class="head"><b>{d.name}</b><span>{size(d.used)} belegt · {size(d.available)} verfügbar</span></div>
      {#if capacity>0}<meter aria-label={'Belegung '+d.name} value={Math.min(d.used,capacity)} max={capacity} high={capacity*.85} optimum={0}></meter>{/if}
      <small>{d.compression==='off'?'Ohne Kompression':d.compression} · {d.limit?size(d.limit)+' Limit':'Kein Limit'} · {d.mounted?'Eingehängt':'Ausgehängt'}{d.keyState==='unavailable'?' · Gesperrt':d.keyState==='available'?' · Entsperrt':''}</small>
      {#if d.folder}
        <div class="folder"><strong>{d.folder.icon} · {d.folder.name}</strong> {d.folder.description}
          <code>{d.folder.path}</code>
          {#if link}
            <div class="actions">
              {#if link.smb}<span class="badge">SMB</span>{/if}
              {#if link.nfs}<span class="badge">NFS</span>{/if}
              {#each link.containers??[] as c}<span class="badge">{c} · {link.running?.includes(c)?'Aktiv':'Gestoppt'}</span>{/each}
              {#each link.sessions??[] as s}<small>{s.user} · {s.address}</small>{/each}
            </div>
            {#if link.mounted}<small>Papierkorb · {link.trashBytes!=null?size(link.trashBytes):'Größe unbekannt'}</small>{/if}
          {/if}
          <small>{d.mounted?'Lokal eingebunden':'Derzeit ausgehängt'}{d.folder.docker?' · Für Docker freigegeben':''}</small>
        </div>
      {/if}
      {#if d.snapshots?.length}<details><summary>Snapshots ({d.snapshots.length}) · {size(d.snapshotBytes??0)}</summary>{#each d.snapshots as snap}<div>{snap}</div>{/each}</details>{/if}
      {#if manage}
        <Protection {name} {guid} {d} plan={d.plan} bind:working {reload}/>
        <div class="actions">
          {#if d.keyState==='unavailable'}
            {#if d.root===d.name}<button class="btn" disabled={working} onclick={()=>start(d,'unlock')}>Entsperren</button>{:else}<span>Schlüssel von {d.root} erforderlich</span>{/if}
          {:else}
            {#if !d.mounted}<button class="btn" disabled={working} onclick={()=>start(d,'mount')}>Einhängen</button>{/if}
            <button class="btn" disabled={working} onclick={()=>start(d,'dataset')}>+ Dataset</button>
            <button class="btn" disabled={working} onclick={()=>start(d,'folder')}>+ Gemeinsamer Ordner</button>
            <button class="btn" disabled={working} onclick={()=>start(d,'snapshot')}>Snapshot</button>
            <button class="btn" disabled={working} onclick={()=>start(d,'settings')}>Einstellungen</button>
            {#if d.name!==name}
              <button class="btn" disabled={working} onclick={()=>start(d,'share')}>{d.folder?'Ordner bearbeiten':'Als Ordner freigeben'}</button>
              {#if d.folder}<button class="btn" disabled={working} onclick={()=>start(d,'unshare')}>Freigabe aufheben</button>{/if}
            {/if}
          {/if}
        </div>
        {#if target===d.id}
          <form onsubmit={e=>{e.preventDefault();void submit(d)}} autocomplete="off">
            <fieldset disabled={working}>
              {#if ['dataset','snapshot','folder'].includes(op)}
                <label>{op==='snapshot'?'Snapshot-Name':op==='folder'?'Ordnername':'Dataset-Name'}<input class="input" required maxlength="80" bind:value={child}/></label>
              {/if}
              {#if ['dataset','settings','folder'].includes(op)}
                <label>Limit in GiB · leer für unbegrenzt<input class="input" type="number" step="any" min="0" max="1048576" bind:value={limit}/></label>
                <label>Kompression<select class="input" bind:value={compression}>{#each ['lz4','zstd','on','off'] as mode}<option value={mode}>{mode}</option>{/each}</select></label>
              {/if}
              {#if op==='folder'||op==='share'}
                {#if op==='share'}<label>Anzeigename<input class="input" required bind:value={folder.name}/></label>{/if}
                <label>Beschreibung<input class="input" maxlength="300" bind:value={folder.description}/></label>
                <label>Symbol<select class="input" bind:value={folder.icon}>{#each ['Ordner','Medien','Fotos','Dokumente','Sicherungen'] as icon}<option>{icon}</option>{/each}</select></label>
                <label class="choice"><input type="checkbox" bind:checked={folder.docker}/> Für Docker freigeben</label>
                <small>Lokaler Ordner. Kein Netzwerkzugriff.</small>
              {:else if op==='unshare'}<p>Der Ordner bleibt eingehängt. Dateien bleiben erhalten.</p>
              {:else if op==='unlock'}
                {#if d.format==='passphrase'}<label>ZFS-Passphrase<input class="input" type="password" bind:this={field} required autocomplete="off"/></label>
                {:else}<label>ZFS-Schlüsseldatei ({d.format})<input type="file" required bind:this={file}/></label>{/if}
              {:else if op==='mount'}<code>/srv/nexos-volumes/{d.id}</code>{/if}
              {#if error}<span role="alert">{error}</span>{/if}
              <div class="actions"><button class="btn btn-primary">{labels[op]}</button><button type="button" class="btn" onclick={()=>target=''}>Abbrechen</button></div>
            </fieldset>
          </form>
        {/if}
      {/if}
    </div>
  {/each}
</section>
<style>
  meter{display:block;width:100%;height:13px;margin:6px 0;accent-color:var(--nx-accent)}
  .head,.actions,.choice{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .head{justify-content:space-between}
  .item{border-top:1px solid var(--nx-line);padding:14px 0;overflow-wrap:anywhere;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
  fieldset,label,.folder{display:grid;min-width:0;gap:8px;border:0;margin:0;padding:0}
  fieldset,.folder{padding:14px;border-radius:10px;background:var(--nx-soft);grid-template-columns:minmax(0,1fr)}
  fieldset{max-width:560px;gap:12px}
  small{color:var(--nx-muted)}
  [role=alert]{color:var(--nx-red)}
</style>
