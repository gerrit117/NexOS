<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, type Me } from './lib/api';
  import Shell from './lib/Shell.svelte';
  import Setup from './pages/Setup.svelte';
  import Login from './pages/Login.svelte';

  let phase = $state<'loading' | 'setup' | 'login' | 'app' | 'error'>('loading');
  let me = $state<Me | null>(null);
  let error = $state('');

  async function load() {
    phase = 'loading';
    try {
      const s = await api<{ needsSetup: boolean }>('GET', '/setup/status');
      if (s.needsSetup) {
        phase = 'setup';
        return;
      }
      me = await api<Me>('GET', '/me');
      phase = 'app';
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        me = null;
        phase = 'login';
      } else {
        error = (e as Error).message;
        phase = 'error';
      }
    }
  }

  function loggedOut() {
    me = null;
    phase = 'login';
  }

  onMount(load);
</script>

{#if phase === 'loading'}
  <div class="auth-wrap"><p class="muted">Lädt …</p></div>
{:else if phase === 'setup'}
  <Setup ondone={load} />
{:else if phase === 'login'}
  <Login ondone={load} />
{:else if phase === 'app' && me}
  <Shell bind:me onlogout={loggedOut} />
{:else}
  <div class="auth-wrap">
    <div class="auth-card">
      <div class="alert alert-error">Server nicht erreichbar: {error}</div>
      <button class="btn" onclick={load}>Erneut versuchen</button>
    </div>
  </div>
{/if}
