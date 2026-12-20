<script lang="ts">
  type Candidate={disk:string;device:string;uuid:string;size:number;layer:string;open:boolean;pool:string;blocked:string};
  let { candidates,size,close }:{candidates:Candidate[];size:(n:number)=>string;close:()=>void}=$props();
  let step=$state(1),source=$state('Unraid'),chosen=$state<string[]>([]);
  const selected=$derived(candidates.filter(c=>chosen.includes(c.device)&&!c.blocked));
  const locked=$derived(selected.filter(c=>c.layer==='LUKS'&&!c.open));
</script>
<section class="panel panelbody" aria-label="Importvorprüfung">
  <div class="actions"><span class="badge">Schritt {step} von 3</span><h2>Import vorbereiten</h2></div>
  <p class="muted">Nur Vorprüfung. NexOS öffnet keine Laufwerke, fragt keine Schlüssel ab und importiert keine Daten.</p>
  {#if step===1}
    <fieldset>
      <legend>Von welchem System kommen die Datenträger?</legend>
      {#each ['Unraid','Anderes ZFS-System'] as origin}
        <label><input type="radio" name="origin" value={origin} bind:group={source}/>{origin}</label>
      {/each}
    </fieldset>
    {#if source==='Unraid'}
      <p>Bei Unraid mit LUKS muss jede verschlüsselte Partition separat geöffnet werden. Für die spätere Entsperrung ist eine gemeinsame Passphrase oder Schlüsseldatei vorgesehen. Ein Unraid-Array aus Einzelplatten ist kein gemeinsamer ZFS-Pool.</p>
    {:else}
      <p>Bei direkt sichtbarem ZFS kann die Poolsuche vor dem Laden nativer Dataset-Schlüssel erfolgen. Eine vorgeschaltete LUKS-Schicht muss zuerst geöffnet werden.</p>
    {/if}
  {:else if step===2}
    <h3>{source} · Geräte auswählen</h3>
    <p>Wähle die zusammengehörigen Geräte aus. Hinter geschlossenem LUKS sind Dateisystem und Pool noch unbekannt.</p>
    {#each candidates as c}
      <label class="disk">
        <input type="checkbox" disabled={!!c.blocked} value={c.device} bind:group={chosen}/>
        <span><b>/dev/{c.device} · {size(c.size)}</b> · {c.layer}{c.layer==='LUKS'?(c.open?' geöffnet':' geschlossen'):''}
          {#if c.pool} · {c.pool}{/if}
          {#if c.layer==='LUKS'&&c.uuid}<small>LUKS-UUID · {c.uuid}</small>{/if}
          {#if c.blocked}<small class="reason">{c.blocked}</small>{/if}
        </span>
      </label>
    {:else}
      <p role="status">Keine LUKS- oder ZFS-Signaturen erkannt.</p>
    {/each}
  {:else}
    <h3>{source} · Vorprüfung</h3>
    <p>{selected.length} ausgewählt · {locked.length} noch zu entsperren</p>
    {#each selected as c}
      <div class="disk"><b>/dev/{c.device}</b> {c.layer==='LUKS'&&!c.open?'LUKS öffnen und Inhalt prüfen':'ZFS-Signatur prüfen'}{c.pool?' · '+c.pool:''}</div>
    {/each}
    <p>Die Poolzugehörigkeit und Vollständigkeit sind noch nicht bestätigt. Der spätere Import muss die Pool-ID, die Laufwerksgruppen und die Nutzung durch andere Systeme prüfen.</p>
    <p class="muted">Die Vorprüfung endet hier. Entsperren und Import sind in dieser Version noch nicht verfügbar.</p>
  {/if}
  <div class="actions">
    {#if step>1}<button class="btn" onclick={()=>step--}>Zurück</button>{/if}
    {#if step<3}<button class="btn btn-primary" disabled={step===2&&!selected.length} onclick={()=>step++}>{step===1?'Geräte anzeigen':'Auswahl prüfen'}</button>
    {:else}<button class="btn" onclick={close}>Fertig</button>{/if}
  </div>
</section>
<style>
  fieldset{border:1px solid var(--nx-line);border-radius:10px;display:flex;flex-wrap:wrap;gap:12px;min-width:0}
  label,.disk{display:flex;gap:10px;align-items:center;overflow-wrap:anywhere;min-height:40px}
  .disk{border-top:1px solid var(--nx-line);padding-top:12px;flex-wrap:wrap}
  label.disk{flex-wrap:nowrap}
  input{accent-color:var(--nx-accent);flex-shrink:0;width:18px;height:18px}
  small{display:block;color:var(--nx-muted);margin-top:4px}
  .reason{color:var(--nx-amber)}
  p{line-height:1.55;max-width:85ch}
</style>
