<script lang="ts">
  import { api } from '../lib/api';

  let { ondone }: { ondone: () => void } = $props();

  let username = $state('');
  let password = $state('');
  let error = $state('');
  let busy = $state(false);

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    busy = true;
    try {
      await api('POST', '/auth/login', { username, password });
      password = '';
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
  </div>
</div>
