<script lang="ts">
  import { api, ApiError, type Me } from '../lib/api';

  let { me = $bindable(), onunauthorized }: { me: Me; onunauthorized: () => void } = $props();

  let error = $state('');
  let busy = $state(false);

  async function toggleAdvanced() {
    busy = true;
    error = '';
    try {
      me = await api<Me>('PATCH', '/me/settings', { advanced: !me.advanced });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onunauthorized();
      else error = (e as Error).message;
    } finally {
      busy = false;
    }
  }
</script>

<div class="titlebar">
  <div>
    <h1>Profil</h1>
    <p class="muted">Deine persönlichen Einstellungen.</p>
  </div>
</div>

{#if error}<div class="alert alert-error" role="alert">{error}</div>{/if}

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
