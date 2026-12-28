<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from './api';
  import DockerAppPlans from './DockerAppPlans.svelte';
  import DockerAppRestore from './DockerAppRestore.svelte';
  import DockerAppBackup from './DockerAppBackup.svelte';
  import DockerAppMove from './DockerAppMove.svelte';
  import DockerStorage from './DockerStorage.svelte';
  import DockerSharePicker from './DockerSharePicker.svelte';

  let { onlogout }: { onlogout: () => void } = $props();
  type Location = { id: string; path: string };
  type Share = { id: string; name: string; offline?: boolean };
  type Usage = { unknown: boolean; folders: { name: string; bytes: number; partial: boolean; users: string[] }[] };
  const endpoint = '/system/docker/appdata';
  type Pending = {moves:{name:string;target:string;running:boolean;container:string;destination:Location;source:Location}[]|null;setDefault:boolean};
  let selected=$state<string[]>([]), moving=$state<string[]>([]), pending=$state<Pending>();
  let plans=$state<'new'|'list'>();
  let restoring=$state(false),restoreJob=$state(0);
  let backing=$state(false),backupJob=$state(0);
  let resume=$state(false), job=$state(0);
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
    selected = [];
    pending = undefined;
    try {
      if (action === 'usage') {
        const latest=await api<Location>('GET',endpoint);
        if(latest.id!==saved?.id||latest.path!==saved.path){
          saved=latest;id=latest.id;path=latest.path;
          if(!id)return;
        }
        usage = await api<Usage>('GET',endpoint+'?usage=1');
        pending = await api<Pending>('GET',endpoint+'/batch');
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
      <button class="btn" disabled={busy} onclick={()=>plans='list'}>Zeitpläne</button>
      <button class="btn" disabled={busy} onclick={()=>restoring=true}>Wiederherstellen</button>
    </div>
    {#if plans}
      <DockerAppPlans create={plans==='new'} names={selected} source={saved} {onlogout} close={()=>plans=undefined}/>
    {/if}
    {#if restoring}
      <DockerAppRestore {shares} {onlogout} close={()=>restoring=false}
        submitted={n=>{restoreJob=n;restoring=false;usage=undefined;selected=[]}}/>
    {/if}
    {#if restoreJob}<p role="status"><a href="#/jobs">Appdata-Wiederherstellung · Auftrag #{restoreJob}</a></p>{/if}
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
    {#if pending?.moves?.length}
      <p>Offen · {pending.moves.map(m=>m.name).join(', ')}</p>
      <button class="btn" onclick={()=>{resume=true;moving=pending?.moves?.map(m=>m.name)??[]}}>Fortsetzung prüfen</button>
      <p class="muted">Ein neuer Umzug ersetzt die offene Liste.</p>
    {/if}
    {#if selected.length}
      <div class="controls">
      <button class="btn btn-primary" disabled={selected.length>32} onclick={()=>backing=true}>Sichern</button>
      <button class="btn" disabled={selected.length>32} onclick={()=>plans='new'}>Zeitplan erstellen</button>
      <button class="btn" disabled={selected.length>32} onclick={()=>{resume=false;moving=selected}}>{selected.length} ausgewählt · Verschieben</button>
      </div>
      {#if selected.length>32}<p>Maximal 32 Ordner pro Auftrag.</p>{/if}
    {/if}
    <div class="row"><strong>Ordner</strong><strong>Dateigröße</strong><strong>Container</strong></div>
    {#each usage.folders as f}
      <div class="row">
        <span>{#if !usage.unknown && f.users.length===1 && f.users[0]===f.name}<label><input type="checkbox" bind:group={selected} value={f.name}/> {f.name}</label>{:else}{f.name}{/if}</span>
        <span>{f.partial?'Unvollständig':size(f.bytes)}</span>
        <span>{usage.unknown?'Unbekannt':f.users.join(', ')||'Ohne Zuordnung'}</span>
        {#if !usage.unknown && f.users.length===1 && f.users[0]===f.name}
          <button type="button" class="btn btn-small move" aria-label={'Appdata von '+f.name+' verschieben'} onclick={()=>{resume=false;moving=[f.name]}}>Verschieben</button>
        {/if}
      </div>
    {:else}<p>Keine Unterordner</p>{/each}
  {/if}
  {#if backing && saved}
    <DockerAppBackup names={selected} source={saved} {onlogout} close={()=>backing=false}
      submitted={n=>{backupJob=n;backing=false;selected=[]}}/>
  {/if}
  {#if backupJob}<p role="status"><a href="#/jobs">Appdata-Sicherung · Auftrag #{backupJob}</a></p>{/if}
  {#if moving.length && saved}
    <DockerAppMove names={moving} source={saved} {shares} {onlogout}
      pending={resume?pending:undefined}
      close={()=>moving=[]} submitted={n=>{job=n;moving=[];usage=undefined}}/>
  {/if}
  {#if job}<p role="status"><a href="#/jobs">Appdata-Umzug · Auftrag #{job}</a></p>{/if}
</section>

<style>
  .move{grid-column:3;justify-self:start;max-width:100%;overflow-wrap:anywhere;white-space:normal}
  @media(max-width:520px){.move{grid-column:1/-1}}
  .controls { display:flex; flex-wrap:wrap; gap:.65rem; align-items:end }
  .field { min-width:0; flex:1 1 16rem }
  .row { display:grid; grid-template-columns:1fr 1fr 1.3fr; gap:.65rem; padding:.65rem 0; border-top:1px solid var(--border,#8591a633) }
  .row,.mono { overflow-wrap:anywhere }
  @media(max-width:520px){.row{font-size:.82rem; gap:.35rem}}
</style>
