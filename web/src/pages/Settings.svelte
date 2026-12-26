<script lang="ts">
  import type { Me } from '../lib/api';
  import type { NavItem } from '../lib/plugins';
  import PluginHost from '../lib/PluginHost.svelte';
  import Router from './Router.svelte';

  let { me, onunauthorized, sections, section }: {
    me: Me;
    onunauthorized: () => void;
    sections: NavItem[];
    section: string;
  } = $props();

  const active = $derived(section || (me.isAdmin ? '' : sections[0]?.plugin));
  const item = $derived(sections.find((entry) => entry.plugin === active));
</script>

{#if sections.length || section}
  <nav aria-label="Einstellungsbereiche" class="sections">
    {#if me.isAdmin}
      <a class="nav" class:active={!active} href="#/settings" aria-current={!active ? 'page' : undefined}>Router</a>
    {/if}
    {#each sections as entry (entry.plugin)}
      <a class="nav" class:active={entry === item} href={'#/settings/' + entry.plugin}
        aria-current={entry === item ? 'page' : undefined}>{entry.label}</a>
    {/each}
  </nav>
{/if}

{#if item}
  {#key item.plugin}
    <PluginHost {item} {me} settings onlogout={onunauthorized} />
  {/key}
{:else if !active && me.isAdmin}
  <Router {me} {onunauthorized} />
{:else}
  <p role="status">Dieser Einstellungsbereich ist nicht verfügbar.</p>
{/if}

<style>
  .sections { display: flex; flex-wrap: wrap; gap: 6px; }
  .sections a { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
</style>
