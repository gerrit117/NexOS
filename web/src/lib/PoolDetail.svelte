<script module lang="ts">
  import type {FS} from './Datasets.svelte';
  type Leaf={path:string;state:string;guid:string;read_errors:string;write_errors:string;checksum_errors:string};
  export type PoolStatus={scan?:import("./Protection.svelte").Scan;scrubPlan?:import("./Protection.svelte").Schedule;filesystems?:FS[];health:string;name:string;guid:string;size:number;alloc:number;free:number;readonly:boolean;groups:string[];errors:string;layout?:{label:string;state:string;devices:Leaf[]}[]};
  type Layer={kname:string;name:string;children?:Layer[]};
</script>
<script lang="ts">
  let {stats,disks,size}:{stats:PoolStatus;disks:(Layer&{temperature:number|null;model:string;size:number})[];size:(n:number)=>string}=$props();
  let open=$state(false);
  function matches(d:Layer,path:string):boolean{
    return '/dev/'+d.kname===path||'/dev/mapper/'+d.name===path||!!d.children?.some(c=>matches(c,path));
  }
</script>
<button class="btn" aria-expanded={open} onclick={()=>open=!open}>{open?'Details schließen':'Pooldetails'}</button>
{#if open}
  <section aria-label="Pooldetails">
    <div class="muted">Pool-ID {stats.guid}</div>
    <div class="grid">
      {#each stats.layout??[] as group}
        <div class="group">
          <header><b>{group.label}</b><span>{group.state}</span></header>
          {#each group.devices as leaf}
            {@const disk=disks.find(d=>matches(d,leaf.path))}
            <div class="member" class:issue={leaf.state!=='ONLINE'}>
              <header><strong>{leaf.path||leaf.guid}</strong><span>{leaf.state}</span></header>
              {#if disk}<small>{disk.model||disk.kname} · {size(disk.size)} · {disk.temperature==null?'–':disk.temperature+' °C'}</small>{/if}
              <small>Lesefehler {leaf.read_errors||'–'} · Schreibfehler {leaf.write_errors||'–'} · Prüfsumme {leaf.checksum_errors||'–'}</small>
            </div>
          {/each}
        </div>
      {:else}<p>Aufbau nicht verfügbar.</p>{/each}
    </div>
  </section>
{/if}
<style>
  section{margin:14px 0;overflow-wrap:anywhere}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;margin-top:8px}
  .group{background:var(--nx-soft);border-radius:12px;padding:14px}
  header{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
  .member{margin:12px 0 0 6px;border-left:3px solid var(--nx-accent);padding-left:12px}
  .issue{border-color:var(--nx-red)}
  small{display:block;color:var(--nx-muted);margin-top:5px}
  span{font-size:.77rem}
  button{margin:8px 0}
</style>
