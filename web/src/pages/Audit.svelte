<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, dateTime, type AuditEntry, type Me } from '../lib/api';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let entries = $state<AuditEntry[]>([]);
  let error = $state('');
  let loaded = $state(false);

  const labels: Record<string, string> = {
    'auth.login': 'Anmeldung',
    'auth.logout': 'Abmeldung',
    'setup.complete': 'Ersteinrichtung',
    'authz.denied': 'Zugriff verweigert',
    'user.create': 'Benutzer angelegt',
    'user.access': 'Rechte geändert',
    'settings.advanced': 'Ansicht „Erweitert“ geändert',
  };

  function badge(result: string) {
    return result === 'ok' ? 'good' : result === 'gesperrt' ? 'warn' : 'bad';
  }

  async function load() {
    try {
      const res = await api<{ entries: AuditEntry[] }>('GET', '/audit?limit=200');
      entries = res.entries;
      error = '';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else error = (e as Error).message;
    } finally {
      loaded = true;
    }
  }

  onMount(load);
</script>

<div class="titlebar">
  <div>
    <h1>Protokoll</h1>
    <p class="muted">Wer hat sich wann angemeldet und was wurde geändert.</p>
  </div>
  <button class="btn" onclick={load}>Aktualisieren</button>
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}

<section class="panel">
  {#if loaded && entries.length === 0}
    <div class="empty">Noch keine Einträge.</div>
  {:else}
    <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Zeit</th>
          <th>Benutzer</th>
          <th>Ereignis</th>
          <th>Ergebnis</th>
          {#if me.advanced}<th>Ziel</th><th>Adresse</th><th>Details</th>{/if}
        </tr>
      </thead>
      <tbody>
        {#each entries as e (e.id)}
          <tr>
            <td class="muted">{dateTime(e.time)}</td>
            <td>{e.username || e.target || '–'}</td>
            <td>{labels[e.action] ?? e.action}</td>
            <td><span class="badge {badge(e.result)}">{e.result === 'ok' ? 'Erfolgreich' : e.result}</span></td>
            {#if me.advanced}
              <td class="mono">{e.target}</td>
              <td class="mono">{e.ip}</td>
              <td class="muted">{e.detail}</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
    </div>
  {/if}
</section>
