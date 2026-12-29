<script lang="ts">
  import type {UnraidPool} from "./unraid";
  import ImportDraft from "./ImportDraft.svelte";
  import UnraidPreview from './UnraidPreview.svelte';
  import LockStatus from "./LockStatus.svelte";
  import PoolCheck from "./PoolCheck.svelte";
  type Candidate={identity?:string;disk:string;device:string;uuid:string;size:number;layer:string;open:boolean;pool:string;blocked:string};
  let { candidates,size,close,canCheck=false,onunauthorized,working=$bindable(false) }:{canCheck?:boolean;onunauthorized:()=>void;working?:boolean;candidates:Candidate[];size:(n:number)=>string;close:()=>void}=$props();
  let expected=$state<UnraidPool>(),changed=$state(false);
  function resume(origin:string,devices:string[],pool?:UnraidPool){
    source=origin;
    chosen=devices;
    expected=pool;
    step=2;
  }
  function select(pool:UnraidPool,disks:string[]){
    const entries=disks.map(d=>candidates.filter(c=>c.disk===d&&!c.blocked&&!c.open&&c.uuid));
    if(entries.some(group=>group.length!==1)){changed=true;return}
    expected=pool;
    chosen=entries.map(group=>group[0].device);
    changed=false;
    step=2;
  }
  let identifiers=$state(false);
  let step=$state(1),source=$state('Unraid'),chosen=$state<string[]>([]);
  const selected=$derived(candidates.filter(c=>chosen.includes(c.device)&&!c.blocked));
  const locked=$derived(selected.filter(c=>c.layer==='LUKS'&&!c.open));
</script>
<section class="panel panelbody" aria-label="Importvorprüfung">
  <div class="actions"><span class="badge">Schritt {step} von 3</span><h2>Import vorbereiten</h2></div>

  {#if expected}<p><b>{expected.name}</b> · {expected.profile} · {expected.groups} × {expected.width}</p>{/if}
  {#if step===1}
    <fieldset>
      <legend>Herkunft</legend>
      {#each ['Unraid','Anderes ZFS-System'] as origin}
        <label><input type="radio" name="origin" value={origin} bind:group={source}/>{origin}</label>
      {/each}
    </fieldset>
    {#if source==="Unraid"&&canCheck}<UnraidPreview {onunauthorized} {select}/>{#if changed}<p role="alert">Gerätebestand geändert. Bitte aktualisieren.</p>{/if}{/if}
  {:else if step===2}
    <div class="heading">
      <h3>{source} · Geräte auswählen</h3>
      {#if candidates.some(c=>c.layer==='LUKS'&&c.uuid)}
        <button class="btn btn-quiet" aria-pressed={identifiers} onclick={()=>identifiers=!identifiers}>{identifiers?'UUIDs ausblenden':'UUIDs anzeigen'}</button>
      {/if}
    </div>
    <div>
    {#each expected?selected:candidates as c}
      <div class="disk">
        <label>
          <input type="checkbox" disabled={working||!!expected||!!c.blocked} value={c.device} bind:group={chosen}/>
          <span><b>/dev/{c.device}</b> · {size(c.size)}{#if c.pool} · {c.pool}{/if}
            {#if identifiers&&c.layer==='LUKS'&&c.uuid}<small><code>{c.uuid}</code></small>{/if}
            {#if c.blocked}<small class="reason">{c.blocked}</small>{/if}
          </span>
        </label>
        {#if c.layer==='LUKS'}<LockStatus open={c.open} device={c.device}/>{:else}<span class="badge">ZFS</span>{/if}
      </div>
    {:else}
      <p role="status">Keine LUKS- oder ZFS-Signaturen erkannt.</p>
    {/each}
    </div>
  {:else}
    <h3>{source}</h3>
    <p>{selected.length} ausgewählt · {locked.length} noch zu entsperren</p>
    {#each selected as c}
      <div class="disk"><b>/dev/{c.device}{c.pool?' · '+c.pool:''}</b>
        {#if c.layer==='LUKS'}<LockStatus open={c.open} device={c.device}/>{:else}<span class="badge">ZFS</span>{/if}
      </div>
    {/each}
    {#if !canCheck}
      <p>Poolzugehörigkeit ungeprüft. Für den Prüfimport sind Administratorrechte und HTTPS erforderlich.</p>
    {:else if selected.some(c=>c.open||!c.uuid||!c.identity)}
      <p>Nur geschlossene Geräte mit eindeutiger Kennung auswählen.</p>
    {:else}
      <PoolCheck {expected} identities={Object.fromEntries(selected.map(c=>[c.device,c.identity!]))} devices={selected.map(({device,uuid})=>({device,uuid}))} locked={locked.length} {onunauthorized} bind:working/>
    {/if}
  {/if}
  {#if canCheck&&step<3}
    <ImportDraft {step} {selected} {candidates} {source} {expected} {resume} {close} {onunauthorized} bind:working/>
  {/if}
  <div class="actions">
    {#if step>1}<button class="btn" disabled={working} onclick={()=>{step--;if(step===1){expected=undefined;chosen=[];changed=false}}}>Zurück</button>{/if}
    {#if step<3}<button class="btn btn-primary" disabled={working||step===2&&!selected.length} onclick={()=>step++}>{step===1?'Geräte anzeigen':'Auswahl prüfen'}</button>
    {:else}<button class="btn" disabled={working} onclick={close}>Fertig</button>{/if}
  </div>
</section>
<style>
  fieldset{border:1px solid var(--nx-line);border-radius:10px;display:flex;flex-wrap:wrap;gap:12px;min-width:0}
  label,.disk{display:flex;gap:10px;align-items:center;overflow-wrap:anywhere;min-height:40px}
  .disk{border-top:1px solid var(--nx-line);padding:7px 0;flex-wrap:wrap}
  .disk{justify-content:space-between;flex-wrap:nowrap}
  label{flex-wrap:nowrap;min-width:0;flex:1}
  .heading{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  h3{margin:0;font-size:1rem}
  code{word-break:break-all}
  input{accent-color:var(--nx-accent);flex-shrink:0;width:18px;height:18px}
  small{display:block;color:var(--nx-muted);margin-top:4px}
  .reason{color:var(--nx-amber)}
  p{line-height:1.55;max-width:85ch}
</style>
