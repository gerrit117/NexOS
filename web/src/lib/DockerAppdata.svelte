<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from './api';
  import DockerStorage from './DockerStorage.svelte';
  import DockerSharePicker from './DockerSharePicker.svelte';

  let { onlogout }: { onlogout: () => void } = $props();
  type Location = { id: string; path: string };
  type Share = { id: string; name: string; offline?: boolean };
  type Usage = { unknown: boolean; folders: { name: string; bytes: number; partial: boolean; users: string[] }[] };
  const endpoint = '/system/docker/appdata';
  let saved = $state<Location>();
  let shares = $state<Share[]>([]);
  let id = $state(''), path = $state(''), error = $state(''), message = $state('');
  let busy = $state(false), picking = $state(false), usage = $state<Usage>();
  const current = $derived(shares.find(s => s.id === id));
  const dirty = $derived(saved && (saved.id !== id || saved.path !== path));

  function size(bytes: number) {
    const unit = Math.min(4, Math.floor(Math.log(Math.max(1,bytes))/Math.log(1024)));
    return (bytes/1024**unit).toLocaleString('de-DE',{maximumFractionDigits:1}) + ' ' + ['B','KiB','MiB','GiB','TiB'][unit];
  }

  async function run(action: 'load'|'save'|'usage') {
    if (busy) return;
    busy = true;
    error = message = '';
    usage = undefined;
    try {
      if (action === 'usage') {
        usage = await api<Usage>('GET',endpoint+'?usage=1');
      } else if (action === 'load') {
        shares = await api<Share[]>('GET','/system/docker/shares');
        saved = await api<Location>('GET',endpoint);
        id = saved.id;
        path = saved.path;
      } else {
        saved = await api<Location>('POST',endpoint,{id,path});
        message = id ? 'Standard gespeichert.' : 'Standard entfernt.';
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onlogout();
      else error = e instanceof Error ? e.message : 'Appdata nicht verfügbar.';
    } finally { busy = false; }
  }
  onMount(() => { void run('load'); });
</script>

{#key saved?.id + '/' + saved?.path}
  <DockerStorage {onlogout} appdata={saved?.id ? 'configured' : saved ? 'none' : 'unknown'} />
{/key}

<section class="panel panelbody" aria-label="Appdata">
  <h2>Appdata</h2>
  {#if saved}
    <div class="controls">
      <label class="field">Speicherort für neue Container
        <select class="input" disabled={busy} bind:value={id} onchange={()=>{path='';usage=undefined;message=error=''}}>
          <option value="">Kein Standard</option>
          {#if id && !current}<option value={id} disabled>Nicht verfügbar · {id}</option>{/if}
          {#each shares as s}<option value={s.id} disabled={s.offline}>{s.name}{s.offline?' · Nicht verfügbar':''}</option>{/each}
        </select>
      </label>
      {#if id}<button class="btn" disabled={busy||!current||current.offline} onclick={()=>picking=true}>Durchsuchen</button>{/if}
      {#if dirty}<button class="btn btn-primary" disabled={busy} onclick={()=>run('save')}>Standard speichern</button>
      {:else if id}<button class="btn" disabled={busy} onclick={()=>run('usage')}>{busy?'Berechne …':'Speicher prüfen'}</button>{/if}
    </div>
    {#if id && current}<p class="mono">{current.name}/{path?path+'/':''}‹Containername›</p>{/if}
    {#if picking && current}
      <DockerSharePicker {id} title={current.name} initial={path} {onlogout} close={()=>picking=false}
        choose={(next,locked)=>{
          picking=false;message='';usage=undefined;
          error=locked?'Der Ordner ist schreibgeschützt.':'';
          if(!locked) path=next;
        }}/>
    {/if}
  {:else if !busy}<button class="btn" onclick={()=>run('load')}>Erneut laden</button>{/if}
  {#if message}<p role="status">{message}</p>{/if}
  {#if error}<p role="alert" class="alert alert-warn">{error}</p>{/if}
  {#if usage}
    <div class="row"><strong>Ordner</strong><strong>Dateigröße</strong><strong>Container</strong></div>
    {#each usage.folders as f}
      <div class="row">
        <span>{f.name}</span>
        <span>{f.partial?'Unvollständig':size(f.bytes)}</span>
        <span>{usage.unknown?'Unbekannt':f.users.join(', ')||'Ohne Zuordnung'}</span>
      </div>
    {:else}<p>Keine Unterordner</p>{/each}
  {/if}
</section>

<style>
  .controls { display:flex; flex-wrap:wrap; gap:.65rem; align-items:end }
  .field { min-width:0; flex:1 1 16rem }
  .row { display:grid; grid-template-columns:1fr 1fr 1.3fr; gap:.65rem; padding:.65rem 0; border-top:1px solid var(--border,#8591a633) }
  .row,.mono { overflow-wrap:anywhere }
  @media(max-width:520px){.row{font-size:.82rem; gap:.35rem}}
</style>
