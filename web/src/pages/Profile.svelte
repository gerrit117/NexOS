<script lang="ts">
  import { api, ApiError, type Me, type TwoFASetup } from '../lib/api';

  let { me = $bindable(), onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let error = $state('');
  let notice = $state('');
  let busy = $state(false);

  // 2FA
  let setup = $state<TwoFASetup | null>(null);
  let confirmCode = $state('');
  let recoveryCodes = $state<string[]>([]);
  let showDisable = $state(false);
  let disablePw = $state('');
  let disableCode = $state('');

  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onunauthorized();
    else error = (e as Error).message;
  }

  async function reloadMe() {
    me = await api<Me>('GET', '/me');
  }

  async function toggleAdvanced() {
    busy = true;
    error = '';
    try {
      me = await api<Me>('PATCH', '/me/settings', { advanced: !me.advanced });
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function startSetup() {
    busy = true;
    error = notice = '';
    try {
      setup = await api<TwoFASetup>('POST', '/me/2fa/setup');
      confirmCode = '';
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function enable(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    error = '';
    try {
      const res = await api<{ recoveryCodes: string[] }>('POST', '/me/2fa/enable', { code: confirmCode });
      recoveryCodes = res.recoveryCodes;
      setup = null;
      confirmCode = '';
      await reloadMe();
    } catch (err) {
      fail(err);
    } finally {
      busy = false;
    }
  }

  async function disable(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    error = notice = '';
    try {
      await api('POST', '/me/2fa/disable', { password: disablePw, code: disableCode });
      showDisable = false;
      disablePw = disableCode = '';
      recoveryCodes = [];
      notice = 'Zwei-Faktor-Anmeldung ist ausgeschaltet.';
      await reloadMe();
    } catch (err) {
      fail(err);
    } finally {
      busy = false;
    }
  }

  function downloadCodes() {
    const text = `NexOS – Wiederherstellungscodes für ${me.username}\nJeder Code funktioniert nur einmal.\n\n${recoveryCodes.join('\n')}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexos-wiederherstellungscodes-${me.username}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<div class="titlebar">
  <div>
    <h1>Profil</h1>
    <p class="muted">Deine persönlichen Einstellungen.</p>
  </div>
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
{#if notice}<div class="alert alert-ok" role="status">{notice}</div>{/if}
{#if me.isAdmin && !me.twoFactor && !setup}
  <div class="alert alert-error" role="status">
    Dein Admin-Zugang ist noch nicht mit einer Zwei-Faktor-Anmeldung geschützt. Bitte richte sie unten ein.
  </div>
{/if}

<section class="panel">
  <div class="row">
    <span class="avatar">{me.username.slice(0, 2)}</span>
    <div class="row-main">
      <strong>{me.username}</strong>
      <div class="tiny muted">{me.isAdmin ? 'Admin – alle Rechte' : 'Benutzer'}</div>
    </div>
  </div>
  <div class="row">
    <div class="row-main">
      <strong id="adv-label">Erweitert</strong>
      <div class="tiny muted">
        Zeigt zusätzliche technische Details und Einstellungen. Ändert nur die Ansicht, nicht deine Rechte.
      </div>
    </div>
    <button
      class="switch"
      role="switch"
      aria-checked={me.advanced}
      aria-labelledby="adv-label"
      disabled={busy}
      onclick={toggleAdvanced}
    ></button>
  </div>
</section>

<section class="panel">
  <div class="panelhead"><h2>Zwei-Faktor-Anmeldung</h2></div>

  {#if recoveryCodes.length}
    <div class="panelbody">
      <div class="alert alert-ok" role="status">Zwei-Faktor-Anmeldung ist eingeschaltet.</div>
      <p><strong>Deine Wiederherstellungscodes</strong></p>
      <p class="tiny muted">
        Bewahre sie sicher auf, zum Beispiel ausgedruckt oder im Passwort-Manager. Mit einem Code kommst du
        hinein, wenn dein Handy weg ist. Jeder Code funktioniert nur einmal. Sie werden nur jetzt angezeigt.
      </p>
      <ul class="mono">
        {#each recoveryCodes as c}<li>{c}</li>{/each}
      </ul>
      <div class="actions">
        <button class="btn" onclick={downloadCodes}>Als Datei speichern</button>
        <button class="btn btn-primary" onclick={() => (recoveryCodes = [])}>Ich habe sie gesichert</button>
      </div>
    </div>
  {:else if me.twoFactor}
    <div class="row">
      <div class="row-main">
        <strong>Eingeschaltet</strong>
        <div class="tiny muted">Noch {me.recoveryCodesLeft} von 10 Wiederherstellungscodes übrig.</div>
      </div>
      <span class="badge good">Aktiv</span>
      {#if !showDisable}
        <button class="btn" onclick={() => { showDisable = true; error = ''; }}>Ausschalten</button>
      {/if}
    </div>
    {#if showDisable}
      <form class="panelbody" onsubmit={disable}>
        <p class="tiny muted">Zum Ausschalten brauchst du dein Passwort und einen aktuellen Code (oder einen Wiederherstellungscode).</p>
        <div class="grid2">
          <div class="field">
            <label for="dpw">Passwort</label>
            <input id="dpw" class="input" type="password" bind:value={disablePw} autocomplete="current-password" required />
          </div>
          <div class="field">
            <label for="dcode">Code</label>
            <input id="dcode" class="input mono" bind:value={disableCode} autocomplete="one-time-code" required />
          </div>
        </div>
        <div class="actions">
          <button class="btn btn-primary" disabled={busy}>Ausschalten</button>
          <button type="button" class="btn btn-quiet" onclick={() => (showDisable = false)}>Abbrechen</button>
        </div>
      </form>
    {/if}
  {:else if setup}
    <form class="panelbody" onsubmit={enable}>
      <p class="tiny muted">
        1. Scanne den QR-Code mit deiner Authenticator-App (z. B. Google Authenticator, Microsoft Authenticator, 1Password, Aegis).
      </p>
      <img src={setup.qr} alt="QR-Code für die Authenticator-App" width="200" height="200" />
      <p class="tiny muted">Kein Scannen möglich? Diesen Schlüssel von Hand eingeben:</p>
      <p class="mono">{setup.secret.match(/.{1,4}/g)?.join(' ')}</p>
      <div class="field">
        <label for="ccode">2. Code aus der App zur Bestätigung</label>
        <input id="ccode" class="input mono" bind:value={confirmCode} inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123456" required />
      </div>
      <div class="actions">
        <button class="btn btn-primary" disabled={busy}>Einschalten</button>
        <button type="button" class="btn btn-quiet" onclick={() => (setup = null)}>Abbrechen</button>
      </div>
    </form>
  {:else}
    <div class="row">
      <div class="row-main">
        <strong>Ausgeschaltet</strong>
        <div class="tiny muted">Schützt dein Konto zusätzlich mit einem Code vom Handy, auch wenn jemand dein Passwort kennt.</div>
      </div>
      <button class="btn btn-primary" disabled={busy} onclick={startSetup}>Einrichten</button>
    </div>
  {/if}
</section>
