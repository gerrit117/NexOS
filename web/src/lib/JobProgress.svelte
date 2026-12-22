<script lang="ts">
  import {activity,jobLabel} from './activity.svelte';
  import {jobPct,JOB_STATE,type Job} from './api';
  let {compact=false}:{compact?:boolean}=$props();
  const active=$derived(activity.active);
  const pct=$derived(active.length?Math.round(active.reduce((sum,j)=>sum+jobPct(j),0)/active.length):0);
  function status(j:Job){
    if(j.state==='running')return jobPct(j)+' %';
    return JOB_STATE[j.state].label+(j.state==='paused'?' · '+jobPct(j)+' %':'');
  }
  const title=$derived(active.length===1?jobLabel(active[0])+' · '+status(active[0]):active.length+' Aufträge · Ø '+pct+' %');
</script>
{#if active.length}
  {#if compact}
    <a class="indicator" href="#/jobs" aria-label={title} {title}>
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" stroke="var(--nx-line)"/>
        <circle cx="16" cy="16" r="13" stroke="currentColor" stroke-linecap="round" pathLength="100" stroke-dasharray={pct+' 100'} transform="rotate(-90 16 16)"/>
      </svg>
      <b>{active.length>99?'99+':active.length}</b>
    </a>
  {:else}
    <section class="panel panelbody" aria-label="Aktive Aufträge">
      <div class="line"><strong>Aufträge · {active.length}</strong><a href="#/jobs">Alle anzeigen</a></div>
      {#each active.slice(0,4) as j (j.id)}
        <a class="task" href="#/jobs">
          <div class="line"><span>{jobLabel(j)} <small>#{j.id}</small></span><b>{status(j)}</b></div>
          <div class="meter" role="progressbar" aria-label={jobLabel(j)} aria-valuenow={jobPct(j)} aria-valuemin="0" aria-valuemax="100"><span style:width={jobPct(j)+'%'}></span></div>
          {#if j.message}<small>{j.message}</small>{/if}
        </a>
      {/each}
    </section>
  {/if}
{/if}
<style>
  .indicator{display:grid;place-items:center;position:relative;width:36px;height:40px;color:var(--nx-accent);text-decoration:none;font-size:12px}
  svg{position:absolute;fill:none;stroke-width:3}
  .line{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
  .task{display:grid;gap:7px;text-decoration:none;color:inherit;margin-top:14px;overflow-wrap:anywhere}
  .task:hover{color:var(--nx-accent)}
  small{color:var(--nx-muted)}
  .meter{width:100%}
</style>
