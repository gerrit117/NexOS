<script module lang="ts">
  export type Schedule={every:string;hour:number;keep:number;last:number;next:number;warning?:string};
  export type Scan={function:string;state:string;end_time:string;examined:string;to_examine:string;errors:string;scrub_pause:string};
</script>
<script lang="ts">
  import {api} from './api';
  import type {FS} from './Datasets.svelte';
  let {name,guid,d,plan,scan,working=$bindable(false),reload}:{name:string;guid:string;d?:FS;plan?:Schedule;scan?:Scan;working?:boolean;reload:()=>Promise<void>}=$props();
  let open=$state(false),every=$state('off'),hour=$state(2),keep=$state(0),prune=$state(false),error=$state(''),action=$state(''),snapshot=$state(''),child=$state('');
  const labels:Record<string,string>={off:'Aus',hourly:'Stündlich',daily:'Täglich',weekly:'Sonntags',monthly:'Am Monatsersten'};
  const busy=$derived(scan?.state==='SCANNING');
  const percent=$derived(Math.min(100,Math.floor(100*Number(scan?.examined)/Number(scan?.to_examine))));
  const stamp=(sec:number)=>new Date(sec*1000).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short',timeZone:'UTC'})+' UTC';
  function edit(a:string){
    open=true;action=a;error='';prune=false;
    every=plan?.every||'off';hour=plan?.hour??2;keep=plan?.keep??0;
    snapshot=d?.snapshots?.at(-1)??'';child='';
  }
  async function submit(){
    if(working)return;
    const count=action==='plan'&&every!=='off'?keep:0;
    if(count&&!prune)return;
    working=true;error='';
    try{
      await api('POST','/storage/manage',{name,guid,op:action,confirm:action+' '+name,dataset:d?.name??'',datasetId:d?.id??'',
         ...(action==='recover'?{snapshot,snapshotId:d?.snapshotIds?.[snapshot],child}:action==='scrub'?{}:{rule:{every,hour:every==='hourly'?0:hour,keep:count},prune})});
      open=false;await reload()
    }catch(e){error=e instanceof Error?e.message:'Aktion fehlgeschlagen.'}finally{working=false}
  }
</script>
<div class="protect" role="group" aria-label={d?'Snapshot-Schutz '+d.name:'Poolprüfung '+name}>
  <div class="bar">
    <strong>{d?'Snapshot-Plan':'Scrub'}</strong>
    <span>{labels[plan?.every||'off']}</span>
    {#if plan?.next}<small>Nächster Lauf · {stamp(plan.next)}</small>{/if}
    <div class="bar buttons">
      <button class="btn" disabled={working} onclick={()=>edit(d?'plan':'scrubPlan')}>{d?'Snapshot-Zeitplan':'Scrub-Zeitplan'}</button>
      {#if !d}
        <button class="btn" disabled={working||busy} onclick={()=>edit('scrub')}>Jetzt prüfen</button>
      {:else if d.snapshots?.length&&d.snapshotIds}
        <button class="btn" disabled={working||d.keyState==='unavailable'} onclick={()=>edit('recover')}>Als Klon wiederherstellen</button>
      {/if}
    </div>
  </div>
  {#if plan?.warning}<span role="alert">{plan.warning}</span>{/if}
  {#if d&&plan?.last}<small>Letzter Snapshot · {stamp(plan.last)}</small>{/if}
  {#if !d&&scan}
    <div class="bar">
      {scan.function==='SCRUB'?'Scrub':'Poolprüfung'} · {busy?(Number(scan.scrub_pause)>0?'Pausiert':'Läuft'):scan.state==='FINISHED'?'Abgeschlossen':scan.state==='CANCELED'?'Abgebrochen':scan.state}
      {#if busy&&Number.isFinite(percent)}<progress aria-label="Prüffortschritt" value={percent} max="100"></progress>{percent} %{/if}
      {#if !busy&&Number(scan.end_time)>0}<small>{stamp(Number(scan.end_time))}</small>{/if}
      {#if Number(scan.errors)>0}<span role="alert">{scan.errors} Fehler</span>{:else if scan.errors==='0'}<small>0 Fehler</small>{/if}
    </div>
  {/if}
  {#if open}
    <form onsubmit={e=>{e.preventDefault();void submit()}}>
      <fieldset disabled={working}>
        {#if action==='recover'}
          <label>Quell-Snapshot<select class="input" bind:value={snapshot}>{#each d?.snapshots??[] as s}<option>{s}</option>{/each}</select></label>
          <label>Neues Dataset unter {name}/<input class="input" required maxlength="80" pattern="[A-Za-z][A-Za-z0-9_.\-]*" bind:value={child}/></label>
          <small>Der Klon ist schreibgeschützt und benötigt den Quell-Snapshot. Das Original bleibt erhalten.</small>
        {:else if action==='scrub'}
          <strong>{name} jetzt auf Datenfehler prüfen?</strong><small>Die Prüfung kann den Pool auslasten.</small>
        {:else}
          <div class="grid">
            <label>Intervall<select class="input" bind:value={every} onchange={()=>prune=false}>
              {#each Object.entries(labels) as [value,label]}{#if d||!['hourly','daily'].includes(value)}<option {value}>{label}</option>{/if}{/each}
            </select></label>
            {#if every!=='off'&&every!=='hourly'}<label>Startzeit (UTC)<select class="input" bind:value={hour}>{#each Array.from({length:24},(_,i)=>i) as h}<option value={h}>{String(h).padStart(2,'0')}:00</option>{/each}</select></label>{/if}
          </div>
          {#if d&&every!=='off'}
            <label>Letzte Snapshots behalten<input class="input" type="number" min="0" max="1000" required bind:value={keep} oninput={()=>prune=false}/></label>
            {#if keep>0}<label class="choice"><input type="checkbox" required bind:checked={prune}/> Ältere automatische Snapshots nach dem nächsten erfolgreichen Lauf löschen. Die letzten {keep} bleiben erhalten.</label>
            {:else}<small>0 · Alle Snapshots behalten</small>{/if}
          {:else if every==='off'}<small>Vorhandene Snapshots bleiben erhalten.</small>{/if}
        {/if}
        {#if error}<span role="alert">{error}</span>{/if}
        <div class="bar">
          <button class="btn btn-primary">{action==='recover'?'Klon erstellen':action==='scrub'?'Scrub starten':'Zeitplan speichern'}</button>
          <button type="button" class="btn" onclick={()=>open=false}>Abbrechen</button>
        </div>
      </fieldset>
    </form>
  {/if}
</div>
<style>
  .protect,fieldset,label,.grid{display:grid;min-width:0;gap:8px;grid-template-columns:minmax(0,1fr)}
  .protect{padding:10px 0;overflow-wrap:anywhere}
  fieldset{margin:0;max-width:560px;border:1px solid var(--nx-line);border-radius:10px;padding:14px;gap:12px;background:var(--nx-soft)}
  .bar,.choice{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .buttons{margin-left:auto}
  .choice{flex-wrap:nowrap}
  .grid{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}
  .input{min-width:0;width:100%;box-sizing:border-box}
  small,.bar>span{color:var(--nx-muted)}
  [role=alert],.bar>[role=alert]{color:var(--nx-red)}
</style>
