<script lang="ts">
  import { api, ApiError } from './api';

  let { onlogout, appdata }: { onlogout:()=>void; appdata:'configured'|'none'|'unknown' } = $props();
  import { activity } from './activity.svelte';
  type EnginePlan = {guid:string;pool:string;confirm:string;running:number;containers:number;free:number;sizes:{docker:number;containerd:number}};
  let plan=$state<EnginePlan>(), job=$state(0);
  type Row = {name:string; bytes:number|null; users?:string[]; unused?:boolean; shared?:number; state?:string};
  type Group = {bytes:number|null; reclaimable:number|null; items:Row[]};
  type Disk = {root:string; driver:string; images:Group; containers:Group; volumes:Group; cache:Group};
  type Usage = {unknown:boolean; folders:(Row & {partial:boolean})[]};
  type Target = {guid:string; active?:string; pools:{name:string;guid:string;auto:boolean}[]};

  let disk=$state<Disk>(), apps=$state<Group>(), target=$state<Target>();
  let loading=$state(false), saving=$state(false), pool=$state('');
  let error=$state(''), appError=$state(''), targetError=$state(''), message=$state('');
  let onlyUnused=$state(false);
  const groups=$derived([
    {title:'Images',data:disk?.images},
    {title:'Schreibschichten',data:disk?.containers},
    {title:'Volumes',data:disk?.volumes},
    {title:'Build-Cache',data:disk?.cache},
    {title:'Appdata',data:apps}
  ]);
  const largest=$derived(Math.max(1,...groups.map(g=>g.data?.bytes??0)));
  const endpoint='/system/docker/target';

  function size(bytes:number|null){
    if(bytes==null)return 'Unbekannt';
    const unit=Math.min(5,Math.floor(Math.log(Math.max(1,bytes))/Math.log(1024)));
    return (bytes/1024**unit).toLocaleString('de-DE',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB','PiB'][unit];
  }
  function reason(e:unknown){
    if(e instanceof ApiError&&e.status===401)onlogout();
    return e instanceof Error?e.message:'Abfrage fehlgeschlagen.';
  }
  async function migrate(){
    if(saving||loading||!pool||pool!==target?.guid)return;
    saving=true;
    targetError=message='';
    try{
      const url='/system/docker/engine';
      if(!plan){
        job=0;
        plan=await api<EnginePlan>('POST',url,{guid:pool});
      }else if(plan.guid===pool){
        const result=await api<{id:number}>('POST',url,{guid:pool,confirm:plan.confirm});
        job=result.id;
        plan=undefined;
        void activity.refresh();
      }
    }catch(e){targetError=reason(e);plan=undefined}
    finally{saving=false}
  }
  async function loadTarget(save=false){
    saving=true;
    plan=undefined;targetError=message='';
    try{
      target=await api<Target>(save?'POST':'GET',endpoint,save?{guid:pool}:undefined);
      pool=target.guid;
      if(save)message=pool?'Ziel vorgemerkt.':'Vormerkung entfernt.';
    }catch(e){targetError=reason(e)}finally{saving=false}
  }
  async function analyze(){
    if(loading||saving)return;
    loading=true;
    disk=apps=target=undefined;
    error=appError='';
    onlyUnused=false;
    try{
      await Promise.all([
        api<Disk>('GET','/plugins/docker/disk').then(d=>disk=d).catch(e=>error=reason(e)),
        loadTarget(),
        appdata==='configured' && api<Usage>('GET','/system/docker/appdata?usage=1').then(u=>{
          const items=u.folders.map(f=>({
            name:f.name,bytes:f.partial?null:f.bytes,users:f.users,
            unused:!u.unknown&&!f.users?.length,state:u.unknown?'Zuordnung unbekannt':''
          })).sort((a,b)=>(b.bytes??-1)-(a.bytes??-1));
          apps={bytes:items.some(r=>r.bytes===null)?null:items.reduce((sum,r)=>sum+(r.bytes??0),0),items,reclaimable:null};
        }).catch(e=>appError=reason(e))
      ]);
    }finally{loading=false}
  }
  function status(row:Row){
    if(row.unused)return 'Ohne Zuordnung';
    if(row.users?.length)return row.users.join(', ');
    const labels:Record<string,string>={running:'Läuft',exited:'Gestoppt',paused:'Pausiert',created:'Erstellt',restarting:'Neustart',dead:'Beendet'};
    return row.state?labels[row.state]??row.state:'–';
  }
</script>

<section class="panel panelbody" aria-label="Docker-Speicher">
  <header>
    <h2>Docker-Speicher</h2>
    <button class="btn" disabled={saving||loading} onclick={analyze}>{loading?'Analysiere …':disk?'Aktualisieren':'Speicher analysieren'}</button>
  </header>
  {#if error}<p class="alert alert-warn" role="alert">{error}</p>{/if}
  {#if disk || apps}
    {#if disk}<p class="mono">{disk.root} · {disk.driver}</p>{/if}
    <label class="filter"><input type="checkbox" bind:checked={onlyUnused}/> Nur ohne Zuordnung</label>
    {#each groups as group}
      {@const data=group.data}
      {#if data}
        {@const rows=data.items.filter(r=>!onlyUnused||r.unused)}
        {#if !onlyUnused || rows.length}
          <details>
            <summary>
              <span>{group.title} <small>({rows.length})</small></span>
              {#if !onlyUnused}
                <progress aria-label={group.title} value={data.bytes??0} max={largest}></progress>
                <strong>{size(data.bytes)}</strong>
              {/if}
            </summary>
            {#if data.reclaimable!=null && !onlyUnused}
              <p class="muted">Laut Docker potenziell freigebbar · {size(data.reclaimable)}</p>
            {/if}
            {#each rows as row}
              <div class="entry">
                <span>{row.name}</span>
                <span class="muted">{status(row)}</span>
                <span>{size(row.bytes)}{#if row.shared}<small>Davon geteilt · {size(row.shared)}</small>{/if}</span>
              </div>
            {:else}<p class="muted">Keine Einträge</p>{/each}
          </details>
        {/if}
      {/if}
    {/each}
    {#if onlyUnused&&!groups.some(g=>g.data?.items.some(r=>r.unused))}<p>Keine Einträge ohne Zuordnung gefunden.</p>{/if}
    {#if !onlyUnused}<p class="muted">Balken im Vergleich zur größten Kategorie. Appdata zeigt Dateigrößen im Standardordner.</p>{/if}
    {#if appdata==='unknown'}<p class="muted">Appdata nicht verfügbar.</p>{/if}
    {#if appdata==='none'}<p class="muted">Kein Appdata-Standard gewählt.</p>{/if}
  {/if}
  {#if appError}<p class="alert alert-warn" role="alert">Appdata · {appError}</p>{/if}
  {#if target?.active}
    <p>Docker und containerd · <strong>{target.active}</strong></p>
  {:else if target}
    <div class="destination">
      <label class="field">Zielpool für Docker
        <select class="input" disabled={saving||loading} bind:value={pool} onchange={()=>{plan=undefined;targetError=message=''}}>
          <option value="">Keine Vormerkung</option>
          {#if target.guid&&!target.pools.some(p=>p.guid===target?.guid)}
            <option value={target.guid} disabled>Vorgemerkter Pool nicht verfügbar</option>
          {/if}
          {#each target.pools as p}<option value={p.guid}>{p.name}</option>{/each}
        </select>
      </label>
      {#if pool!==target.guid}<button class="btn" disabled={saving||loading} onclick={()=>loadTarget(true)}>{pool?'Ziel vormerken':'Vormerkung entfernen'}</button>{/if}
      {#if !plan && pool && pool===target.guid && target.pools.some(p=>p.guid===pool)}
        <button class="btn" disabled={saving||loading} onclick={migrate}>{saving?'Prüfe …':'Umzug prüfen'}</button>
      {/if}
    </div>
    {#if plan}
      <section class="preview" aria-label="Docker-Speicher verschieben">
        <h3>{plan.pool} · {size(plan.free)} frei</h3>
        <div class="destination"><span>/var/lib/docker</span><strong>{size(plan.sizes.docker)}</strong></div>
        <div class="destination"><span>/var/lib/containerd</span><strong>{size(plan.sizes.containerd)}</strong></div>
        <p>Docker und containerd werden für den Umzug angehalten. Laufende Container werden neu gestartet ({plan.running} von {plan.containers}).</p>
        {#if !target.pools.find(p=>p.guid===plan?.guid)?.auto}
          <p class="alert alert-warn">Nach einem Neustart zuerst den Pool einbinden, dann Docker starten.</p>
        {/if}
        <p>Auf {plan.pool} entstehen zwei Datasets. Die bisherigen Daten belegen weiterhin Platz auf dem Systemlaufwerk.</p>
        <div class="destination">
          <button class="btn" disabled={saving} onclick={()=>plan=undefined}>Abbrechen</button>
          <button class="btn btn-primary" disabled={saving} onclick={migrate}>Speicher verschieben</button>
        </div>
      </section>
    {/if}
    {#if job}<p role="status"><a href="#/jobs">Docker-Speicher · Auftrag #{job}</a></p>{/if}
    {#if !target.pools.length}<p class="muted">Kein eingebundener NexOS-Pool verfügbar.</p>{/if}
  {/if}
  {#if targetError}<p class="alert alert-warn" role="alert">Zielpool · {targetError}</p>{/if}
  {#if message}<p role="status">{message}</p>{/if}
</section>

<style>
  .preview{border-top:1px solid #8291a638;margin-top:1rem;overflow-wrap:anywhere}
  header,.destination{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.65rem}
  header h2{margin:0}
  .filter{display:flex;align-items:center;gap:.5rem;margin:.75rem 0}
  .mono,.entry{overflow-wrap:anywhere}
  details{border-top:1px solid #8291a638}
  summary{display:grid;grid-template-columns: minmax(11rem,1fr) 2fr 7rem;align-items:center;gap:.75rem;padding:.85rem 0;cursor:pointer}
  summary span::before{content:'›';display:inline-block;margin-right:.65rem;font-weight:bold}
  details[open] summary span::before{transform:rotate(90deg)}
  progress{width:100%;height:.65rem;accent-color:#147d79}
  .entry{display:grid;grid-template-columns:2fr 1.5fr 1fr;gap:.6rem;font-size:.9rem;padding:.6rem 0}
  strong,.entry span:last-child{text-align:right;font-variant-numeric:tabular-nums}
  small{font-weight:400}
  .entry small{display:block}
  .destination{margin-top:1rem;align-items:end}
  .field{min-width:0;flex:1 1 14rem}
  @media(max-width:600px){
    summary{grid-template-columns:1fr auto;gap:.35rem;font-size:.9rem}
    progress{grid-row:2;grid-column:1/-1}
    .entry{grid-template-columns:1fr auto}
    .entry span:nth-child(2){grid-row:2;grid-column:1/-1}
  }
</style>
