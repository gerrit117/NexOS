<script lang="ts">
  import {api,jobPct,JOB_STATE,type Me,type Job} from './api';
  import {activity,jobLabel} from './activity.svelte';
  type Details={source:string;target:string;path:string;to:string;batch?:string};
  let {me,close}:{me:Me;close:()=>void}=$props();
  let details=$state<Record<number,Details>>({}),shares=$state<Record<string,string>>({});
  let busy=$state(0),error=$state('');
  const active=$derived(activity.active);
  const own=(j:Job)=>me.isAdmin&&j.resumable&&j.user_id===me.id;
  const ids=$derived(active.filter(own).map(j=>j.id).sort((a,b)=>a-b).join(','));
  $effect(()=>{
    const key=ids;
    if(!key)return;
    let stopped=false;
    void api<{shares:{id:string;name:string}[]}>('POST','/storage/files',{op:'info'}).then(data=>{
      if(!stopped)shares=Object.fromEntries((data.shares??[]).map(s=>[s.id,s.name]));
    }).catch(()=>{});
    const pending=key.split(',').map(Number);
    async function load(){
      while(!stopped&&pending.length){
        const id=pending.shift()!;
        if(details[id])continue;
        try{
          const d=await api<Details>('GET','/jobs/'+id+'/transfer');
          if(!stopped&&d?.path)details[id]=d;
        }catch{/* The transfer may have finished while the menu opened. */}
      }
    }
    void Promise.resolve().then(()=>Promise.all([load(),load(),load()]));
    return ()=>{stopped=true};
  });
  const groups=$derived.by(()=>{
    const result=new Map<string,Job[]>();
    for(const j of active){
      const key=details[j.id]?.batch||String(j.id);
      if(!result.has(key))result.set(key,[]);
      result.get(key)!.push(j);
    }
    return [...result.values()];
  });
  async function control(j:Job,action:'pause'|'resume'|'cancel'){
    if(action==='cancel'&&!confirm('Auftrag abbrechen?'))return;
    busy=j.id;error='';
    try{await api('POST','/jobs/'+j.id+'/'+action)}
    catch(e){error=(e as Error).message}
    finally{await activity.refresh();busy=0}
  }
</script>

<section class="panel transfers" aria-label="Laufende Aufträge">
  <div class="line"><strong>Aufträge · {active.length}</strong><a href="#/jobs" onclick={close}>Alle anzeigen</a></div>
  {#if error}<small role="alert">{error}</small>{/if}
  {#each groups as group}
    <div class="batch">
      {#if group.length>1}<b>{jobLabel(group[0])} · {group.length} Einträge</b>{/if}
      {#each group as j (j.id)}
        {@const d=details[j.id]}
        <article>
          <div class="line"><strong>{d?.path.split('/').pop()||jobLabel(j)}</strong><span>{jobPct(j)} %</span></div>
          {#if d}<small>{shares[d.source]??d.source} / {d.path} → {shares[d.target]??d.target} / {d.to}</small>{/if}
          <div class="meter" role="progressbar" aria-valuenow={jobPct(j)} aria-valuemin="0" aria-valuemax="100" aria-label={jobLabel(j)}><span style:width={jobPct(j)+'%'}></span></div>
          <small>{j.waitingRelease?"Wartet auf Freigabe":j.scheduled?j.message:j.needs_decision?'Dateikonflikt':j.state==='running'?(j.message||jobLabel(j)):JOB_STATE[j.state]?.label}</small>
          {#if own(j)&&['paused','queued','running'].includes(j.state)}
            <div class="buttons">
              {#if j.waitingRelease}<a href="#/jobs" onclick={close}>Quelle freigeben</a>
              {:else if j.needs_decision}<a href="#/jobs" onclick={close}>Entscheiden</a>
              {:else}<button class="btn btn-small" disabled={!!busy} onclick={()=>control(j,j.state==='paused'?'resume':'pause')}>{j.scheduled?'Jetzt starten':j.state==='paused'?'Fortsetzen':'Pausieren'}</button>{/if}
              <button class="btn btn-small" disabled={!!busy} onclick={()=>control(j,'cancel')}>Abbrechen</button>
            </div>
          {/if}
        </article>
      {/each}
    </div>
  {/each}
</section>
<style>
  .transfers{position:absolute;z-index:90;top:calc(100% + 6px);right:12px;width:min(410px,calc(100vw - 24px));padding:16px;box-shadow:0 12px 32px #10203028;max-height:70dvh;overflow:auto;overflow-wrap:anywhere}
  .line,.buttons{display:flex;align-items:center;gap:8px;justify-content:space-between}
  .line span{white-space:nowrap}
  .buttons{justify-content:flex-start}
  .batch{border-top:1px solid var(--nx-line);padding-top:12px;margin-top:12px}
  .batch>b{color:var(--nx-accent);font-size:12px}
  article{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}
  article+article,b+article{margin-top:12px}
  small{color:var(--nx-muted)}
  .meter{width:100%}
</style>
