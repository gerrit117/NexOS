<script lang="ts">
  import type { Route } from './plugins';

  let { groups, current }: { groups: {label:string; links:Route[]}[]; current:string } = $props();
  let open = $state(false);
  let toggle: HTMLButtonElement;
  const paths: Record<string,string> = {
    overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    storage: 'M3 4h18v6H3z M3 14h18v6H3z M6 7h1 M6 17h1',
    files: 'M3 6V4h7l2 3h9v13H3z M3 10h18',
    backups: 'M4 10a8 8 0 1 1 1 7 M4 5v5h5 M12 8v5l3 2',
    jobs: 'M3 6l2 2 4-5 M12 6h9 M3 16l2 2 4-5 M12 16h9',
    notifications: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3z M10 20q2 2 4 0',
    audit: 'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4',
    users: 'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 20a6 6 0 0 1 12 0 M16 5q6 3 0 6 M17 14q5 1 5 6',
    extensions: 'M3 3h7v7H3z M3 14h7v7H3z M14 14h7v7h-7z M14 6h7 M17.5 2.5v7',
    settings: 'M3 7h4m4 0h10 M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    profile: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',
    plugin: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  };
</script>

<svelte:window onkeydown={e=>{if(open && e.key==='Escape'){open=false;toggle.focus()}}} onhashchange={()=>open=false}/>
<aside class="sidebar">
  <nav aria-label="Hauptnavigation">
    <div class="identity">
      <div class="brand"><span class="brandmark">N</span>NexOS</div>
      <button class="btn btn-quiet" bind:this={toggle} aria-expanded={open} aria-controls="sections" onclick={()=>open=!open}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open?'M5 5l14 14M19 5L5 19':'M3 6h18M3 12h18M3 18h18'}/></svg>
        {open?'Schließen':'Menü'}
      </button>
    </div>
    <div id="sections" class:open>
      {#each groups as group}
        {#if group.links.length}
          <div class="navgroup">
            <div class="label">{group.label}</div>
            {#each group.links as link (link.id)}
              <a class="nav" class:active={current===link.id} href={'#/'+link.id} aria-current={current===link.id?'page':undefined} onclick={()=>open=false}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[link.plugin?'plugin':link.id]}/></svg>
                {link.label}
                {#if link.plugin?.state}<span class="muted" title={link.plugin.state} aria-label={link.plugin.state}>○</span>{/if}
              </a>
            {/each}
          </div>
        {/if}
      {/each}
    </div>
  </nav>
  <div class="server">{location.hostname}</div>
</aside>

<style>
  .identity{display:flex;align-items:center;justify-content:space-between}
  button{display:none}
  svg{width:17px;height:17px;flex:none;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .navgroup{margin-top:20px;gap:1px}
  .nav{overflow-wrap:anywhere;line-height:1.35;color:var(--nx-ink);font-size:13px}
  .nav svg{color:var(--nx-muted)}
  .nav:hover{background:var(--nx-bg)}
  .nav.active{background:var(--nx-soft);color:var(--nx-accent);font-weight:650}
  .active svg{color:inherit}
  .nav span{margin-left:auto}
  .server{overflow-wrap:anywhere}
  @media(min-width:681px){.sidebar{position:sticky;top:0;height:100dvh;overflow-y:auto}}
  @media(max-width:680px){
    button{display:inline-flex;min-height:44px}
    .sidebar{padding:4px 12px;border-right:none;border-bottom:1px solid var(--nx-line)}
    #sections:not(.open),.server{display:none}
    #sections{padding-bottom:10px}
    .navgroup{margin-top:10px}
    .nav{min-height:44px;font-size:14px}
  }
</style>
