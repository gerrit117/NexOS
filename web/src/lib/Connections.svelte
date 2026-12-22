<script lang="ts">
  import {api,ApiError} from './api';
  let {onunauthorized}:{onunauthorized:()=>void}=$props();
  type Session={user:string;device:string;address:string;share:string;protocol:string;since:string};
  type Status={active:boolean;sessions:Session[];files:(Session&{path:string;write:boolean})[]};
  let status=$state<Status>(),error=$state('');
  function device(s:Session){return [s.device,s.address!==s.device?s.address:''].filter(Boolean).join(' · ')||'–'}
  $effect(()=>{
    let stopped=false,timer:ReturnType<typeof setTimeout>;
    async function refresh(){
      try{
        const result=await api<Status>('POST','/storage/files',{op:'connections'});
        if(stopped)return;
        status=result;error='';
      }catch(e){
        if(stopped)return;
        if(e instanceof ApiError&&e.status===401){onunauthorized();return}
        status=undefined;error=e instanceof Error?e.message:'SMB-Status nicht verfügbar.';
      }
      if(!stopped)timer=setTimeout(refresh,10000);
    }
    void refresh();
    return ()=>{stopped=true;clearTimeout(timer)};
  });
</script>
{#if error}<p role="alert">{error}</p>
{:else if !status}<p>Verbinde …</p>
{:else if !status.active}<p class="muted">SMB ist ausgeschaltet.</p>
{:else}
  <section class="panel panelbody">
    <h2>SMB-Verbindungen <span class="badge">{status.sessions.length}</span></h2>
    {#each status.sessions as s}
      <div class="row"><strong>{s.user||'–'}</strong><span>{device(s)}</span><span>{s.share}</span><small>{s.protocol.replace('_','.')} · {new Date(s.since).toLocaleTimeString('de-DE')}</small></div>
    {:else}<p class="muted">Keine Verbindung.</p>{/each}
  </section>
  <section class="panel panelbody">
    <h2>Geöffnete Dateien <span class="badge">{status.files.length}</span></h2>
    {#each status.files as file}
      <div class="row"><strong>{file.user||'–'}</strong><span>{device(file)}</span><span>{file.share}/{file.path}</span><small>{file.write?'Schreibzugriff':'Lesen'}</small></div>
    {:else}<p class="muted">Keine offenen Dateien.</p>{/each}
  </section>
{/if}
<style>
  section{padding:18px;margin-bottom:16px}
  .row{display:grid;grid-template-columns:1fr 1.5fr 2fr 1fr;gap:10px;align-items:center;padding:12px 0;border-top:1px solid var(--nx-border);overflow-wrap:anywhere}
  @media(max-width:760px){.row{grid-template-columns:1fr;gap:4px}}
</style>
