<script lang="ts">
  import ImageArchives from '../lib/ImageArchives.svelte';
  let archives=$state(false);
  import DiskImage from '../lib/DiskImage.svelte';
  let imageDevice=$state('');
  import StorageRoles from '../lib/StorageRoles.svelte';
  import StartupPanel from '../lib/Startup.svelte';
  import Protection from '../lib/Protection.svelte';
  import NewPool,{type Options} from '../lib/NewPool.svelte';
  import Datasets from '../lib/Datasets.svelte';
  import PoolDetail,{type PoolStatus} from '../lib/PoolDetail.svelte';
  import SmartHistory from '../lib/SmartHistory.svelte';
  import LockStatus from '../lib/LockStatus.svelte';
  import ImportPreview from '../lib/ImportPreview.svelte';
  import { onMount } from 'svelte';
  import { api, ApiError } from '../lib/api';
  let { onunauthorized }: { onunauthorized:()=>void } = $props();

  const states:Record<string,string>={passed:'OK',warning:'Warnung',failed:'Kritisch',unknown:'Unbekannt',unsupported:'Nicht unterstützt',standby:'Standby',stale:'Veraltet'};
  const metrics=[
    ['hours','Betriebsstunden'],['cycles','Einschaltvorgänge'],['reallocated','Neu zugewiesene Sektoren'],
    ['pending','Schwebende Sektoren'],['offline','Nicht korrigierbare Sektoren'],['mediaErrors','Medienfehler'],
    ['used','Verschleiß'],['spare','Verfügbare Reserve'],['critical','NVMe-Warnbits']
  ] as const;
  type Smart={id?:string;state:string;at:string}&Partial<Record<typeof metrics[number][0],number>>;
  type Device = {
    smart?:Smart;
    name:string; kname:string; kind:string; type:string; size:number; system:boolean;
    wwn?:string;partuuid?:string;parttype?:string;pttype?:string;uuid?:string;boot?:boolean;identityConflict?:boolean;
    model:string; serial:string; tran:string; temperature:number|null; ro:boolean; rm:boolean;
    fstype:string; label:string; mountpoint:string; fsused:number|null; fsavail:number|null;
    fssize:number|null; pools?:string[]; children?:Device[];
  };
  type Pool = { name:string; state:string; members:string[];
    datasets:{source:string;target:string;used:number|null;avail:number|null}[] };
  let options=$state<Options>(),creating=$state(false),manageError=$state('');
  let roles=$state(false);
  let working=$state(false);
  type Inventory = {canCheck?:boolean;stats?:PoolStatus[];candidates:{disk:string;device:string;uuid:string;size:number;layer:string;open:boolean;pool:string;blocked:string}[];at:string; disks:Device[]; pools:Pool[]; warnings:string[]};
  let preview=$state(false);
  let data=$state<Inventory>(), busy=$state(false), error=$state(''), query=$state('');
  const disks=$derived(data?.disks??[]);
  const pools=$derived(data?.pools??[]);
  const needle=$derived(query.trim().toLowerCase());
  const shown=$derived(disks.filter(d=>!needle||[d.kind,d.tran,d.model,d.serial,...(d.pools??[]),
    ...layers(d).flatMap(n=>[n.name,n.kname,n.label,n.fstype,n.mountpoint,n.uuid,n.wwn,n.partuuid])].join(' ').toLowerCase().includes(needle)));
  function layers(d:Device):Device[]{return [d,...(d.children??[]).flatMap(layers)]}
  function size(v:number|null){
    if(v==null)return '–';
    const units=['B','KiB','MiB','GiB','TiB','PiB'];
    let i=0;
    while(v>=1024&&i<units.length-1){v/=1024;i++}
    return v.toLocaleString('de-DE',{maximumFractionDigits:1})+' '+units[i];
  }
  async function load(){
    if(busy)return;
    busy=true;error='';preview=false;creating=false;options=undefined;manageError='';
    try{
      data=await api<Inventory>('GET','/storage');
      if(data.canCheck){
        try{options=await api<Options>('GET','/storage/options')}
        catch(e){if(e instanceof ApiError&&e.status===401){onunauthorized();return}manageError='Speicherverwaltung nicht erreichbar.'}
      }
    }
    catch(e){
      if(e instanceof ApiError&&e.status===401){onunauthorized();return}
      if(e instanceof ApiError&&e.status===403)data=undefined;
      error=e instanceof ApiError?e.message:'Speicherbestand nicht erreichbar.';
    }finally{busy=false}
  }
  onMount(()=>{void load()});
</script>

<div class="titlebar">
  <div><h1>Speicher</h1><p class="muted">{#if data}Stand {new Date(data.at).toLocaleString('de-DE')}{/if}</p></div>
  <div class="actions">
  {#if data?.canCheck && !error}<button class="btn" disabled={busy||working} onclick={()=>archives=true}>Laufwerksarchive</button>{/if}
  {#if data?.canCheck && !error}<button class="btn" disabled={busy||working} onclick={()=>roles=true}>Speicherrollen</button>{/if}
  {#if options&&!error}<button class="btn" disabled={busy||working} onclick={()=>{creating=!creating;preview=false}}>{creating?'Anlage schließen':'Pool erstellen'}</button>{/if}
  {#if data&&!error}<button class="btn" disabled={busy||working} onclick={()=>{preview=!preview;creating=false}}>{preview?'Vorprüfung schließen':'Import vorbereiten'}</button>{/if}
  <button class="btn" disabled={busy||working} onclick={load}>{busy?'Lädt …':'Aktualisieren'}</button>
  </div>
</div>
{#if archives&&data?.canCheck}<ImageArchives {size} {onunauthorized} close={()=>archives=false}/>{/if}
{#if imageDevice&&data?.canCheck}<DiskImage device={imageDevice} {size} {onunauthorized} close={()=>imageDevice=''}/>{/if}
{#if roles && data?.canCheck}<StorageRoles {size} {onunauthorized} close={()=>roles=false}/>{/if}
{#if manageError}<p role="alert">{manageError}</p>{/if}
{#if creating&&options}<NewPool {options} {size} bind:working reload={load}/>{/if}
{#if options?.startup?.length}
  <StartupPanel unknown={options.unknown} rows={options.startup} bind:working reload={load} {onunauthorized}/>
{:else}
{#each options?.pools??[] as r}
  {#if !data?.stats?.some(s=>s.guid===r.guid)}<div class="panel panelbody">{r.name} · Registriert · Erneuter Import erforderlich</div>{/if}
{/each}
{/if}
{#if data&&preview}<ImportPreview bind:working {onunauthorized} canCheck={data.canCheck} candidates={data.candidates??[]} {size} close={()=>preview=false}/>{/if}
{#if error}<div class="panel panelbody" role="alert">{error} {data?'Letzter gelesener Stand wird angezeigt.':''}</div>{/if}
{#if data}
  {#each data.warnings as warning}<div role="alert" class="warning">{warning}</div>{/each}
  <section class="summary" aria-label="Speicherübersicht">
    <div><span>Laufwerke</span><strong>{disks.length}</strong></div>
    <div><span>Rohkapazität</span><strong>{size(disks.reduce((n,d)=>n+d.size,0))}</strong></div>
    <div><span>Systemlaufwerke</span><strong>{disks.filter(d=>d.system).length}</strong></div>
    <div><span>ZFS-Pools</span><strong>{pools.length}</strong></div>
  </section>
  <section class="stack" aria-label="Datenträger">
    <div class="heading">
      <h2>Datenträger</h2>
      <input type="search" class="input" placeholder="Modell, Kennung oder Pool" aria-label="Datenträger suchen" bind:value={query}/>
    </div>
    <div class="drives">
      {#each shown as d (d.kname)}
        {@const volumes=layers(d).filter(n=>n.mountpoint&&n.fssize!=null)}
        <article class="panel panelbody">
          <div class="heading">
            <div class="identity">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 14 5 5h14l3 9v5H2zM2 14h20M5 16.5h2m2 0h2"/></svg>
              <div><h3>{d.model||'/dev/'+d.kname}</h3>
                <span class="muted">{d.model?'/dev/'+d.kname+' · ':''}{d.kind}{d.tran&&d.tran.toLowerCase()!==d.kind.toLowerCase()?' · '+d.tran.toUpperCase():''}</span>
              </div>
            </div>
            <strong>{size(d.size)}</strong>
          </div>
          <div class="actions">
            {#if d.system}<span class="badge system">Systemlaufwerk</span>{/if}
            {#each d.pools??[] as name}<span class="badge">ZFS · {name}</span>{/each}
            {#if d.identityConflict}<span class="flag">Gerätekennung mehrfach vorhanden</span>{/if}
            {#if d.rm}<span class="badge">Wechselmedium</span>{/if}
            {#if d.ro}<span class="badge">Schreibgeschützt</span>{/if}
            {#each (data.candidates??[]).filter(c=>c.disk===d.kname&&c.layer==='LUKS') as c}
              <LockStatus device={c.device} open={c.open}/>
            {/each}
            {#if d.smart}
              <span class="badge" class:good={d.smart.state==='passed'} class:warn={d.smart.state==='warning'||d.smart.state==='stale'} class:bad={d.smart.state==='failed'}>SMART · {states[d.smart.state]??'Unbekannt'}</span>
            {/if}
            {#if d.temperature!=null}<span>{d.temperature} °C</span>{/if}
            <span class="muted">{layers(d).filter(n=>n.type==='part').length} {layers(d).filter(n=>n.type==='part').length===1?'Partition':'Partitionen'}</span>
          </div>
          {#each volumes as n}
            <div>
              <div class="heading"><b>{n.mountpoint} · {n.fstype}</b><span>{size(n.fsavail)} verfügbar</span></div>
              {#if n.fsused!=null&&n.fssize}<progress aria-label={'Belegung '+n.name} value={n.fsused} max={n.fssize}></progress>{/if}
              <small class="muted">{size(n.fsused)} belegt von {size(n.fssize)}</small>
            </div>
          {:else}
            {#if !d.pools?.length&&!d.smart}<span class="muted">Belegung unbekannt</span>{/if}
          {/each}
          {#if d.smart?.id}{#key d.smart.at}<SmartHistory id={d.smart.id} {onunauthorized}/>{/key}{/if}
          <details>
            <summary>Partitionen und Gerätedaten</summary>
            <dl>
              <dt>Seriennummer</dt><dd>{d.serial||'Nicht gemeldet'}</dd>
              {#if d.wwn}<dt>WWN</dt><dd>{d.wwn}</dd>{/if}
              {#if d.pttype}<dt>Partitionstabelle</dt><dd>{d.pttype.toUpperCase()}</dd>{/if}
              {#if !d.smart}<dt>SMART</dt><dd>Nicht verfügbar</dd>
              {:else}
                {#if d.smart.at&&!d.smart.at.startsWith('0001')}<dt>SMART-Abfrage</dt><dd>{new Date(d.smart.at).toLocaleString('de-DE')}</dd>{/if}
                {#each metrics as [k,title]}
                  {@const value=d.smart[k]}
                  {#if value!=null}
                    <dt>{title}</dt><dd class:flag={k==='used'?value>=100:!['hours','cycles','spare'].includes(k)&&value>0}>{value.toLocaleString('de-DE')}{k==='used'||k==='spare'?' %':''}</dd>
                  {/if}
                {/each}
              {/if}
            </dl>
            {#each layers(d).filter(n=>n!==d||n.fstype||n.mountpoint) as n}
              <div class="line">
                <div><b>{n.name}</b> · {n.fstype|| (n.type==='part'?'Signatur unbekannt':n.type)}{n.label?' · '+n.label:''}
                  {#if n.boot} · Bootmedium{/if}
                  {#if n.mountpoint}<div class="muted">{n.mountpoint}</div>{/if}
                  {#if n.partuuid}<div class="muted">PARTUUID <code>{n.partuuid}</code></div>{/if}
                  {#if n.uuid}<div class="muted">UUID <code>{n.uuid}</code></div>{/if}
                </div>
                <span>{size(n.size)}</span>
              </div>
            {:else}<p class="muted">Keine Signatur erkannt. Vorhandene Daten sind möglich.</p>{/each}
            {#if data.canCheck&&!error}<button class="btn" disabled={working||busy} onclick={()=>imageDevice=d.kname}>Laufwerksabbild prüfen</button>{/if}
          </details>
        </article>
      {:else}<p class="muted">{needle?'Keine passenden Laufwerke.':'Keine Laufwerke erkannt.'}</p>{/each}
    </div>
  </section>
  <section class="stack" aria-label="ZFS-Pools">
    <h2>ZFS-Pools</h2>
    {#each pools as p (p.name)}
      {@const stats=data.stats?.find(s=>s.name===p.name)}
      <article class="panel panelbody">
        <div class="heading">
          <div class="actions"><h3>{p.name}</h3><span class="badge" class:good={p.state==='ONLINE'} class:warn={p.state!=='ONLINE'}>{p.state||'Status unbekannt'}</span></div>
          {#if stats?.layout?.length}{@const count=stats.layout.reduce((sum,g)=>sum+g.devices.length,0)}<span class="muted">{count} {count===1?'Laufwerk':'Laufwerke'}</span>{:else}<span class="muted">{p.members.length?'ZFS-Signatur auf '+p.members.join(', '):'Keine Laufwerke zugeordnet'}</span>{/if}
        </div>
        {#if stats}
          <div>{stats.groups?.join(' · ')}{stats.readonly?' · Schreibgeschützt':''}</div>
          <progress aria-label="Poolbelegung" value={stats.alloc} max={stats.size||1}></progress>
          <div class="muted">{size(stats.alloc)} von {size(stats.size)} belegt · {size(stats.free)} frei</div>
          <PoolDetail {stats} {disks} {size}/>
          {#if !error&&options?.pools?.some(r=>r.guid===stats.guid&&r.name===p.name)&&!stats.readonly&&stats.health==='ONLINE'}
            <Protection name={p.name} guid={stats.guid} plan={stats.scrubPlan} scan={stats.scan} bind:working reload={load}/>
          {/if}
          {#if stats.errors&&stats.errors!=='0'}<div class="warning">ZFS-Fehler · {stats.errors}</div>{/if}
        {/if}
        {#if stats?.filesystems?.length}
          <Datasets links={options?.startup?.find(r=>r.guid===stats.guid)?.links} items={stats.filesystems} name={p.name} guid={stats.guid} manage={!error&&!!options?.pools?.some(r=>r.guid===stats.guid&&r.name===p.name)&&!stats.readonly&&stats.health==='ONLINE'} {size} bind:working reload={load}/>
        {:else}
        {#each p.datasets as ds}
          <div class="line dataset">
            <div><b>{ds.source}</b><div class="muted">{ds.target}</div></div>
            <span>{size(ds.used)} belegt</span><span>{size(ds.avail)} verfügbar</span>
          </div>
        {:else}<p class="muted">Keine eingehängten Datasets sichtbar.</p>{/each}
        {#if p.datasets.length>1}<small class="muted">Gemeinsamer Speicherplatz · Werte nicht addieren.</small>{/if}
        {/if}
      </article>
    {:else}<p class="muted">Keine ZFS-Pools erkannt.</p>{/each}
  </section>
{/if}

<style>
  progress{width:100%;height:8px;accent-color:var(--nx-accent)}
  .stack,.drives,.summary{display:grid;gap:14px;min-width:0;grid-template-columns:minmax(0,1fr)}
  .drives{grid-template-columns:repeat(auto-fit,minmax(min(100%,395px),1fr));align-items:start}
  .summary{grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:var(--nx-line);border:1px solid var(--nx-line);border-radius:var(--nx-radius);overflow:hidden}
  .summary div{display:grid;gap:6px;padding:var(--nx-pad);background:var(--nx-panel);align-content:space-between}
  .summary span{color:var(--nx-muted);font-size:.84rem}
  .summary strong{font-size:1.4rem;letter-spacing:-.03em}
  .heading,.identity,.line{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
  .identity{justify-content:flex-start;flex-wrap:nowrap;min-width:0}
  svg{width:42px;height:42px;flex:none;padding:9px;color:var(--nx-accent);background:var(--nx-soft);border-radius:10px}
  .input{width:min(100%,285px)}
  article,.warning,.summary{overflow-wrap:anywhere}
  article{font-size:.9rem}
  h3{font-size:1.05rem;margin:0 0 3px}
  .flag{color:var(--nx-amber);font-weight:650}
  .system{color:var(--nx-blue)}
  .warning{background:var(--nx-amberbg);color:var(--nx-amber);padding:14px;border-radius:10px}
  .badge{font-size:.8rem;white-space:normal}
  progress{accent-color:var(--nx-accent);width:100%;height:10px;margin:6px 0}
  details,.line{border-top:1px solid var(--nx-line);padding-top:12px}
  summary{cursor:pointer;color:var(--nx-accent);font-weight:550;padding:4px 0}
  dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px}
  dd{margin:0;text-align:right}
  dt{color:var(--nx-muted)}
  details .line{margin-top:10px}
  .dataset{display:grid;grid-template-columns:minmax(0,1fr) repeat(2,minmax(155px,22%))}
  .dataset span{text-align:right}
  @media(max-width:750px){
    .summary{grid-template-columns:1fr 1fr}
    .summary div{padding:12px}
    .dataset{grid-template-columns:1fr 1fr}
    .dataset div{grid-column:span 2}
    .dataset span{text-align:left}
  }
</style>
