<script lang="ts">
  import {activity,jobLabel} from '../lib/activity.svelte';
  import { api, ApiError, can, dateTime, jobDone, jobPct, JOB_STATE, PERM, type Job, type Me } from '../lib/api';


  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  const list=$derived(activity.list);
  const live=$derived(activity.live);
  const loaded=$derived(activity.loaded);
  let error = $state('');


  let busy = $state<Record<number, boolean>>({});

  const canManage = $derived(can(me, PERM.jobsManage));

  async function control(j: Job, action: 'pause'|'resume'|'cancel') {
    if (action === 'cancel' && !confirm('Auftrag „'+jobLabel(j)+'“ abbrechen?')) return;
    busy[j.id] = true;
    error = '';
    try {
      await api('POST', `/jobs/${j.id}/${action}`);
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
              <td><span class="badge {s.badge}">{s.label}</span></td>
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
                  {#if !jobDone(j) && !['pausing','canceling'].includes(j.state) && (!j.resumable || (me.isAdmin && j.user_id===me.id))}
                    <div class="controls">
                      {#if j.resumable}
                        <button class="btn btn-small" type="button" disabled={busy[j.id]} onclick={() => control(j,j.state==='paused'?'resume':'pause')}>{j.state==='paused'?'Fortsetzen':'Pausieren'}</button>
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
<style>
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
