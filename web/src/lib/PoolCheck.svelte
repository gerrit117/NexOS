<script lang="ts">
  import {api,ApiError} from './api';
  type Report={name:string;guid:string;count:number;checked:boolean;groups:string[];datasets:number;encrypted:number};
  let {devices,locked,onunauthorized,working=$bindable(false)}:{
    devices:{device:string;uuid:string}[];locked:number;onunauthorized:()=>void;working?:boolean
  }=$props();
  let result=$state<Report>(),confirm=$state(''),fileMode=$state(false),problem=$state('');
  let field=$state<HTMLInputElement>(),file=$state<HTMLInputElement>();
  async function submit(){
    if(working||result?.checked)return;
    const upload=file?.files?.[0];
    if(locked&&fileMode&&(!upload||!upload.size||upload.size>1048576)){problem='Schlüsseldatei auswählen (max. 1 MiB).';return}
    working=true;problem='';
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
      const request=api<Report>('POST','/storage/check',{devices,key,guid:result?.guid??'',confirm:result?confirm:''});
      key='';
      result=await request;
      confirm='';
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      problem=e instanceof Error?e.message:'Prüfung fehlgeschlagen.';
    }finally{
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
      <strong role="status">Prüfung abgeschlossen · Pool wieder exportiert</strong>
      {#each result.groups as g}<div>{g}</div>{/each}
      <div>{result.datasets} {result.datasets===1?'Dataset':'Datasets'} · {result.encrypted} mit ZFS-Verschlüsselung</div>
    {/if}
  </section>
{/if}
{#if !result?.checked}
  <form onsubmit={e=>{e.preventDefault();void submit()}} autocomplete="off">
    {#if result}
      <p>Schreibgeschützter Prüfimport ohne Einhängen. Danach wird der Pool wieder exportiert.</p>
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
    <button class="btn btn-primary" disabled={working||!!result&&confirm!==result.name}>{working?'Prüfung läuft …':result?'Prüfimport starten':locked?'Entsperren und Pool suchen':'Pool suchen'}</button>
  </form>
{/if}
<style>
  form,label,.summary{display:grid;min-width:0;gap:8px;overflow-wrap:anywhere}
  form{gap:14px;max-width:620px}
  .summary{padding:14px;background:var(--nx-soft);border-radius:var(--nx-radius-sm)}
  button{justify-self:start}
  [role=alert]{color:var(--nx-red)}
  .input{min-width:0;max-width:100%}
</style>
