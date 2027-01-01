<script lang="ts">
  import {activity,jobLabel} from '../lib/activity.svelte';
  import { api, ApiError, bytes, can, dateTime, jobDone, jobPct, JOB_STATE, PERM, type Job, type Me } from '../lib/api';


  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  const list=$derived(activity.list);
  const live=$derived(activity.live);
  const loaded=$derived(activity.loaded);
  let error = $state('');


  let busy = $state<Record<number, boolean>>({});

  const canManage = $derived(can(me, PERM.jobsManage));

  type Collision={key:string;path:string;to:string;source:string;target:string;sourceBytes:number;targetBytes:number;sourceTime:string;targetTime:string;move:boolean};
  let conflict=$state<Collision>(),dialog=$state<HTMLDialogElement>(),selected=$state(0);
  let names=$state<Record<string,string>>({});
  let rule=$state('keep'),all=$state(false);

  async function choose(id:number){
    busy[id]=true;
    error='';
    try{
      const shares=api<{shares:{id:string;name:string}[]}>('POST','/storage/files',{op:'info'}).catch(()=>null);
      conflict=await api<Collision>('GET',`/jobs/${id}/conflict`);
      names=Object.fromEntries(((await shares)?.shares??[]).map(s=>[s.id,s.name]));
      selected=id;
      rule='keep';
      all=false;
      dialog?.showModal();
    }catch(e){
      if(e instanceof ApiError&&e.status===401)return onunauthorized();
      error=(e as Error).message;
      await activity.refresh();
    }finally{busy[id]=false}
  }
  async function resolve(){
    if(!conflict||busy[selected])return;
    busy[selected]=true;
    error='';
    try{
      await api('POST',`/jobs/${selected}/resolve`,{key:conflict.key,rule,all});
    }catch(e){
      if(e instanceof ApiError&&e.status===401)return onunauthorized();
      error=(e as Error).message;
    }finally{
      dialog?.close();
      await activity.refresh();
      busy[selected]=false;
    }
  }

  async function control(j: Job, action: 'pause'|'resume'|'cancel'|'release') {
    if (action === 'cancel' && !confirm('Auftrag „'+jobLabel(j)+'“ abbrechen?')) return;
    busy[j.id] = true;
    error = '';
    try {
      if(action==='release'){
        const d=await api<{path:string;source:string}>('GET',`/jobs/${j.id}/transfer`);
        if(!confirm(`Seeding beendet? „${d.path}“ nach erneuter Prüfung in den Papierkorb der Quelle verschieben?`))return;
        await api('POST',`/jobs/${j.id}/release`,{seedingFinished:true});
      }else await api('POST', `/jobs/${j.id}/${action}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onunauthorized();
      error = (e as Error).message;
    } finally {
      await activity.refresh();
      busy[j.id] = false;
    }
  }

</script>

<div class="titlebar">
  <div>
    <h1>Aufträge</h1>

  </div>
  {#if live === 'live'}<span class="badge good">Live</span>
  {:else if live === 'reconnecting'}<span class="badge warn">Verbindung wird wiederhergestellt …</span>
  {:else}<span class="badge bad">Keine Live-Daten</span>{/if}
</div>

{#if error||activity.error}<div class="alert alert-error" role="alert">{error||activity.error}</div>{/if}


<section class="panel">
  {#if !loaded}
    <div class="empty">Aufträge werden geladen …</div>
  {:else if list.length === 0}
    <div class="empty">Noch keine Aufträge.</div>
  {:else}
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Auftrag</th><th>Status</th><th>Fortschritt</th><th>Erstellt</th>
            {#if me.advanced}<th>ID</th><th>Benutzer</th><th>Gestartet</th><th>Beendet</th>{/if}
            {#if canManage}<th></th>{/if}
          </tr>
        </thead>
        <tbody>
          {#each list as j (j.id)}
            {@const s = JOB_STATE[j.state] ?? { label: j.state, badge: '' }}
            <tr>
              <td>
                {jobLabel(j)}
                {#if j.message}<div class="tiny muted">{j.message}</div>{/if}
                {#if j.error}<div class="tiny job-err">{j.error}</div>{/if}
              </td>
              <td><span class="badge {s.badge}">{j.scheduled?'Geplant':s.label}</span></td>
              <td class="job-progress">
                <div
                  class="meter"
                  class:crit={j.state === 'failed'}
                  class:warn={j.state === 'canceled'}
                  role="progressbar"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={jobPct(j)}
                  aria-label="Fortschritt {jobLabel(j)}"
                >
                  <span style:width="{jobPct(j)}%"></span>
                </div>
                <span class="tiny muted">{jobPct(j)} %</span>
              </td>
              <td class="muted">{dateTime(j.created_at)}</td>
              {#if me.advanced}
                <td class="mono">{j.id}</td>
                <td class="mono">{j.user_id ?? 'System'}</td>
                <td class="muted">{j.started_at ? dateTime(j.started_at) : '–'}</td>
                <td class="muted">{j.finished_at ? dateTime(j.finished_at) : '–'}</td>
              {/if}
              {#if canManage}
                <td>
                  {#if !jobDone(j) && !['storage.scan','storage.check','storage.import'].includes(j.kind) && !j.kind.startsWith('Appdata verschieben · ') && !['pausing','canceling'].includes(j.state) && (!j.resumable || (me.isAdmin && j.user_id===me.id))}
                    <div class="controls">
                      {#if j.waitingRelease}
                        <button class="btn btn-small" type="button" disabled={busy[j.id]} onclick={()=>control(j,'release')}>Quelle freigeben</button>
                      {:else if j.resumable&&j.state==='paused'&&j.needs_decision}
                        <button class="btn btn-small btn-primary" type="button" disabled={busy[j.id]} onclick={()=>choose(j.id)}>Entscheiden</button>
                      {:else if j.resumable}
                        <button class="btn btn-small" type="button" disabled={busy[j.id]} onclick={() => control(j,j.state==='paused'?'resume':'pause')}>{j.scheduled?'Jetzt starten':j.state==='paused'?'Fortsetzen':'Pausieren'}</button>
                      {/if}
                      <button class="btn btn-small" type="button" disabled={busy[j.id]} onclick={() => control(j,'cancel')}>Abbrechen</button>
                    </div>
                  {/if}
                </td>
              {/if}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
<dialog bind:this={dialog} aria-label="Dateikonflikt">
  {#if conflict}
    <form onsubmit={e=>{e.preventDefault();void resolve()}}>
      <h2>Gleicher Dateiname</h2>
      <div class="pair">
        <b>Quelle</b><div>{names[conflict.source]??conflict.source} / {conflict.path}<br/><small class="muted">{bytes(conflict.sourceBytes)} · {dateTime(conflict.sourceTime)}</small></div>
        <b>Ziel</b><div>{names[conflict.target]??conflict.target} / {conflict.to}<br/><small class="muted">{bytes(conflict.targetBytes)} · {dateTime(conflict.targetTime)}</small></div>
      </div>
      <label>Aktion
        <select class="input" bind:value={rule}>
          <option value="keep">Beide behalten</option>
          <option value="skip">Überspringen</option>
          <option value="identical">Identische überspringen, sonst beide behalten</option>
          {#if !conflict.move}
            <option value="newer">Nur neuere übernehmen</option>
            <option value="replace">Ersetzen</option>
          {/if}
        </select>
      </label>
      <label><input type="checkbox" bind:checked={all}/> Für alle weiteren Dateien in diesem Auftrag</label>
      <div class="controls">
        <button type="button" class="btn" onclick={()=>dialog?.close()}>Später</button>
        <button class="btn btn-primary" disabled={busy[selected]}>{rule==='replace'?'Ersetzen':'Übernehmen'}</button>
      </div>
    </form>
  {/if}
</dialog>
<style>
  dialog{width:min(460px,94vw);padding:20px;border:1px solid var(--nx-line);border-radius:14px;background:var(--nx-panel,Canvas);color:inherit}
  dialog::backdrop{background:#10203066}
  form{display:grid;gap:18px;grid-template-columns:minmax(0,1fr)}
  h2{margin:0;font-size:18px}
  select{display:block;width:100%;margin-top:6px;min-width:0}
  .pair{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;overflow-wrap:anywhere}

  .controls{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
  @media(max-width:720px){
    table,tbody,td{display:block;width:auto;min-width:0}
    thead{display:none}
    tr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:12px;gap:10px;border-bottom:1px solid var(--nx-line)}
    td{padding:0;border:0;white-space:normal;overflow-wrap:anywhere}
    td:nth-child(n+3){grid-column:1/-1}
    .controls{justify-content:flex-start}
  }
</style>
