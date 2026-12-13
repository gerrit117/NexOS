<script lang="ts">
  import { api } from '../lib/api';

  let { ondone }: { ondone: () => void } = $props();

  let code = $state('');
  let username = $state('admin');
  let password = $state('');
  let password2 = $state('');
  let error = $state('');
  let busy = $state(false);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    if (password !== password2) {
      error = 'Die Passwörter stimmen nicht überein.';
      return;
    }
    busy = true;
    try {
      await api('POST', '/setup', { code, username, password });
      ondone();
    } catch (err) {
      error = (err as Error).message;
    } finally {
      busy = false;
    }
  }
</script>

<div class="auth-wrap">
  <div class="auth-card">
    <div class="brand"><span class="brandmark">N</span>NexOS</div>
    <div>
      <h1>Willkommen</h1>
      <p class="muted">Lege jetzt den ersten Admin an. Dieser Zugang hat alle Rechte.</p>
    </div>
    <div class="alert alert-ok tiny">
      Den Einrichtungscode findest du auf dem Server:<br />
      <span class="mono">sudo cat /var/lib/nexos/setup-code</span>
    </div>
    <form onsubmit={submit}>
      <div class="field">
        <label for="code">Einrichtungscode</label>
        <input id="code" class="input mono" bind:value={code} placeholder="XXXX-XXXX-XXXX" autocomplete="off" required />
      </div>
      <div class="field">
        <label for="user">Benutzername</label>
        <input id="user" class="input" bind:value={username} autocomplete="username" required />
      </div>
      <div class="field">
        <label for="pw">Passwort <span class="muted">(mindestens 12 Zeichen)</span></label>
        <input id="pw" class="input" type="password" bind:value={password} autocomplete="new-password" minlength="12" required />
      </div>
      <div class="field">
        <label for="pw2">Passwort wiederholen</label>
        <input id="pw2" class="input" type="password" bind:value={password2} autocomplete="new-password" required />
      </div>
      {#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}
      <button class="btn btn-primary" disabled={busy}>{busy ? 'Wird eingerichtet …' : 'Einrichten'}</button>
    </form>
  </div>
</div>
