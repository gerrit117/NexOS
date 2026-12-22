<script module lang="ts">
  type Need={id:string;name:string;format:string;saved:boolean;locked:boolean};
  type Link={id:string;dataset:string;name:string;nfs?:boolean;smb:boolean;docker:boolean;mounted:boolean;containers?:string[]};
  export type Startup={guid:string;name:string;auto:boolean;state:string;problem?:string;keys?:Need[];links?:Link[]};
</script>
<script lang="ts">
  import {api,ApiError} from './api';
  let {rows,unknown=false,reload,onunauthorized,working=$bindable(false)}:{rows:Startup[];unknown?:boolean;reload:()=>Promise<void>;onunauthorized:()=>void;working?:boolean}=$props();
  let selected=$state<Startup>(),slot=$state<Need>(),op=$state(''),error=$state(''),confirm=$state(''),keep=$state(false),fileMode=$state(false);
  let dlg=$state<HTMLDialogElement>(),field=$state<HTMLInputElement>(),file=$state<HTMLInputElement>();
  const labels:Record<string,string>={offline:'Offline',ready:'Bereit',locked:'Gesperrt',pending:'Ordner ausgehängt',blocked:'Prüfung nötig'};
  function open(r:Startup,action:string,k?:Need){
    selected=r;slot=k;op=action;keep=false;error=confirm='';
    fileMode=!!k&&!['luks','passphrase'].includes(k.format);
    dlg?.showModal()
  }
  function clean(){if(field)field.value='';if(file)file.value='';error=confirm='';keep=false}
  async function submit(){
    const r=selected;
    if(!r||working||confirm!==r.name)return;
    working=true;error='';
    try{
      let key='';
      if(op==='resume'&&slot){
        const f=file?.files?.[0];
        if(fileMode&&(!f||!f.size||f.size>1048576))throw new Error('Schlüsseldatei bis 1 MiB auswählen.');
        const bytes=fileMode?new Uint8Array(await f!.arrayBuffer()):new TextEncoder().encode(field?.value??'');
        let raw='';
        for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
        key=btoa(raw);bytes.fill(0);
        if(field)field.value='';
        if(file)file.value='';
      }
      await api('POST','/storage/manage',{name:r.name,guid:r.guid,confirm:op+' '+confirm,op,auto:op==='auto'&&!r.auto,datasetId:slot?.id??'',key,remember:keep});
      dlg?.close();await reload()
    }catch(e){if(e instanceof ApiError&&e.status===401)onunauthorized();error=e instanceof Error?e.message:'Speicher nicht verfügbar.'}
    finally{working=false}
  }
</script>
<section class="panel panelbody" aria-label="Poolstart">
  <h2>Poolstart</h2>
  {#each rows as r (r.guid)}
    <div class="row">
      <div class="actions">
        <b>{r.name}</b>
        <span class="badge" class:issue={r.state==='blocked'}>{labels[r.state]??'Unbekannt'}</span>
      </div>
      <div class="actions">
        <button class="btn" disabled={working||(!r.auto&&r.state==='blocked')} onclick={()=>open(r,'auto')}>{r.auto?'Autostart an':'Autostart aus'}</button>
        {#if r.state==='offline'||r.state==='pending'||r.keys?.some(k=>k.saved&&k.locked)}
          <button class="btn" disabled={working||r.state==='blocked'} onclick={()=>open(r,'resume')}>Wieder verbinden</button>
        {/if}
      </div>
    </div>
    {#if r.problem}<p role="alert">{r.problem}</p>{/if}
    {#each r.keys??[] as k}
      <div class="row key">
        <span>{k.name} · {k.locked?'Gesperrt':'Entsperrt'}{k.saved?' · Schlüssel hinterlegt':''}</span>
        <div class="actions">
          {#if k.saved}<button class="btn" disabled={working} onclick={()=>open(r,'forget',k)}>Schlüssel entfernen</button>{/if}
          {#if k.locked&&r.state!=='blocked'}<button class="btn btn-primary" disabled={working} onclick={()=>open(r,'resume',k)}>Entsperren</button>{/if}
        </div>
      </div>
    {/each}
    {#if r.links?.length}
      <details open={r.state!=='ready'}>
        <summary>Abhängigkeiten · {r.links.length}</summary>
        {#each r.links as link}
          <div class="row key">
            <div><b>{link.name}</b> · {link.mounted?'Eingehängt':'Wartet'}<small>{link.dataset}</small></div>
            <div class="actions">
              {#if link.nfs}<span class="badge">NFS</span>{/if}{#if link.smb}<span class="badge">SMB</span>{/if}
              {#if link.docker}<span class="badge">Docker</span>{/if}
              {#each link.containers??[] as c}<span>{c}</span>{/each}
            </div>
          </div>
        {/each}
        {#if unknown}<small>Containerzuordnung derzeit nicht verfügbar.</small>{/if}
      </details>
    {/if}
  {/each}
</section>
<dialog bind:this={dlg} onclose={clean} oncancel={e=>{if(working)e.preventDefault()}}>
  {#if selected}
    <form onsubmit={e=>{e.preventDefault();void submit()}} autocomplete="off">
      <h2>{selected.name} · {op==='auto'?'Autostart':op==='forget'?'Schlüssel entfernen':slot?'Entsperren':'Wieder verbinden'}</h2>
      {#if op==='auto'}
        <p>{selected.auto?'Autostart ausschalten und alle für diesen Pool hinterlegten Startschlüssel entfernen? Der laufende Pool bleibt aktiv.':'Beim Systemstart nach eindeutiger Prüfung mit Schreibzugriff importieren und gemeinsame Ordner einhängen. Gesperrte Daten warten auf ihren Schlüssel.'}</p>
      {:else if op==='forget'}
        <p>Der hinterlegte Schlüssel für {slot?.name} wird entfernt. Der aktuelle Zugriff bleibt bestehen.</p>
      {:else}
        <small>Der Pool wird bei Bedarf mit Schreibzugriff importiert. Verfügbare Ordner und abhängige Dienste können starten.</small>
        {#if slot}
          <b>{slot.name}</b>
          {#if slot.format==='luks'}<label class="choice"><input type="checkbox" bind:checked={fileMode}/> Schlüsseldatei verwenden</label>{/if}
          {#if fileMode}<label>Schlüsseldatei<input type="file" required bind:this={file}/></label>
          {:else}<label>Passphrase<input type="password" class="input" required bind:this={field} autocomplete="off"/></label>{/if}
          {#if selected.auto}
            <label class="choice"><input type="checkbox" bind:checked={keep}/> Auf diesem Server für den Autostart speichern</label>
            {#if keep}<small>Wer das Systemlaufwerk und den lokalen Geräteschlüssel besitzt, kann die Daten entsperren. Separaten Ersatzschlüssel sichern.</small>{/if}
          {/if}
        {/if}
      {/if}
      <label>Poolname zur Bestätigung<input class="input" required bind:value={confirm}/></label>
      {#if error}<span role="alert">{error}</span>{/if}
      <div class="actions">
        <button class="btn btn-primary" disabled={working||confirm!==selected.name}>{working?'Wird ausgeführt …':'Bestätigen'}</button>
        <button class="btn" type="button" disabled={working} onclick={()=>dlg?.close()}>Abbrechen</button>
      </div>
    </form>
  {/if}
</dialog>
<style>
  .row,.choice{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .row{justify-content:space-between;border-top:1px solid var(--nx-line);padding:12px 0;overflow-wrap:anywhere}
  .key{margin-left:12px}
  summary{cursor:pointer;padding:9px 0}
  small{display:block;color:var(--nx-muted)}
  dialog{border:1px solid var(--nx-line);border-radius:16px;background:var(--nx-panel);color:inherit;width:min(92vw,480px)}
  dialog::backdrop{background:#10182055}
  form,label{display:grid;gap:12px;min-width:0}
  input{min-width:0;max-width:100%}
  [role=alert],.issue{color:var(--nx-red)}
</style>
