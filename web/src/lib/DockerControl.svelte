<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api, ApiError } from './api';

  let { onlogout, changed }: { onlogout: () => void; changed: () => void } = $props();

  type Status = {
    active: boolean;
    socket: boolean;
    autostart: boolean;
    mixed: boolean;
    running: number | null;
    paused: number | null;
  };
  const notices = {
    start: 'Docker wurde gestartet.',
    stop: 'Docker und der zugehörige Socket wurden gestoppt.',
    restart: 'Docker wurde neu gestartet.',
    enable: 'Docker startet beim nächsten Systemstart automatisch.',
    disable: 'Der automatische Start ist ausgeschaltet.',
  };
  type Action = keyof typeof notices;
  let service = $state<Status>();
  let pending = $state<'stop' | 'restart' | null>(null);
  let busy = $state(false);
  let error = $state('');
  let message = $state('');
  let cancelButton = $state<HTMLButtonElement>();
  let trigger: HTMLButtonElement | undefined;

  function fail(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onlogout();
    else error = e instanceof ApiError ? e.message : 'Die Steuerung ist gerade nicht erreichbar.';
  }

  async function load() {
    if (busy) return;
    busy = true;
    error = message = '';
    try {
      service = await api<Status>('GET', '/system/docker');
    } catch (e) {
      service = undefined;
      fail(e);
    } finally {
      busy = false;
    }
  }

  async function ask(action: 'stop' | 'restart', button: HTMLButtonElement) {
    trigger = button;
    await load();
    if (!service) return;
    if (service.active && (service.running == null || service.paused == null)) {
      error = 'Die Containeranzahl ist unbekannt. Docker bleibt unverändert.';
      return;
    }
    if (!service.active && (!service.socket || action === 'restart')) {
      message = 'Docker ist bereits gestoppt.';
      changed();
      return;
    }
    pending = action;
    await tick();
    cancelButton?.focus();
  }

  async function cancel() {
    pending = null;
    await tick();
    trigger?.focus();
  }

  async function apply(action: Action) {
    if (!service || busy) return;
    const confirmation = pending === action
      ? { confirmed: true, running: service.running, paused: service.paused } : {};
    pending = null;
    message = error = '';
    busy = true;
    try {
      service = await api<Status>('POST', '/system/docker', { action, ...confirmation });
      message = notices[action];
    } catch (e) {
      service = undefined;
      fail(e);
    } finally {
      busy = false;
      changed();
    }
  }

  onMount(() => {
    void load();
    const refresh = () => { if (!pending && !busy) void load(); };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  });
</script>

<section class="panel" aria-label="Docker steuern" aria-busy={busy}>
  {#if service}
    {@const on = service.active || service.socket}
    <div class="row">
      <div class="row-main engine">
        <h2>Docker-Dienst</h2>
        <p class="muted">{service.active ? 'Läuft' : service.socket ? 'Startet bei Zugriff auf den Socket' : 'Gestoppt'}</p>
      </div>
      <button class="btn" type="button" disabled={busy || !!pending || !service.active}
        onclick={(e) => ask('restart', e.currentTarget)}>Neu starten</button>
      <button class="switch" type="button" role="switch" aria-label="Docker-Dienst" aria-checked={on}
        disabled={busy || !!pending} onclick={(e) => on ? ask('stop', e.currentTarget) : apply('start')}></button>
    </div>
    <div class="row">
      <div class="row-main">
        <h2>Automatisch starten</h2>
        <p class="muted">{service.mixed ? 'Dienst und Socket sind unterschiedlich eingestellt.' :
          service.autostart ? 'Beim Hochfahren startet Docker automatisch.' : 'Docker bleibt beim Hochfahren aus.'}</p>
      </div>
      {#if service.mixed}
        <button class="btn" type="button" disabled={busy || !!pending} onclick={() => apply('disable')}>Beide ausschalten</button>
      {/if}
      <button class="switch" type="button" role="switch" aria-label="Automatisch starten" aria-checked={service.autostart}
        disabled={busy || !!pending} onclick={() => apply(service?.autostart ? 'disable' : 'enable')}></button>
    </div>
    {#if pending}
      <div class="panelbody alert-warn confirmation" role="group" aria-labelledby="docker-question">
        <h2 id="docker-question">Docker {pending === 'stop' ? 'stoppen' : 'neu starten'}?</h2>
        <p role="alert">
          {#if service.active}
            Laufende Container: {service.running}. Pausierte Container: {service.paused}.
            {#if service.running || service.paused}
              Dienste können unterbrochen werden. Ungespeicherte Daten können verloren gehen.
              Manche Container müssen anschließend manuell gestartet werden.
            {/if}
          {:else}
            Der Socket wird abgeschaltet.
          {/if}
          {#if pending === 'stop'}Die Einstellung für den Autostart bleibt erhalten.{/if}
        </p>
        <div class="actions">
          <button bind:this={cancelButton} class="btn" type="button" onclick={cancel}>Abbrechen</button>
          <button class="btn btn-primary" type="button" onclick={() => pending && apply(pending)}>
            {pending === 'stop' ? 'Docker stoppen' : 'Docker neu starten'}
          </button>
        </div>
      </div>
    {/if}
  {/if}
  {#if busy}
    <p class="panelbody muted" role="status">Bitte warten …</p>
  {:else if error}
    <div class="row">
      <p class="row-main" role="alert">{error}</p>
      <button class="btn" type="button" onclick={load}>Status prüfen</button>
    </div>
  {:else if message}
    <p class="panelbody" role="status">{message}</p>
  {/if}
</section>

<style>
  .engine { flex-basis: 110px; }
  .confirmation { border-radius: 0 0 var(--nx-radius) var(--nx-radius); }
  .switch:disabled { opacity: 0.6; cursor: default; }
  @media (max-width: 380px) {
    .engine + button { order: 1; width: 100%; }
  }
</style>
