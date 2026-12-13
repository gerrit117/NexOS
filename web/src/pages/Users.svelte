<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, dateTime, type Me, type Perm, type UserRow } from '../lib/api';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let users = $state<UserRow[]>([]);
  let perms = $state<Perm[]>([]);
  let error = $state('');
  let notice = $state('');

  let editId = $state<number | null>(null);
  let editAdmin = $state(false);
  let editPerms = $state<string[]>([]);

  let showNew = $state(false);
  let newName = $state('');
  let newPw = $state('');
  let newAdmin = $state(false);
  let newPerms = $state<string[]>([]);
  let busy = $state(false);

  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onunauthorized();
    else error = (e as Error).message;
  }

  async function load() {
    try {
      const [u, p] = await Promise.all([
        api<{ users: UserRow[] }>('GET', '/users'),
        api<{ permissions: Perm[] }>('GET', '/permissions'),
      ]);
      users = u.users;
      perms = p.permissions;
    } catch (e) {
      fail(e);
    }
  }

  function generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const buf = new Uint32Array(20);
    crypto.getRandomValues(buf);
    newPw = Array.from(buf, (v) => chars[v % chars.length]).join('');
  }

  function toggle(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  function startEdit(u: UserRow) {
    editId = u.id;
    editAdmin = u.isAdmin;
    editPerms = [...u.permissions];
    error = notice = '';
  }

  async function saveEdit(u: UserRow) {
    busy = true;
    error = notice = '';
    try {
      await api('PUT', `/users/${u.id}/access`, { isAdmin: editAdmin, permissions: editAdmin ? [] : editPerms });
      notice = `Rechte von ${u.username} gespeichert.`;
      editId = null;
      await load();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function create(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    error = notice = '';
    try {
      await api('POST', '/users', { username: newName, password: newPw, isAdmin: newAdmin, permissions: newAdmin ? [] : newPerms });
      notice = `Benutzer ${newName} angelegt. Gib ihm das Passwort auf sicherem Weg weiter.`;
      showNew = false;
      newName = newPw = '';
      newAdmin = false;
      newPerms = [];
      await load();
    } catch (err) {
      fail(err);
    } finally {
      busy = false;
    }
  }

  async function reset2FA(u: UserRow) {
    if (!confirm(`Zwei-Faktor-Anmeldung von ${u.username} wirklich zurücksetzen? Danach reicht für ${u.username} wieder das Passwort.`)) return;
    busy = true;
    error = notice = '';
    try {
      await api('POST', `/users/${u.id}/2fa/reset`);
      notice = `Zwei-Faktor-Anmeldung von ${u.username} zurückgesetzt. Bitte richte sie neu ein, sobald du dich angemeldet hast.`;
      await load();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  function permLabel(id: string) {
    return perms.find((p) => p.id === id)?.label ?? id;
  }

  onMount(load);
</script>

<div class="titlebar">
  <div>
    <h1>Benutzer & Rechte</h1>
    <p class="muted">Neue Benutzer dürfen zunächst nichts. Du schaltest Bereiche einzeln frei oder machst jemanden zum Admin.</p>
  </div>
  <button class="btn btn-primary" onclick={() => { showNew = !showNew; if (showNew && !newPw) generatePassword(); }}>
    {showNew ? 'Abbrechen' : 'Benutzer anlegen'}
  </button>
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
{#if notice}<div class="alert alert-ok" role="status">{notice}</div>{/if}

{#if showNew}
  <section class="panel">
    <div class="panelhead"><h2>Neuer Benutzer</h2></div>
    <form class="panelbody" onsubmit={create}>
      <div class="grid2">
        <div class="field">
          <label for="nn">Benutzername</label>
          <input id="nn" class="input" bind:value={newName} autocomplete="off" required />
        </div>
        <div class="field">
          <label for="np">Passwort</label>
          <div class="actions">
            <input id="np" class="input mono" bind:value={newPw} autocomplete="new-password" minlength="12" required />
            <button type="button" class="btn" onclick={generatePassword}>Neu erzeugen</button>
          </div>
        </div>
      </div>
      <label class="check">
        <input type="checkbox" bind:checked={newAdmin} />
        <span><strong>Admin</strong><br /><span class="muted tiny">Darf alles, auch Benutzer und Rechte verwalten.</span></span>
      </label>
      {#if !newAdmin}
        {#each perms as p (p.id)}
          <label class="check">
            <input type="checkbox" checked={newPerms.includes(p.id)} onchange={() => (newPerms = toggle(newPerms, p.id))} />
            <span>{p.label}<br /><span class="muted tiny">{p.description}</span></span>
          </label>
        {/each}
      {/if}
      <div><button class="btn btn-primary" disabled={busy}>Anlegen</button></div>
    </form>
  </section>
{/if}

<section class="panel">
  {#each users as u (u.id)}
    <div class="row">
      <span class="avatar">{u.username.slice(0, 2)}</span>
      <div class="row-main">
        <div><strong>{u.username}</strong> {#if u.id === me.id}<span class="muted tiny">(du)</span>{/if}</div>
        <div class="tiny muted">
          {#if u.isAdmin}Alle Rechte{:else if u.permissions.length === 0}Noch keine Rechte{:else}{u.permissions.map(permLabel).join(', ')}{/if}
          {#if me.advanced} · angelegt {dateTime(u.createdAt)}{/if}
        </div>
      </div>
      {#if u.twoFactor}<span class="badge good">2FA</span>{/if}
      {#if u.isAdmin}<span class="badge good">Admin</span>{/if}
      {#if u.twoFactor && u.id !== me.id}
        <button class="btn btn-quiet" disabled={busy} onclick={() => reset2FA(u)}>2FA zurücksetzen</button>
      {/if}
      {#if editId !== u.id}
        <button class="btn" onclick={() => startEdit(u)}>Rechte bearbeiten</button>
      {/if}
    </div>
    {#if editId === u.id}
      <div class="panelbody">
        <label class="check">
          <input type="checkbox" bind:checked={editAdmin} />
          <span><strong>Admin</strong><br /><span class="muted tiny">Darf alles, auch Benutzer und Rechte verwalten.</span></span>
        </label>
        {#if !editAdmin}
          {#each perms as p (p.id)}
            <label class="check">
              <input type="checkbox" checked={editPerms.includes(p.id)} onchange={() => (editPerms = toggle(editPerms, p.id))} />
              <span>{p.label}<br /><span class="muted tiny">{p.description}</span></span>
            </label>
          {/each}
        {/if}
        <div class="actions">
          <button class="btn btn-primary" disabled={busy} onclick={() => saveEdit(u)}>Speichern</button>
          <button class="btn btn-quiet" onclick={() => (editId = null)}>Abbrechen</button>
        </div>
      </div>
    {/if}
  {/each}
</section>
