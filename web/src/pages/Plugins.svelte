<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api, ApiError, can, PERM, type Me } from '../lib/api';
  import { plugins, PLUGIN_STATE, type PluginInfo } from '../lib/plugins.svelte';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  type Pending = { plugin: PluginInfo; action: 'enable' | 'disable' };

  const canManage = $derived(can(me, PERM.pluginsManage));
  let error = $state('');
  let info = $state('');
  let rescanning = $state(false);
  let pending = $state<Pending | null>(null);
  let working = $state(false);
  let dialogError = $state('');
  let dialogEl = $state<HTMLDialogElement | null>(null);
  let opener: HTMLElement | null = null;
  const busy = $derived(rescanning || working);

  const list = $derived(plugins.list);
  const count = (n: number) => (n === 1 ? '1 Recht' : `${n} Rechte`);

  async function ask(plugin: PluginInfo, action: 'enable' | 'disable', from: HTMLElement | null) {
    error = info = dialogError = '';
    opener = from;
    pending = { plugin, action };
    await tick();
    dialogEl?.showModal();
  }

  function onDialogClose() {
    pending = null;
    dialogError = '';
    const el = opener;
    opener = null;
    tick().then(() => {
      if (el?.isConnected) el.focus();
    });
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    const c = pending;
    if (!c || working) return;
    working = true;
    dialogError = '';
    try {
      await api('POST', `/plugins/${encodeURIComponent(c.plugin.name)}/${c.action}`);
      dialogEl?.close();
      await plugins.load(onunauthorized);
      info = c.action === 'enable' ? `Erweiterung „${c.plugin.title}“ aktiviert.` : `Erweiterung „${c.plugin.title}“ deaktiviert.`;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onunauthorized();
      else dialogError = (err as Error).message;
    } finally {
      working = false;
    }
  }

  async function rescan() {
    if (busy) return;
    error = info = '';
    rescanning = true;
    try {
      await api('POST', '/plugins/rescan');
      await plugins.load(onunauthorized);
      if (!plugins.error) info = 'Erweiterungen neu eingelesen.';
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onunauthorized();
      else error = (err as Error).message;
    } finally {
      rescanning = false;
    }
  }

  onMount(() => {
    plugins.load(onunauthorized);
  });
</script>

{#snippet stateBadge(p: PluginInfo)}
  {@const s = PLUGIN_STATE[p.state] ?? { label: p.state, icon: '?', badge: '' }}
  <span class="badge {s.badge}"><span aria-hidden="true">{s.icon}</span> {s.label}</span>
{/snippet}

{#snippet identity(p: PluginInfo)}
  <strong>{p.title}</strong>
  <div class="tiny muted mono">{p.name}</div>
  {#if !p.verified}
    <div><span class="badge warn"><span aria-hidden="true">▲</span> nicht verifiziert</span></div>
  {/if}
{/snippet}

{#snippet note(p: PluginInfo)}
  {#if p.message}
    <div class="alert {p.state === 'fehler' ? 'alert-error' : p.state === 'inkompatibel' ? 'alert-warn' : ''}">{p.message}</div>
  {/if}
{/snippet}

{#snippet perms(p: PluginInfo)}
  {#if p.permissions.length === 0}
    <span class="tiny muted">Keine Rechte verlangt</span>
  {:else}
    <details class="pl-perms">
      <summary>{count(p.permissions.length)}</summary>
      <ul>
        {#each p.permissions as r}
          <li>{r.title} <code class="mono tiny muted">{r.id}</code></li>
        {/each}
      </ul>
    </details>
  {/if}
{/snippet}

{#snippet actions(p: PluginInfo)}
  {#if canManage}
    {#if p.state === 'aktiv'}
      <button class="btn btn-small" type="button" disabled={busy} aria-label="Deaktivieren: {p.title}" onclick={(e) => ask(p, 'disable', e.currentTarget)}>Deaktivieren</button>
    {:else if p.state === 'deaktiviert' || p.state === 'fehler'}
      <button class="btn btn-small" type="button" disabled={busy} aria-label="Aktivieren: {p.title}" onclick={(e) => ask(p, 'enable', e.currentTarget)}>Aktivieren</button>
    {:else}
      <span class="tiny muted">Nicht aktivierbar</span>
    {/if}
  {/if}
{/snippet}

<div class="titlebar">
  <div>
    <h1>Erweiterungen</h1>
    <p class="muted">
      Erweiterungen bringen eigene Seiten und Rechte mit. Verifizierte Erweiterungen prüft NexOS, alle anderen hast du selbst installiert; sie liegen in deiner Verantwortung.
    </p>
  </div>
  {#if canManage}
    <button class="btn" type="button" disabled={busy} onclick={rescan}>{rescanning ? 'Wird eingelesen …' : 'Neu einlesen'}</button>
  {/if}
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
{#if list && plugins.error}<div class="alert alert-error" role="alert">{plugins.error}</div>{/if}
{#if info}<div class="alert alert-ok" role="status">{info}</div>{/if}

<section class="panel" aria-label="Erweiterungen">
  {#if list === null}
    {#if plugins.error}
      <div class="empty">
        <p>Die Erweiterungen konnten nicht geladen werden.</p>
        <p class="tiny">{plugins.error}</p>
        <button class="btn" type="button" disabled={plugins.loading} onclick={() => plugins.load(onunauthorized)}>Erneut versuchen</button>
      </div>
    {:else}
      <div class="empty">Erweiterungen werden geladen …</div>
    {/if}
  {:else if list.length === 0}
    <div class="empty">
      Keine Erweiterung gefunden. Erweiterungen kommen als Pakete (nexos-plugin-…) und erscheinen hier, sobald sie installiert sind{#if canManage} und du „Neu einlesen“ wählst{/if}.
    </div>
  {:else}
    <div class="table-wrap pl-table">
      <table aria-label="Erweiterungen">
        <thead>
          <tr>
            <th scope="col">Erweiterung</th>
            <th scope="col">Version</th>
            <th scope="col">Zustand</th>
            <th scope="col">Rechte</th>
            {#if canManage}<th scope="col">Aktionen</th>{/if}
          </tr>
        </thead>
        <tbody>
          {#each list as p (p.name)}
            <tr>
              <td>
                {@render identity(p)}
                {@render note(p)}
              </td>
              <td>{p.version}<div class="tiny muted">Schnittstelle {p.apiVersion}</div></td>
              <td>{@render stateBadge(p)}</td>
              <td>{@render perms(p)}</td>
              {#if canManage}<td><div class="actions row-actions">{@render actions(p)}</div></td>{/if}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <ul class="pl-cards" aria-label="Erweiterungen">
      {#each list as p (p.name)}
        <li class="pl-card">
          <div class="pl-head">
            <div class="pl-title">{@render identity(p)}</div>
            {@render stateBadge(p)}
          </div>
          <div class="tiny muted">Version {p.version} · Schnittstelle {p.apiVersion}</div>
          {@render note(p)}
          {@render perms(p)}
          {#if canManage}<div class="actions row-actions">{@render actions(p)}</div>{/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<dialog
  class="dlg"
  bind:this={dialogEl}
  aria-labelledby="pl-dlg-title"
  onclose={onDialogClose}
  oncancel={(e) => {
    if (working) e.preventDefault();
  }}
>
  {#if pending}
    {@const p = pending.plugin}
    <form class="dlg-body" onsubmit={submit}>
      <h2 id="pl-dlg-title">
        {pending.action === 'enable' ? `Erweiterung „${p.title}“ aktivieren?` : `Erweiterung „${p.title}“ deaktivieren?`}
      </h2>
      {#if pending.action === 'enable'}
        {#if p.permissions.length > 0}
          <div>
            <p class="tiny muted">Die Erweiterung verlangt diese Rechte:</p>
            <ul class="pl-dlg-perms">
              {#each p.permissions as r}
                <li>{r.title} <code class="mono tiny muted">{r.id}</code></li>
              {/each}
            </ul>
          </div>
        {:else}
          <p class="tiny muted">Die Erweiterung verlangt keine eigenen Rechte.</p>
        {/if}
        {#if !p.verified}
          <div class="alert alert-warn">
            <span aria-hidden="true">▲</span>
            <strong>Dieses Plugin wurde nicht von NexOS geprüft.</strong> Es erhält die oben genannten Rechte.
          </div>
        {/if}
      {:else}
        <p>Die Seiten der Erweiterung verschwinden aus der Navigation.</p>
      {/if}
      {#if dialogError}<div class="alert alert-error" role="alert">{dialogError}</div>{/if}
      <div class="actions">
        <button class="btn btn-primary" disabled={working}>
          {#if working}Wird ausgeführt …{:else}{pending.action === 'enable' ? 'Aktivieren' : 'Deaktivieren'}{/if}
        </button>
        <button class="btn btn-quiet" type="button" disabled={working} onclick={() => dialogEl?.close()}>Abbrechen</button>
      </div>
    </form>
  {/if}
</dialog>
