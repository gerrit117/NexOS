<script lang="ts">
  import { untrack } from 'svelte';
  import type { PluginInfo } from './plugins.svelte';
  import { mountPluginView, type PluginView } from './pluginMount';

  let { plugin, route }: { plugin: PluginInfo; route: string } = $props();

  let target = $state<HTMLElement | null>(null);
  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let message = $state('');
  let attempt = $state(0);
  let view = $state.raw<PluginView | null>(null);

  $effect(() => {
    const t = target;
    const p = plugin;
    void attempt;
    if (!t) return;
    let dead = false;
    let mounted: PluginView | null = null;
    phase = 'loading';
    message = '';
    untrack(() => mountPluginView(p, t, route)).then(
      (v) => {
        if (dead) return v.destroy();
        mounted = v;
        view = v;
        phase = 'ready';
      },
      (e: unknown) => {
        if (dead) return;
        message = (e as Error).message;
        phase = 'error';
      },
    );
    return () => {
      dead = true;
      mounted?.destroy();
      view = null;
    };
  });

  $effect(() => {
    view?.update(route);
  });
</script>

{#if phase === 'loading'}
  <p class="muted" role="status">Erweiterung „{plugin.title}“ wird geladen …</p>
{:else if phase === 'error'}
  <div class="alert alert-error" role="alert">{message}</div>
  <div class="actions">
    <button class="btn" type="button" onclick={() => attempt++}>Erneut versuchen</button>
    <a class="btn btn-quiet" href="#/erweiterungen">Zu den Erweiterungen</a>
  </div>
{/if}
<div class="plugin-host" bind:this={target}></div>
