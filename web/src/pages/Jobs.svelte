<script lang="ts">
  import {activity,jobLabel} from '../lib/activity.svelte';
  import { api, ApiError, can, dateTime, jobDone, jobPct, JOB_STATE, PERM, type Job, type Me } from '../lib/api';


  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  const list=$derived(activity.list);
  const live=$derived(activity.live);
  const loaded=$derived(activity.loaded);
  let error = $state('');
  let info = $state('');

  let canceling = $state<Record<number, boolean>>({});

  const canManage = $derived(can(me, PERM.jobsManage));

  async function cancel(j: Job) {
    if (!confirm(`Auftrag „${jobLabel(j)}“ wirklich abbrechen?`)) return;
    canceling[j.id] = true;
    info = '';
    try {
      await api('POST', `/jobs/${j.id}/cancel`);
      info = 'Abbruch angefordert.';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onunauthorized();
      if (e instanceof ApiError && e.status === 409) {
        info = 'Der Auftrag ist bereits beendet.';
        activity.jobs[j.id] = await api<Job>('GET', `/jobs/${j.id}`).catch(() => j);
      } else if (e instanceof ApiError && e.status === 403) {
        error = 'Dir fehlt das Recht, Aufträge abzubrechen.';
      } else {
        error = (e as Error).message;
      }
    } finally {
      canceling[j.id] = false;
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
{#if info}<div class="alert alert-ok" role="status">{info}</div>{/if}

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
                  {#if !jobDone(j)}
                    <button class="btn btn-small" type="button" disabled={canceling[j.id]} onclick={() => cancel(j)}>
                      {canceling[j.id] ? 'Wird abgebrochen …' : 'Abbrechen'}
                    </button>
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
{#if !me.advanced}<p class="tiny muted">Weitere technische Werte erscheinen, wenn du im Profil „Erweitert“ einschaltest.</p>{/if}
