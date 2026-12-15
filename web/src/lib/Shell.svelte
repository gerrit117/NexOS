<script lang="ts">
  import { onMount } from 'svelte';
  import { api, can, PERM, type Me } from './api';
  import { notifications } from './notifications.svelte';
  import { plugins, pluginNavRoutes, type PluginInfo } from './plugins.svelte';
  import { UNAUTHORIZED_EVENT } from './pluginApi';
  import PluginHost from './PluginHost.svelte';
  import Dashboard from '../pages/Dashboard.svelte';
  import Audit from '../pages/Audit.svelte';
  import Jobs from '../pages/Jobs.svelte';
  import Notifications from '../pages/Notifications.svelte';
  import Users from '../pages/Users.svelte';
  import Backups from '../pages/Backups.svelte';
  import Plugins from '../pages/Plugins.svelte';
  import Profile from '../pages/Profile.svelte';
  import Settings from '../pages/Settings.svelte';

  let { me = $bindable(), onlogout }: { me: Me; onlogout: () => void } = $props();

  type Route = { id: string; label: string; show: boolean; plugin?: PluginInfo };

  const canPlugins = $derived(can(me, PERM.plugins));

  const routes: Route[] = $derived(
    [
      { id: 'overview', label: 'Übersicht', show: can(me, PERM.status) },
      { id: 'jobs', label: 'Aufträge', show: can(me, PERM.jobs) },
      { id: 'notifications', label: 'Meldungen', show: can(me, PERM.notifications) },
      { id: 'audit', label: 'Protokoll', show: can(me, PERM.audit) },
      { id: 'users', label: 'Benutzer & Rechte', show: me.isAdmin },
      { id: 'backups', label: 'Sicherung', show: me.isAdmin },
      // Seiten aktiver Erweiterungen (Route /p/<name><pfad>)
      ...(canPlugins ? pluginNavRoutes(plugins.list).map((r) => ({ ...r, show: true })) : []),
      { id: 'erweiterungen', label: 'Erweiterungen', show: canPlugins },
      { id: 'settings', label: 'Einstellungen', show: me.isAdmin },
      { id: 'profile', label: 'Profil', show: true },
    ].filter((r) => r.show),
  );

  let hash = $state(location.hash.replace(/^#\/?/, ''));
  const current = $derived(
    routes.find((r) => r.id === hash) ??
      // Unterseiten eines Plugins: p/<name>/<pfad>/… gehört zum längsten passenden Eintrag.
      routes
        .filter((r) => r.plugin && hash.startsWith(r.id + '/'))
        .sort((a, b) => b.id.length - a.id.length)[0] ??
      routes[0],
  );
  const pluginRoute = $derived(
    current.plugin ? '/' + hash.slice(`p/${current.plugin.name}`.length).replace(/^\//, '') : '/',
  );

  // Meldungen laufen ohne Recht gar nicht erst an: keine Abfrage, keine Verbindung.
  const canNotify = $derived(can(me, PERM.notifications));
  $effect(() => {
    if (!canNotify) return;
    return notifications.start(onlogout);
  });

  // Die Liste der Erweiterungen wird einmal pro Sitzung geholt (die Seite „Erweiterungen“ lädt bei Bedarf neu).
  $effect(() => {
    if (!canPlugins) return;
    plugins.load(onlogout);
  });

  const bellLabel = $derived.by(() => {
    const s = notifications.summary;
    if (!s) return 'Meldungen';
    if (s.active === 0) return 'Meldungen: keine aktiv';
    const crit = s.unacked_critical > 0 ? `, davon ${s.unacked_critical} kritisch und unbestätigt` : '';
    return `Meldungen: ${s.active} aktiv${crit}`;
  });

  onMount(() => {
    const onHash = () => (hash = location.hash.replace(/^#\/?/, ''));
    addEventListener('hashchange', onHash);
    // Ein Plugin hat über window.nexos.pluginFetch eine 401-Antwort bekommen.
    addEventListener(UNAUTHORIZED_EVENT, onlogout);
    return () => {
      removeEventListener('hashchange', onHash);
      removeEventListener(UNAUTHORIZED_EVENT, onlogout);
    };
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
      <div class="breadcrumb"><span class="crumb-root">NexOS /</span> <strong>{current.label}</strong></div>
      <div class="actions">
        {#if canNotify}
          {@const s = notifications.summary}
          {@const crit = (s?.unacked_critical ?? 0) > 0}
          <a
            class="bell"
            class:crit
            href="#/notifications"
            aria-label={bellLabel}
            aria-current={current.id === 'notifications' ? 'page' : undefined}
            title={bellLabel}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 0 0-6-6z" />
              <path d="M10 19a2 2 0 0 0 4 0" />
            </svg>
            {#if s && s.active > 0}<span class="bell-count" aria-hidden="true">{s.active}{crit ? '!' : ''}</span>{/if}
          </a>
        {/if}
        {#if me.advanced}<span class="badge">Erweitert</span>{/if}
        <span class="avatar" title={me.username}>{me.username.slice(0, 2)}</span>
        <button class="btn btn-quiet" onclick={logout}>Abmelden</button>
      </div>
    </header>

    <main class="content">
      {#if current.plugin}
        {#key current.plugin.name + '|' + current.plugin.version + '|' + current.plugin.ui?.bundle}
          <PluginHost plugin={current.plugin} route={pluginRoute} />
        {/key}
      {:else if current.id === 'overview'}
        <Dashboard {me} onunauthorized={onlogout} />
      {:else if current.id === 'jobs'}
        <Jobs {me} onunauthorized={onlogout} />
      {:else if current.id === 'notifications'}
        <Notifications {me} onunauthorized={onlogout} />
      {:else if current.id === 'audit'}
        <Audit {me} onunauthorized={onlogout} />
      {:else if current.id === 'users'}
        <Users {me} onunauthorized={onlogout} />
      {:else if current.id === 'backups'}
        <Backups {me} onunauthorized={onlogout} />
      {:else if current.id === 'erweiterungen'}
        <Plugins {me} onunauthorized={onlogout} />
      {:else if current.id === 'settings'}
        <Settings {me} onunauthorized={onlogout} />
      {:else}
        <Profile bind:me onunauthorized={onlogout} />
      {/if}
    </main>
  </div>
</div>
