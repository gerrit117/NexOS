<script lang="ts">
  import type {UnraidPool} from "./unraid";
  import {api,ApiError} from './api';
  type Report={name:string;guid:string;count:number;checked:boolean;groups:string[];datasets:number;encrypted:number};
  let {expected,identities,devices,locked,onunauthorized,working=$bindable(false)}:{
    expected?:UnraidPool;identities:Record<string,string>;devices:{device:string;uuid:string}[];locked:number;onunauthorized:()=>void;working?:boolean
  }=$props();
  let adopting=$state(false),adopted=$state(false),steps=$state<Record<string,string>>({});
  let result=$state<Report>(),confirm=$state(''),fileMode=$state(false),problem=$state('');
  let field=$state<HTMLInputElement>(),file=$state<HTMLInputElement>();
  async function submit(){
    if(working||adopted||result?.checked&&!adopting)return;
    const upload=file?.files?.[0];
    if(locked&&fileMode&&(!upload||!upload.size||upload.size>1048576)){problem='Schlüsseldatei auswählen (max. 1 MiB).';return}
    working=true;problem='';
    const job=crypto.randomUUID?.()??'';
    steps={};
    const update=async()=>{if(job)try{const status=await api<Record<string,string>>('GET','/storage/progress?id='+job+'&manage='+(adopting?'1':'0'));if(working)steps=status}catch{}};
    const timer=setInterval(update,650);
    let bytes:Uint8Array|undefined;
    try{
      let key='';
      if(locked){
        bytes=fileMode?new Uint8Array(await upload!.arrayBuffer()):new TextEncoder().encode(field?.value??'');
        if(field)field.value='';
        if(file)file.value='';
        if(!bytes.length)throw new Error('Schlüssel fehlt.');
        let binary='';
        for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
        key=btoa(binary);bytes.fill(0);binary='';
      }
      const input={devices,identities,key,job,unraid:expected,guid:result?.guid??'',confirm:result?confirm:''};
      const request=adopting&&result?api<Report>('POST','/storage/manage',{op:'import',name:result.name,guid:result.guid,input,confirm:'import '+confirm}):api<Report>('POST','/storage/check',input);
      input.key='';
      key='';
      result=await request;
      adopted=adopting;
      steps=Object.fromEntries(devices.map(d=>[d.device,'OK']));
      confirm='';
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      await update();
      problem=e instanceof Error?e.message:'Prüfung fehlgeschlagen.';
    }finally{
      clearInterval(timer);
      bytes?.fill(0);
      if(field)field.value='';
      if(file)file.value='';
      working=false;
    }
  }
</script>

{#if result}
  <section class="summary">
    <h3>{result.name} · {result.count} {result.count===1?'Gerät':'Geräte'}</h3>
    <div class="muted">Pool-ID {result.guid}</div>
    {#if result.checked}
      <strong role="status">{adopted?'Pool übernommen · Bestand aktualisieren':'Prüfung abgeschlossen · Pool wieder exportiert'}</strong>
      {#each result.groups as g}<div>{g}</div>{/each}
      <div>{result.datasets} {result.datasets===1?'Dataset':'Datasets'} · {result.encrypted} mit ZFS-Verschlüsselung</div>
    {/if}
  </section>
{/if}
{#if working||problem}
  {#each devices as d}<div class="row"><span>/dev/{d.device}</span><span>{steps[d.device]==='Prüfung'&&!working?'Fehler':steps[d.device]??(working?'Wartet':'Übersprungen')}</span></div>{/each}
{/if}
{#if result?.checked&&!adopting}<button class="btn" onclick={()=>{adopting=true;confirm=''}}>Übernahme vorbereiten</button>{/if}
{#if !result?.checked||adopting&&!adopted}
  <form onsubmit={e=>{e.preventDefault();void submit()}} autocomplete="off">
    {#if result}
      <p>{adopting?'Der Pool wird erneut geprüft und mit Schreibzugriff übernommen. Datasets bleiben ausgehängt. Nach Neustart erneut importieren und bei Bedarf entsperren.':'Schreibgeschützter Prüfimport ohne Einhängen. Danach wird der Pool wieder exportiert.'}</p>
      <label>Poolname zur Bestätigung<input class="input" bind:value={confirm} required disabled={working}/></label>
    {:else}
      <p>Der Pool muss auf dem Quellsystem exportiert sein.{locked?' Die ausgewählten Geräte werden zur Suche entsperrt und danach wieder gesperrt.':''}</p>
    {/if}
    {#if locked}
      <label>Entsperren mit
        <select class="input" bind:value={fileMode} disabled={working}>
          <option value={false}>Passphrase</option><option value={true}>Schlüsseldatei</option>
        </select>
      </label>
      {#if fileMode}
        <label>Schlüsseldatei · max. 1 MiB<input class="input" type="file" bind:this={file} required disabled={working}/></label>
      {:else}
        <label>{result?'Passphrase erneut eingeben':'Passphrase'}<input type="password" class="input" bind:this={field} autocomplete="off" required disabled={working}/></label>
      {/if}
    {/if}
    {#if problem}<p role="alert">{problem}</p>{/if}
    <button class="btn btn-primary" disabled={working||!!result&&confirm!==result.name}>{working?'Vorgang läuft …':adopting?'Mit Schreibzugriff übernehmen':result?'Prüfimport starten':locked?'Entsperren und Pool suchen':'Pool suchen'}</button>
  </form>
{/if}
<style>
  .row{display:flex;justify-content:space-between;padding:6px}
  form,label,.summary{display:grid;min-width:0;gap:8px;overflow-wrap:anywhere}
  form{gap:14px;max-width:620px}
  .summary{padding:14px;background:var(--nx-soft);border-radius:var(--nx-radius-sm)}
  button{justify-self:start}
  [role=alert]{color:var(--nx-red)}
  .input{min-width:0;max-width:100%}
</style>
