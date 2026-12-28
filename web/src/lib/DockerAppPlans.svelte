<script lang="ts">
  import {onMount} from 'svelte';
  import {api, ApiError} from './api';
  import {activity} from './activity.svelte';
  type Plan={name:string;id:string;target:string;names:string[];next:number;last:number;before:boolean;paused:boolean;failed:boolean;keep:number};
  type Target={name:string;hasArchive:boolean};
  let {create,names,source,onlogout,close}:{create:boolean;names:string[];source?:{id:string;path:string};onlogout:()=>void;close:()=>void}=$props();
  let dialog:HTMLDialogElement;
  let rows=$state<Plan[]>([]),targets=$state<Target[]>([]);
  let adding=$state(false),busy=$state(false),error=$state(''),zone=$state(''),job=$state(0),removing=$state('');
  let name=$state(''),target=$state(''),password=$state(''),hour=$state('03:00'),interval=$state('daily'),day=$state(1),keep=$state(0),before=$state(false);
  const url='/system/docker/appdata/plans';
  const date=(n:number)=>new Date(n*1000).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
  async function load(action='list',id=''){
    if(busy)return;
    busy=true;error='';removing='';
    try{
      if(action==='create'){
        await api('POST',url,{action,password,config:{name,source,names,target,hour,interval,day,keep,before}});
        adding=false;password='';
      }else if(action!=='list'){
        const res=await api<{id:number|string}>('POST',url,{action,id});
        if(typeof res.id==='number'){job=res.id;void activity.refresh()}
      }
      const result=await api<{plans:Plan[];zone:string}>('POST',url,{action:'list'});
      rows=result.plans;zone=result.zone;
      if(adding){
        const {options}=await api<{options:{targets:Target[]}}>('GET','/backups');
        targets=options.targets.filter(t=>t.hasArchive);
        target=targets[0]?.name||'';
        if(!target)error='Zuerst über „Sichern“ ein Archiv anlegen.';
      }
    }catch(e){if(e instanceof ApiError&&e.status===401)onlogout();error=e instanceof Error?e.message:'Zeitplan nicht verfügbar.'}
    finally{busy=false}
  }
  onMount(()=>{adding=create;dialog.showModal();void load()});
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="plan-title">
  <h2 id="plan-title">{adding?'Zeitplan erstellen':'Appdata-Zeitpläne'}</h2>
  {#if adding}
    <form onsubmit={e=>{e.preventDefault();void load('create')}}>
      <strong>{names.join(', ')}</strong>
      <div class="grid">
        <label>Profilname<input class="input" required maxlength="80" bind:value={name} placeholder="Mediathek"/></label>
        <label>Archiv<select class="input" required bind:value={target}>{#each targets as t}<option value={t.name}>{t.name}</option>{/each}</select></label>
        <label>Rhythmus<select class="input" bind:value={interval} onchange={()=>day=1}><option value="daily">Täglich</option><option value="weekly">Wöchentlich</option><option value="monthly">Monatlich</option></select></label>
        <label>Uhrzeit ({zone})<input class="input" type="time" required bind:value={hour}/></label>
        {#if interval==='weekly'}
          <label>Wochentag<select class="input" bind:value={day}>{#each ['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'] as d,i}<option value={i+1}>{d}</option>{/each}</select></label>
        {:else if interval==='monthly'}
          <label>Tag im Monat<input class="input" type="number" min="1" max="31" required bind:value={day}/></label>
        {/if}
        <label>Letzte Sicherungen behalten<input class="input" type="number" min="0" max="365" required bind:value={keep}/></label>
        <label>Archivpasswort<input class="input" type="password" autocomplete="off" required minlength="12" bind:value={password}/></label>
      </div>
      <p>{keep?'Ältere Sicherungen dieses Zeitplans werden gelöscht.':'0 behält alle Sicherungen.'} Das Passwort wird verschlüsselt gespeichert.</p>
      <label class="check"><input type="checkbox" bind:checked={before}/> Vor Updates zusätzlich sichern</label>
      {#if before}<p>Diese Stände bleiben erhalten. Schlägt die Sicherung fehl, stoppt das Update.</p>{/if}
      <p>Laufende Container werden zur Sicherung kurz angehalten.</p>
      <footer><button type="button" class="btn" onclick={close}>Abbrechen</button><button class="btn btn-primary" disabled={busy||!target}>{busy?'Prüfe …':'Zeitplan speichern'}</button></footer>
    </form>
  {:else}
    {#each rows as p}
      <article>
        <strong>{p.name} · {p.target}</strong>
        <p>{p.names.join(', ')}</p>
        <p>{p.paused?'Pausiert':'Nächste Sicherung · '+date(p.next)}{p.before?' · Auch vor Updates':''}</p>
        <p>{p.keep?'Letzte '+p.keep+' behalten':'Alle behalten'}{p.last?' · Zuletzt gesichert '+date(p.last):''}</p>
        {#if p.failed}<p role="alert">Letzte Sicherung fehlgeschlagen</p>{/if}
        <footer>
          {#if removing===p.id}
            <button class="btn" onclick={()=>removing=''}>Abbrechen</button>
            <button class="btn" onclick={()=>load('delete',p.id)}>Nur Zeitplan löschen</button>
          {:else}
            {#if !p.paused}<button class="btn" disabled={busy} onclick={()=>load('run',p.id)}>Jetzt sichern</button>{/if}
            <button class="btn" disabled={busy} onclick={()=>load(p.paused?'resume':'pause',p.id)}>{p.paused?'Fortsetzen':'Pausieren'}</button>
            <button class="btn" disabled={busy} onclick={()=>removing=p.id}>Entfernen</button>
          {/if}
        </footer>
      </article>
    {:else}
      {#if !busy&&!error}<p>Unter „Speicher prüfen“ Ordner auswählen und „Zeitplan erstellen“ wählen.</p>{/if}
    {/each}
    {#if job}<a href="#/jobs" onclick={close}>Auftrag #{job}</a>{/if}
    <footer><button class="btn" onclick={close}>Schließen</button></footer>
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
</dialog>

<style>
 dialog{width:min(36rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid #8794ab55;border-radius:1rem;background:var(--panel,Canvas);color:inherit;padding:1.25rem}
 dialog::backdrop{background:#15263d70}
 h2{margin-top:0}
 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.9rem;margin:1rem 0}
 label{display:grid;gap:.3rem;min-width:0}
 .input{min-width:0;width:100%}
 article{border-top:1px solid #8794ab55;padding:1rem 0}
 p{font-size:.9rem;margin:.5rem 0}
 footer,.check{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin-top:1rem}
 footer{justify-content:flex-end}
 [role=alert]{color:var(--danger,#d54b42)}
</style>
