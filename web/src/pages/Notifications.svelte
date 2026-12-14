<script lang="ts">
  import { api, ApiError, can, dateTime, hasTime, notifIsActive, PERM, SEVERITY, type Me, type Notification } from '../lib/api';
  import { notifications } from '../lib/notifications.svelte';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let filter = $state<'active' | 'all'>('active');
  let acking = $state<Record<number, boolean>>({});
  let error = $state('');
  let info = $state('');

  const canRead = $derived(can(me, PERM.notifications));
  const canManage = $derived(can(me, PERM.notificationsManage));

  const urgent = (n: Notification) => n.severity === 'critical' && !hasTime(n.acked_at);
  const sevRank = (n: Notification) => SEVERITY[n.severity]?.rank ?? 0;
  const compare = (a: Notification, b: Notification) =>
    Number(urgent(b)) - Number(urgent(a)) ||
    Number(notifIsActive(b)) - Number(notifIsActive(a)) ||
    sevRank(b) - sevRank(a) ||
    Date.parse(b.last_seen) - Date.parse(a.last_seen) ||
    b.id - a.id;

  const all = $derived(Object.values(notifications.items).sort(compare));
  const activeList = $derived(all.filter(notifIsActive));
  const shown = $derived(filter === 'active' ? activeList : all);

  async function ack(n: Notification) {
    acking[n.id] = true;
    error = '';
    info = '';
    try {
      await api('POST', `/notifications/${n.id}/ack`);
      notifications.applyAck(n.id, me.username);
      info = 'Meldung bestätigt.';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return onunauthorized();
      if (e instanceof ApiError && e.status === 403) error = 'Dir fehlt das Recht, Meldungen zu bestätigen.';
      else if (e instanceof ApiError && e.status === 409) {
        info = 'Die Meldung ist bereits bestätigt.';
        await notifications.reload();
      } else if (e instanceof ApiError && e.status === 404) {
        error = 'Die Meldung existiert nicht mehr.';
        await notifications.reload();
      } else error = (e as Error).message;
    } finally {
      acking[n.id] = false;
    }
  }
</script>

<div class="titlebar">
  <div>
    <h1>Meldungen</h1>
    <p class="muted">Probleme und Hinweise des Servers, mit Ursache und Empfehlung.</p>
  </div>
  {#if !canRead}
    <span class="badge bad">Kein Zugriff</span>
  {:else if notifications.live === 'live'}<span class="badge good">Live</span>
  {:else if notifications.live === 'reconnecting'}<span class="badge warn">Verbindung wird wiederhergestellt …</span>
  {:else}<span class="badge bad">Keine Live-Daten</span>{/if}
</div>

{#if !canRead}
  <div class="alert alert-error" role="alert">Dir fehlt das Recht, Meldungen zu sehen.</div>
{:else}
  {#if notifications.error}<div class="alert alert-error" role="alert">{notifications.error}</div>{/if}
  {#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
  {#if info}<div class="alert alert-ok" role="status">{info}</div>{/if}

  <div class="filterbar" role="group" aria-label="Anzeige filtern">
    <button class="btn btn-small" class:btn-primary={filter === 'active'} type="button" aria-pressed={filter === 'active'} onclick={() => (filter = 'active')}>
      Aktiv ({activeList.length})
    </button>
    <button class="btn btn-small" class:btn-primary={filter === 'all'} type="button" aria-pressed={filter === 'all'} onclick={() => (filter = 'all')}>
      Alle ({all.length})
    </button>
  </div>

  {#if !notifications.loaded}
    <section class="panel"><div class="empty">Meldungen werden geladen …</div></section>
  {:else if shown.length === 0}
    <section class="panel">
      <div class="empty">{filter === 'active' ? 'Keine aktiven Meldungen.' : 'Noch keine Meldungen.'}</div>
    </section>
  {:else}
    <ul class="notes" aria-label="Meldungen">
      {#each shown as n (n.id)}
        {@const sev = SEVERITY[n.severity] ?? { label: n.severity, icon: '●', badge: '', rank: 0 }}
        {@const resolved = hasTime(n.resolved_at)}
        {@const acked = hasTime(n.acked_at)}
        <li class="note {n.severity}" class:resolved>
          <div class="note-head">
            <span class="badge {sev.badge}"><span aria-hidden="true">{sev.icon}</span> {sev.label}</span>
            {#if resolved}<span class="badge good"><span aria-hidden="true">✓</span> behoben</span>{/if}
            {#if acked}
              <span class="badge">bestätigt</span>
            {:else if n.severity === 'critical'}
              <span class="badge bad">unbestätigt</span>
            {/if}
            <strong>{n.title}</strong>
          </div>
          <div class="tiny muted">
            Ressource: {n.resource} · zuletzt {dateTime(n.last_seen)} · erstmals {dateTime(n.first_seen)} ·
            {n.count === 1 ? 'einmal festgestellt' : `${n.count}× festgestellt`}
          </div>
          <dl class="kv note-kv">
            <dt>Diagnose</dt><dd>{n.diagnosis}</dd>
            <dt>Empfehlung</dt><dd>{n.recommendation}</dd>
          </dl>
          {#if resolved}
            <div class="tiny muted">Behoben am {dateTime(n.resolved_at ?? '')}.</div>
          {/if}
          {#if acked}
            <div class="tiny muted">Bestätigt{n.acked_by ? ` von ${n.acked_by}` : ''} am {dateTime(n.acked_at ?? '')}.</div>
          {:else if canManage}
            <div>
              <button class="btn btn-small" type="button" disabled={acking[n.id]} onclick={() => ack(n)}>
                {acking[n.id] ? 'Wird bestätigt …' : 'Bestätigen'}
              </button>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
{/if}
