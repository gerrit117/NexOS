<script module lang="ts">
  type Drive={device:string;seq:string;serial:string;size:number};
  export type Options={unknown?:boolean;startup?:import("./Startup.svelte").Startup[];drives:Drive[]|null;pools:{name:string;guid:string}[]|null};
</script>
<script lang="ts">
  import {api} from './api';
  let {options,size,reload,working=$bindable(false)}:{options:Options;size:(n:number)=>string;reload:()=>Promise<void>;working?:boolean}=$props();
  let selected=$state<string[]>([]),name=$state(''),level=$state('mirror'),encrypted=$state(false),confirm=$state(''),error=$state('');
  let first=$state<HTMLInputElement>(),second=$state<HTMLInputElement>();
  const levels:Record<string,[string,number,number]>={single:['Einzellaufwerk',1,0],mirror:['Spiegelung',2,1],raidz1:['RAIDZ1',3,1],raidz2:['RAIDZ2',4,2],raidz3:['RAIDZ3',5,3]};
  const drives=$derived((options.drives??[]).filter(d=>selected.includes(d.device)));
  const count=$derived(drives.length);
  const valid=$derived(count>=levels[level][1]&&(level!=='single'||count===1));
  const usable=$derived(valid?Math.min(...drives.map(d=>d.size))*(level==='mirror'?1:count-levels[level][2]):0);
  async function submit(){
    if(!valid||!name||confirm!==name||working)return;
    error='';working=true;
    try{
      let key='';
      if(encrypted){
        if(!first||!second||first.value!==second.value)throw new Error('Passphrasen stimmen nicht überein.');
        key=btoa(String.fromCharCode(...new TextEncoder().encode(first.value)));
        first.value=second.value='';
      }
      await api('POST','/storage/manage',{op:'create',name,level,drives,key,confirm:'create '+confirm});
      await reload();
    }catch(e){error=e instanceof Error?e.message:'Anlage fehlgeschlagen.'}finally{working=false}
  }
</script>
<section class="panel panelbody" aria-label="Pool erstellen">
  <h2>Pool erstellen</h2>
  {#if options.drives?.length}
    <form onsubmit={e=>{e.preventDefault();void submit()}} autocomplete="off">
      <fieldset disabled={working}>
        <label>Poolname<input class="input" required pattern="[A-Za-z][A-Za-z0-9._\-]*" maxlength="80" bind:value={name}/></label>
        <label>Aufbau<select class="input" bind:value={level}>{#each Object.entries(levels) as [id,entry]}<option value={id}>{entry[0]}</option>{/each}</select></label>
        {#each options.drives as d}
          <label class="choice"><input type="checkbox" value={d.device} bind:group={selected}/> /dev/{d.device} · {d.serial} · {size(d.size)}</label>
        {/each}
        {#if valid}
          <div class="estimate"><strong>Ca. {size(usable)} nutzbar</strong><small>{size(drives.reduce((a,b)=>a+b.size,0))} roh · Ausfalltoleranz · {level==='mirror'?count-1:levels[level][2]} {((level==='mirror'?count-1:levels[level][2])===1)?'Laufwerk':'Laufwerke'} · vor ZFS-Reserve</small></div>
        {:else}<span class="muted">{level==='single'?'Genau ein Laufwerk':('Mindestens '+levels[level][1]+' Laufwerke')} auswählen.</span>{/if}
        <label class="choice"><input type="checkbox" bind:checked={encrypted}/> ZFS-Verschlüsselung</label>
        {#if encrypted}
          <label>Passphrase · mindestens 12 Zeichen<input class="input" type="password" minlength="12" maxlength="128" required bind:this={first} autocomplete="new-password"/></label>
          <label>Passphrase wiederholen<input class="input" type="password" required bind:this={second} autocomplete="new-password"/></label>
          <small>Passphrase separat sichern. Ohne Schlüssel ist keine Wiederherstellung möglich.</small>
        {/if}
        <strong>Alle Daten auf den ausgewählten Laufwerken gehen verloren.</strong>
        <label>Poolname zur Bestätigung<input class="input" required bind:value={confirm}/></label>
        {#if error}<p role="alert">{error}</p>{/if}
        <button class="btn btn-primary" disabled={!valid||!name||confirm!==name}>Laufwerke formatieren und Pool erstellen</button>
      </fieldset>
    </form>
  {:else}
    <p>Keine geeigneten Laufwerke. Erforderlich sind eine eindeutige Seriennummer und ein Laufwerk ohne Partitionen oder erkannte Signaturen.</p>
  {/if}
</section>
<style>
  fieldset,label,.estimate{display:grid;gap:8px;min-width:0;border:0;padding:0;margin:0}
  fieldset{gap:15px;max-width:640px;grid-template-columns:minmax(0,1fr)}
  .choice{display:flex;align-items:center;overflow-wrap:anywhere}
  .estimate{background:var(--nx-soft);border-radius:10px;padding:14px}
  button{white-space:normal;height:auto;min-height:40px}
  [role=alert]{color:var(--nx-red)}
</style>
