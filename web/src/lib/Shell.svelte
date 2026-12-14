<script lang="ts">
  import { onMount } from 'svelte';
  import { api, can, PERM, type Me } from './api';
  import Dashboard from '../pages/Dashboard.svelte';
  import Audit from '../pages/Audit.svelte';
  import Jobs from '../pages/Jobs.svelte';
  import Users from '../pages/Users.svelte';
  import Profile from '../pages/Profile.svelte';
  import Settings from '../pages/Settings.svelte';

  let { me = $bindable(), onlogout }: { me: Me; onlogout: () => void } = $props();

  const routes = $derived(
    [
      { id: 'overview', label: 'Übersicht', show: can(me, PERM.status) },
      { id: 'jobs', label: 'Aufträge', show: can(me, PERM.jobs) },
      { id: 'audit', label: 'Protokoll', show: can(me, PERM.audit) },
      { id: 'users', label: 'Benutzer & Rechte', show: me.isAdmin },
      { id: 'settings', label: 'Einstellungen', show: me.isAdmin },
      { id: 'profile', label: 'Profil', show: true },
    ].filter((r) => r.show),
  );

  let hash = $state(location.hash.replace(/^#\/?/, ''));
  const current = $derived(routes.find((r) => r.id === hash) ?? routes[0]);

  onMount(() => {
    const onHash = () => (hash = location.hash.replace(/^#\/?/, ''));
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  });

  async function logout() {
    try {
      await api('POST', '/auth/logout');
    } finally {
      onlogout();
    }
  }
</script>

<div class="shell">
  <aside class="sidebar">
    <div class="brand"><span class="brandmark">N</span>NexOS</div>
    <nav class="navgroup" aria-label="Hauptnavigation">
      <div class="label">Bereiche</div>
      {#each routes as r (r.id)}
        <a class="nav" class:active={current.id === r.id} href={'#/' + r.id} aria-current={current.id === r.id ? 'page' : undefined}>
          {r.label}
        </a>
      {/each}
    </nav>
    <div class="server"><span class="dot"></span>Verbunden mit {location.hostname}</div>
  </aside>

  <div class="main">
    <header class="topbar">
      <div class="breadcrumb">NexOS / <strong>{current.label}</strong></div>
      <div class="actions">
        {#if me.advanced}<span class="badge">Erweitert</span>{/if}
        <span class="avatar" title={me.username}>{me.username.slice(0, 2)}</span>
        <button class="btn btn-quiet" onclick={logout}>Abmelden</button>
      </div>
    </header>

    <main class="content">
      {#if current.id === 'overview'}
        <Dashboard {me} onunauthorized={onlogout} />
      {:else if current.id === 'jobs'}
        <Jobs {me} onunauthorized={onlogout} />
      {:else if current.id === 'audit'}
        <Audit {me} onunauthorized={onlogout} />
      {:else if current.id === 'users'}
        <Users {me} onunauthorized={onlogout} />
      {:else if current.id === 'settings'}
        <Settings {me} onunauthorized={onlogout} />
      {:else}
        <Profile bind:me onunauthorized={onlogout} />
      {/if}
    </main>
  </div>
</div>
