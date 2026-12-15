<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, dateTime, fingerprint, type Me, type RouterProbe, type RouterStatus } from '../lib/api';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let configured = $state<boolean | null>(null);
  let current = $state<RouterStatus | null>(null);
  let error = $state('');
  let info = $state('');
  let busy = $state(false);

  let addr = $state('');
  let port = $state(49443);
  let username = $state('');
  let password = $state('');
  let probe = $state<RouterProbe | null>(null);
  let confirmed = $state(false);

  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onunauthorized();
    else error = (e as Error).message;
  }

  // Neue Adresse = neuer Fingerabdruck nötig.
  function resetProbe() {
    probe = null;
    confirmed = false;
  }

  async function load() {
    try {
      current = await api<RouterStatus>('GET', '/fritzbox/status');
      configured = true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        configured = false;
        current = null;
      } else if (e instanceof ApiError && e.status === 502) {
        configured = true;
        current = null;
        error = e.message;
      } else fail(e);
    }
  }

  async function doProbe() {
    busy = true;
    error = '';
    info = '';
    resetProbe();
    try {
      probe = await api<RouterProbe>('POST', '/fritzbox/probe', { addr: addr.trim(), port });
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function save() {
    if (!probe || !confirmed) return;
    busy = true;
    error = '';
    try {
      await api('PUT', '/fritzbox', { addr: addr.trim(), port, username: username.trim(), password, pin_sha256: probe.pin_sha256 });
      password = '';
      resetProbe();
      info = 'Router eingerichtet.';
      await load();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function remove() {
    if (!confirm('Router-Anbindung wirklich entfernen?\n\nZugangsdaten und Fingerabdruck werden gelöscht.')) return;
    busy = true;
    error = '';
    try {
      await api('DELETE', '/fritzbox');
      info = 'Router-Anbindung entfernt.';
      await load();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  onMount(load);
</script>

<div class="titlebar">
  <div>
    <h1>Router</h1>
    <p class="muted">Anbindung per TR-064. Nur IP-Adressen, das Zertifikat wird per Fingerabdruck festgelegt.</p>
  </div>
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
{#if info}<div class="alert" role="status">{info}</div>{/if}

{#if configured === null}
  <p class="muted">Lädt …</p>
{:else}
  {#if configured}
    <section class="panel">
      <div class="panelhead"><h2>Aktuelle Anbindung</h2></div>
      <div class="panelbody">
        {#if current}
          <dl class="kv">
            <dt>Gerät</dt><dd>{current.model}</dd>
            <dt>Internet</dt><dd>{current.connected ? 'verbunden' : 'getrennt'}</dd>
          </dl>
        {:else}
          <p class="muted">Eingerichtet, aber gerade nicht erreichbar.</p>
        {/if}
        <button class="btn" type="button" disabled={busy} onclick={remove}>Anbindung entfernen</button>
      </div>
    </section>
  {/if}

  <section class="panel">
    <div class="panelhead"><h2>{configured ? 'Neu einrichten' : 'Einrichten'}</h2></div>
    <div class="panelbody">
      <p class="tiny muted">1. Adresse eingeben und Fingerabdruck abrufen</p>
      <div class="field">
        <label for="rt-addr">IP-Adresse</label>
        <input id="rt-addr" class="input" bind:value={addr} oninput={resetProbe} placeholder="z. B. 192.168.178.1 oder fd00::1" autocomplete="off" />
      </div>
      <div class="field">
        <label for="rt-port">Port</label>
        <input id="rt-port" class="input" type="number" min="1" max="65535" bind:value={port} oninput={resetProbe} />
      </div>
      <button class="btn" type="button" disabled={busy || !addr.trim()} onclick={doProbe}>Fingerabdruck abrufen</button>

      {#if probe}
        <p class="tiny muted">2. Fingerabdruck prüfen</p>
        <dl class="kv">
          <dt>SHA-256</dt><dd class="mono tiny">{fingerprint(probe.pin_sha256)}</dd>
          {#if me.advanced}
            <dt>Zertifikat</dt><dd class="mono tiny">{probe.subject}</dd>
          {/if}
          <dt>Gültig bis</dt><dd>{dateTime(new Date(probe.not_after * 1000).toISOString())}</dd>
        </dl>
        <label class="check"><input type="checkbox" bind:checked={confirmed} /> Der Fingerabdruck stimmt mit dem meines Routers überein.</label>

        {#if confirmed}
          <p class="tiny muted">3. Zugangsdaten eintragen</p>
          <div class="field">
            <label for="rt-user">Benutzer</label>
            <input id="rt-user" class="input" bind:value={username} autocomplete="off" />
          </div>
          <div class="field">
            <label for="rt-pass">Passwort</label>
            <input id="rt-pass" class="input" type="password" bind:value={password} autocomplete="new-password" />
          </div>
          <button class="btn" type="button" disabled={busy || !username.trim() || !password} onclick={save}>Prüfen und speichern</button>
          <p class="tiny muted">Das Passwort wird verschlüsselt gespeichert und nie wieder angezeigt.</p>
        {/if}
      {/if}
    </div>
  </section>
{/if}
