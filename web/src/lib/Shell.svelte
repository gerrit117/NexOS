<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, can, PERM, type Me } from './api';
  import { notifications } from './notifications.svelte';
  import Navigation from './Navigation.svelte';
  import Extensions from '../pages/Extensions.svelte';
  import PluginHost from './PluginHost.svelte';
  import { parseNavigation, parseSettings, pluginRouteId, setNavigation, type NavItem, type Route } from './plugins';
  import Files from '../pages/Files.svelte';
  import Databases from '../pages/Databases.svelte';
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

  let pluginItems = $state<NavItem[]>([]);
  let sections = $state<NavItem[]>([]);
  let navLoaded = $state(false);

  const groups = $derived([
    { label: 'Server', links: [
      ...(can(me, PERM.status) ? [{id:'overview',label:'Übersicht'}] : []),
      ...(can(me, PERM.storage) ? [{id:'storage',label:'Speicher'}] : []),
      ...(me.isAdmin ? [{id:'files',label:'Dateien'},{id:'backups',label:'Sicherung'}] : []),
    ] },
    { label: 'Anwendungen', links: [
      ...pluginItems.map(plugin => ({id:pluginRouteId(plugin),label:plugin.label,plugin})),
      ...(me.isAdmin ? [{id:'databases',label:'Datenbanken'}] : []),
      ...(can(me, PERM.plugins) ? [{id:'extensions',label:'Erweiterungen'}] : []),
    ] },
    { label: 'Aktivität', links: [
      ...(can(me, PERM.jobs) ? [{id:'jobs',label:'Aufträge'}] : []),
      ...(can(me, PERM.notifications) ? [{id:'notifications',label:'Meldungen'}] : []),
      ...(can(me, PERM.audit) ? [{id:'audit',label:'Protokoll'}] : []),
    ] },
    { label: 'Verwaltung', links: [
      ...(me.isAdmin ? [{id:'users',label:'Benutzer & Rechte'}] : []),
      ...(me.isAdmin || sections.length ? [{id:'settings',label:'Einstellungen'}] : []),
      {id:'profile',label:'Profil'},
    ] },
  ]);
  const routes: Route[] = $derived(groups.flatMap(group => group.links));

  let hash = $state(location.hash.replace(/^#\/?/, ''));
  const routeId = $derived(hash.startsWith('settings/') ? 'settings' : hash);
  const current = $derived(routes.find((r) => r.id === routeId) ?? routes[0]);
  const area = $derived(groups.find(group => group.links.some(link => link.id === current.id))?.label);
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

  let navigationError = $state(false);
  let lastNavigation = '';
  let navigationRequest: Promise<void> | undefined;
  let disposed = false;

  async function loadNavigation() {
    while (navigationRequest) await navigationRequest;
    if (disposed) return;
    navigationRequest = requestNavigation();
    await navigationRequest;
  }

  async function requestNavigation() {
    try {
      const data = await api<unknown>('GET', '/navigation');
      navigationError = false;
      const snapshot = JSON.stringify(data);
      if (disposed || snapshot === lastNavigation) return;
      lastNavigation = snapshot;
      pluginItems = parseNavigation(data);
      sections = parseSettings(data);
      setNavigation([...pluginItems, ...sections]);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onlogout();
      else navigationError = true;
    } finally {
      navigationRequest = undefined;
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
  <Navigation {groups} current={current.id}/>

  <div class="main">
    <header class="topbar">
      <div class="breadcrumb">
        <span class="crumb-root">{area} /</span>
        <strong>{current.id === 'extensions' ? location.hostname : current.label}</strong>
      </div>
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
      {#if navigationError}
        <div class="alert alert-warn" role="alert">Menü konnte nicht aktualisiert werden. <button class="btn" onclick={loadNavigation}>Erneut versuchen</button></div>
      {/if}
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
      {:else if current.id === 'databases'}
        <Databases onunauthorized={onlogout}/>
      {:else if current.id === 'extensions'}
        <Extensions {me} {pluginItems} {sections} {onlogout} refreshNavigation={loadNavigation}/>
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
