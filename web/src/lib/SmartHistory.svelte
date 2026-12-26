<script lang="ts">
  import { api, ApiError } from './api';
  let {id,onunauthorized}:{id:string;onunauthorized:()=>void}=$props();
  const labels={temperature:'Temperatur',pending:'Schwebende Sektoren',reallocated:'Neu zugewiesene Sektoren',offline:'Nicht korrigierbar',mediaErrors:'Medienfehler',used:'Verschleiß',spare:'Reserve'};
  type Metric=keyof typeof labels;
  type Sample={at:string}&Partial<Record<Metric,number>>;
  let rows=$state<Sample[]>([]),days=$state(1),metric=$state<Metric>('temperature');
  let error=$state(''),busy=$state(false),open=$state(false),index=$state<number>();
  const metrics=$derived((Object.keys(labels) as Metric[]).filter(k=>rows.some(r=>r[k]!=null)));
  const points=$derived(rows.flatMap(r=>r[metric]!=null&&Date.parse(r.at)>=Date.now()-days*86400000?[{at:Date.parse(r.at),value:r[metric]!}]:[]));
  const low=$derived(Math.min(...points.map(p=>p.value)));
  const high=$derived(Math.max(...points.map(p=>p.value)));
  const current=$derived(points[index??points.length-1]??points.at(-1));
  const suffix=$derived(metric==='temperature'?' °C':metric==='used'||metric==='spare'?' %':'');
  function x(at:number){return 5+390*(at-points[0].at)/Math.max(1,points.at(-1)!.at-points[0].at)}
  function y(v:number){return low===high?54:100-(v-low)*92/(high-low)}
  const path=$derived(points.map((p,i)=>(i&&p.at-points[i-1].at<1500000?'L':'M')+x(p.at)+' '+y(p.value)).join(' '));
  function date(at:number){return new Date(at).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
  $effect(()=>{
    if(!open)return;
    let active=true;
    busy=true;error='';index=undefined;rows=[];
    api<Sample[]>('GET','/storage/history?id='+encodeURIComponent(id)).then(d=>{
      if(!active)return;
      rows=d.reverse();metric=metrics[0]??'temperature';
    }).catch(e=>{if(active){if(e instanceof ApiError&&e.status===401)onunauthorized();else error='Verlauf nicht verfügbar.'}})
    .finally(()=>{if(active)busy=false});
    return ()=>{active=false};
  });
</script>
<details bind:open>
  <summary>SMART-Verlauf</summary>
  {#if busy}Lädt …
  {:else if error}<span role="alert">{error}</span>
  {:else if !metrics.length}<p class="muted">Noch keine Messwerte.</p>
  {:else}
    <div class="inputs">
      <select class="input" aria-label="Messwert" bind:value={metric} onchange={()=>index=undefined}>{#each metrics as k}<option value={k}>{labels[k]}</option>{/each}</select>
      <select class="input" aria-label="Zeitraum" bind:value={days} onchange={()=>index=undefined}><option value={1}>24 Std.</option><option value={7}>7 Tage</option><option value={30}>30 Tage</option></select>
    </div>
    {#if current}
      <div class="scale"><strong>{current.value}{suffix}</strong><span>{date(current.at)}</span></div>
      {#if points.length>1}
        <svg viewBox="0 0 400 108" role="img" aria-label={labels[metric]+' von '+low+' bis '+high+suffix}>
          <path d="M5 8H395 M5 54H395 M5 100H395" stroke="var(--nx-line)" fill="none"/>
          <path d={path} fill="none" stroke="var(--nx-accent)" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx={x(current.at)} cy={y(current.value)} r="4" fill="var(--nx-accent)"/>
        </svg>
        <div class="scale muted"><span>{date(points[0].at)}</span><span>{date(points.at(-1)!.at)}</span></div>
        <input aria-label="Messzeitpunkt" type="range" min="0" max={points.length-1} value={index??points.length-1} oninput={e=>index=e.currentTarget.valueAsNumber}/>
        <div class="scale"><span>Min. {low}{suffix}</span><span>Max. {high}{suffix}</span></div>
      {/if}
    {:else}<p class="muted">Keine Messwerte im Zeitraum.</p>{/if}
  {/if}
</details>
<style>
  summary{cursor:pointer;color:var(--nx-accent);font-weight:550;padding:12px 0 4px;border-top:1px solid var(--nx-line)}
  .inputs,.scale{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0;flex-wrap:wrap}
  .input{width:auto;max-width:100%}
  svg,input{display:block;width:100%;margin:0;accent-color:var(--nx-accent)}
  .scale{font-size:.86rem}
  strong{font-size:1.15rem}
</style>
