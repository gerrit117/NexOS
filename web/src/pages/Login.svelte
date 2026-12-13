<script lang="ts">
  import { api, type LoginResult } from '../lib/api';

  let { ondone }: { ondone: () => void } = $props();

  let username = $state('');
  let password = $state('');
  let challenge = $state('');
  let code = $state('');
  let useRecovery = $state(false);
  let error = $state('');
  let busy = $state(false);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    busy = true;
    try {
      const res = await api<LoginResult>('POST', '/auth/login', { username, password });
      password = '';
      if (res?.twoFactorRequired && res.challenge) {
        challenge = res.challenge;
        code = '';
        return;
      }
      ondone();
    } catch (err) {
      error = (err as Error).message;
    } finally {
      busy = false;
    }
  }

  async function submitCode(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    busy = true;
    try {
      await api('POST', '/auth/login/2fa', { challenge, code });
      challenge = code = '';
      ondone();
    } catch (err) {
      error = (err as Error).message;
      // Abgelaufen oder zu viele Fehlversuche: zurück zum Passwort
      if (/abgelaufen/i.test(error)) challenge = '';
    } finally {
      busy = false;
    }
  }

  function restart() {
    challenge = code = error = '';
    useRecovery = false;
  }
</script>

<div class="auth-wrap">
  <div class="auth-card">
    <div class="brand"><span class="brandmark">N</span>NexOS</div>
    {#if !challenge}
      <div>
        <h1>Anmelden</h1>
        <p class="muted">Melde dich mit deinem NexOS-Konto an.</p>
      </div>
      <form onsubmit={submit}>
        <div class="field">
          <label for="user">Benutzername</label>
          <input id="user" class="input" bind:value={username} autocomplete="username" required />
        </div>
        <div class="field">
          <label for="pw">Passwort</label>
          <input id="pw" class="input" type="password" bind:value={password} autocomplete="current-password" required />
        </div>
        {#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
        <button class="btn btn-primary" disabled={busy}>{busy ? 'Anmelden …' : 'Anmelden'}</button>
      </form>
    {:else}
      <div>
        <h1>Bestätigungscode</h1>
        <p class="muted">
          {useRecovery
            ? 'Gib einen deiner Wiederherstellungscodes ein. Jeder Code funktioniert nur einmal.'
            : 'Gib den 6-stelligen Code aus deiner Authenticator-App ein.'}
        </p>
      </div>
      <form onsubmit={submitCode}>
        <div class="field">
          <label for="code">{useRecovery ? 'Wiederherstellungscode' : 'Code'}</label>
          {#if useRecovery}
            <input id="code" class="input mono" bind:value={code} autocomplete="off" placeholder="XXXX-XXXX" required />
          {:else}
            <input id="code" class="input mono" bind:value={code} inputmode="numeric" autocomplete="one-time-code" pattern={'[0-9 ]{6,7}'} maxlength="7" placeholder="123456" required />
          {/if}
        </div>
        {#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
        <button class="btn btn-primary" disabled={busy}>{busy ? 'Prüfe …' : 'Bestätigen'}</button>
        <div class="actions">
          <button type="button" class="btn btn-quiet" onclick={() => { useRecovery = !useRecovery; code = ''; error = ''; }}>
            {useRecovery ? 'Code aus der App verwenden' : 'Handy nicht zur Hand?'}
          </button>
          <button type="button" class="btn btn-quiet" onclick={restart}>Zurück</button>
        </div>
      </form>
    {/if}
  </div>
</div>
