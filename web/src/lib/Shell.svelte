<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, can, PERM, type Me } from './api';
  import { notifications } from './notifications.svelte';
  import PluginHost from './PluginHost.svelte';
  import { parseNavigation, parseSettings, pluginRouteId, setNavigation, type NavItem } from './plugins';
  import Files from '../pages/Files.svelte';
  import Storage from '../pages/Storage.svelte';
  import JobProgress from './JobProgress.svelte';
  import {activity} from './activity.svelte';
  import Dashboard from '../pages/Dashboard.svelte';
  import Audit from '../pages/Audit.svelte';
  import Jobs from '../pages/Jobs.svelte';
  import Notifications from '../pages/Notifications.svelte';
  import Users from '../pages/Users.svelte';
  import Backups from '../pages/Backups.svelte';
  import Profile from '../pages/Profile.svelte';
  import Settings from '../pages/Settings.svelte';

  let { me = $bindable(), onlogout }: { me: Me; onlogout: () => void } = $props();

  type Route = { id: string; label: string; show: boolean; plugin?: NavItem };

  // Einträge aktiver Plugins aus GET /api/v1/navigation. Ohne Plugins bleibt die Liste leer und das Menü wie bisher.
  let pluginItems = $state<NavItem[]>([]);
  let sections = $state<NavItem[]>([]);
  let navLoaded = $state(false);

  const routes = $derived(
    (
      [
        { id: 'overview', label: 'Übersicht', show: can(me, PERM.status) },
        { id: 'storage', label: 'Speicher', show: can(me, PERM.storage) },
        { id: 'files', label: 'Dateien', show: me.isAdmin },
        { id: 'jobs', label: 'Aufträge', show: can(me, PERM.jobs) },
        { id: 'notifications', label: 'Meldungen', show: can(me, PERM.notifications) },
        { id: 'audit', label: 'Protokoll', show: can(me, PERM.audit) },
        { id: 'users', label: 'Benutzer & Rechte', show: me.isAdmin },
        { id: 'backups', label: 'Sicherung', show: me.isAdmin },
        ...pluginItems.map((p) => ({ id: pluginRouteId(p), label: p.label, show: true, plugin: p })),
        { id: 'settings', label: 'Einstellungen', show: me.isAdmin || sections.length > 0 },
        { id: 'profile', label: 'Profil', show: true },
      ] as Route[]
    ).filter((r) => r.show),
  );

  let hash = $state(location.hash.replace(/^#\/?/, ''));
  const routeId = $derived(hash.startsWith('settings/') ? 'settings' : hash);
  const current = $derived(routes.find((r) => r.id === routeId) ?? routes[0]);
  // Solange die Navigation noch lädt, wird eine Plugin-Adresse nicht durch die Übersicht ersetzt.
  const pendingPlugin = $derived(!navLoaded && (hash.startsWith('plugin/') || routeId === 'settings'));

  // Meldungen laufen ohne Recht gar nicht erst an: keine Abfrage, keine Verbindung.
  $effect(()=>{if(can(me,PERM.jobs))return activity.start(onlogout)});
  const canNotify = $derived(can(me, PERM.notifications));
  $effect(() => {
    if (!canNotify) return;
    return notifications.start(onlogout);
  });

  const bellLabel = $derived.by(() => {
    const s = notifications.summary;
    if (!s) return 'Meldungen';
    if (s.active === 0) return 'Meldungen: keine aktiv';
    const crit = s.unacked_critical > 0 ? `, davon ${s.unacked_critical} kritisch und unbestätigt` : '';
    return `Meldungen: ${s.active} aktiv${crit}`;
  });

  let lastNavigation = '';
  let loading = false;
  let disposed = false;

  async function loadNavigation() {
    if (loading || disposed) return;
    loading = true;
    try {
      const data = await api<unknown>('GET', '/navigation');
      const snapshot = JSON.stringify(data);
      if (disposed || snapshot === lastNavigation) return;
      lastNavigation = snapshot;
      pluginItems = parseNavigation(data);
      sections = parseSettings(data);
      setNavigation([...pluginItems, ...sections]);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onlogout();
      // Sonst bleibt das Menü ohne Erweiterungen, wie bisher.
    } finally {
      loading = false;
      navLoaded = true;
    }
  }

  onMount(() => {
    loadNavigation();
    const onHash = () => (hash = location.hash.replace(/^#\/?/, ''));
    addEventListener('hashchange', onHash);
    // APT kann Plugins außerhalb der Oberfläche installieren oder entfernen.
    addEventListener('focus', loadNavigation);
    const timer = setInterval(() => {
      if (!document.hidden) void loadNavigation();
    }, 60000);
    return () => {
      disposed = true;
      clearInterval(timer);
      removeEventListener('focus', loadNavigation);
      removeEventListener('hashchange', onHash);
      setNavigation([]);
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
        {#if can(me,PERM.jobs)}<JobProgress compact {me}/>{/if}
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
      {#if pendingPlugin}
        <p class="muted" role="status">Lädt …</p>
      {:else if current.id === 'overview'}
        <Dashboard {me} onunauthorized={onlogout} />
      {:else if current.id === 'storage'}
        <Storage onunauthorized={onlogout} />
      {:else if current.id === 'files'}
        <Files onunauthorized={onlogout}/>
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
      {:else if current.id === 'settings'}
        <Settings {me} {sections} section={hash.startsWith('settings/') ? hash.slice('settings/'.length) : ''} onunauthorized={onlogout} />
      {:else if current.plugin}
        {#key current.id}
          <PluginHost item={current.plugin} {me} {onlogout} />
        {/key}
      {:else}
        <Profile bind:me onunauthorized={onlogout} />
      {/if}
    </main>
  </div>
</div>
