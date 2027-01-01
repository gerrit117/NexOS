<script lang="ts">
  import {onMount} from 'svelte';
  import {api,ApiError} from './api';

  type Rule={release?:boolean;until?:string;reserveMiB?:number;rateMiB?:number;at?:string;hours?:number;fill?:number;source:string;target:string;conflict:string;exclude:string[]};
  type Plan={revision:number;rules:Record<string,Rule>};
  let {shares,onunauthorized,file,queued}:{
    shares:{id:string;name:string}[];onunauthorized:()=>void;
    file?:{source:string;path:string;modified:string;size:number};queued?:(id:number)=>void
  }=$props();
  const names:Record<string,string>={movies:'Filme',series:'Serien',music:'Musik',photos:'Fotos',games:'Spiele',software:'Software',firmware:'Firmware',documents:'Dokumente',other:'Sonstiges'};
  const conflicts:Record<string,string>={ask:'Nachfragen',keep:'Beide behalten',skip:'Überspringen'};
  let plan=$state<Plan>(),category=$state('movies'),source=$state(''),target=$state(''),conflict=$state('ask'),exclude=$state('');
  let busy=$state(false),error=$state(''),notice=$state('');
  let limitsOpen=$state(false);
  let reserveMiB=$state<number>(),rateMiB=$state<number>();
  const invalidLimits=$derived((reserveMiB!==undefined&&(!Number.isInteger(reserveMiB)||reserveMiB<0||reserveMiB>1073741824))||
    (rateMiB!==undefined&&(!Number.isInteger(rateMiB)||rateMiB<0||rateMiB>4096)));
  let release=$state(false);
  let until=$state('06:00');
  let trigger=$state('now'),at=$state('02:00'),hours=$state(12),fill=$state(80);
  const timing=$derived(trigger==='window'?at+'–'+until+' Uhr (Serverzeit)':trigger==='at'?at+' Uhr (Serverzeit)':trigger==='hours'?'Dateialter ab '+hours+' h':trigger==='fill'?'Quelle ab '+fill+' % belegt':'Sofort');
  const choices=$derived(Object.keys(names).filter(k=>!file||plan?.rules[k]?.source===file.source));
  const label=(id:string)=>shares.find(s=>s.id===id)?.name??'Offline';
  function select(key:string){
    category=key;
    const rule=plan?.rules[key];
    release=!!rule?.release;
    until=rule?.until??'06:00';
    trigger=rule?.until?'window':rule?.at?'at':rule?.hours?'hours':rule?.fill?'fill':'now';
    at=rule?.at??'02:00';
    hours=rule?.hours??12;
    fill=rule?.fill??80;
    limitsOpen=!!(rule?.reserveMiB||rule?.rateMiB);
    reserveMiB=rule?.reserveMiB;
    rateMiB=rule?.rateMiB;
    source=rule?.source??'';
    target=rule?.target??'';
    conflict=rule?.conflict??'ask';
    exclude=rule?.exclude?.join(', ')??'';
    notice=error='';
  }
  async function send(action:'load'|'save'|'remove'|'apply'){
    if(busy)return;
    busy=true;notice=error='';
    try{
      const data={category,revision:plan?.revision};
      if(action==='apply'){
        const job=await api<{id:number}>('POST','/storage/rules/apply',{...data,...file});
        queued?.(job.id);
        return;
      }
      const rule={...(release?{release:true}:{}),source,target,conflict,reserveMiB,rateMiB,...(trigger==='window'?{at,until}:trigger==='at'?{at}:trigger==='hours'?{hours}:trigger==='fill'?{fill}:{}),exclude:exclude.split(',').map(p=>p.trim()).filter(Boolean)};
      plan=action==='load'?await api<Plan>('GET','/storage/rules'):
        await api<Plan>('PUT','/storage/rules',{...data,...(action==='remove'?{remove:true}:{rule})});
      select(file?choices[0]:category);
      if(action!=='load')notice=action==='save'?'Gespeichert':'Regel entfernt';
    }catch(e){
      if(e instanceof ApiError&&e.status===401)onunauthorized();
      error=e instanceof Error?e.message:'Anfrage fehlgeschlagen.';
    }finally{busy=false}
  }
  onMount(()=>{void send('load')});
</script>

{#if error}<p role="alert">{error}</p>{/if}
{#if notice}<p role="status">{notice}</p>{/if}
{#if plan}
  {#if file}
    <p>{file.path}</p>
    {#if choices.length}
      <label>Kategorie<select class="input" disabled={busy} value={category} onchange={e=>select(e.currentTarget.value)}>
        {#each choices as key}<option value={key}>{names[key]}</option>{/each}
      </select></label>
      <p>{label(source)} → <strong>{label(target)}</strong> · {conflicts[conflict]} · {timing}</p>
      {#if release}<p>Nach dem Seeding unter Aufträge freigeben.</p>{/if}
      <button class="btn btn-primary" disabled={busy||!shares.some(s=>s.id===target)} onclick={()=>send('apply')}>{trigger==='now'?'Nach '+label(target)+' kopieren':'Kopie einplanen'}</button>
    {:else}<p>Für {label(file.source)} fehlt eine Speicherregel.</p>{/if}
  {:else}
    <div class="layout">
      <section class="panel categories" aria-label="Kategorien">
        {#each choices as key}
          {@const saved=plan.rules[key]}
          <button disabled={busy} aria-pressed={key===category} onclick={()=>select(key)}>
            {names[key]}{#if saved}<small>{label(saved.source)} → {label(saved.target)}</small>{/if}
          </button>
        {/each}
      </section>
      <section class="panel editor">
        <h2>{names[category]}</h2>
        {#if shares.length<2}<p>Für das Einsortieren brauchst du zwei Freigaben.</p>{/if}
        <div class="pair">
          <label>Quelle<select class="input" bind:value={source} disabled={busy} onchange={e=>{if(e.currentTarget.value===target)target=''}}>
            <option value="">Auswählen</option>
            {#if source&&!shares.some(s=>s.id===source)}<option disabled value={source}>Offline</option>{/if}
            {#each shares as s}<option value={s.id}>{s.name}</option>{/each}
          </select></label>
          <label>Ziel<select class="input" bind:value={target} disabled={busy}>
            <option value="">Auswählen</option>
            {#if target&&!shares.some(s=>s.id===target)}<option disabled value={target}>Offline</option>{/if}
            {#each shares as s}<option value={s.id} disabled={source===s.id}>{s.name}</option>{/each}
          </select></label>
        </div>
        <div class="pair">
          <label>Start<select class="input" bind:value={trigger} disabled={busy}>
            <option value="now">Sofort</option><option value="at">Uhrzeit</option><option value="window">Startfenster</option>
            <option value="hours">Dateialter</option><option value="fill">Füllstand</option>
          </select></label>
          {#if trigger==='at'}<label>Serverzeit<input class="input" type="time" required bind:value={at} disabled={busy}/></label>
          {:else if trigger==='hours'}<label>Mindestalter in Stunden<input class="input" type="number" min="1" max="8760" bind:value={hours} disabled={busy}/></label>
          {:else if trigger==='fill'}<label>Quelle belegt ab (%)<input class="input" type="number" min="1" max="100" bind:value={fill} disabled={busy}/></label>{/if}
        </div>
        {#if trigger==='window'}
          <div class="pair">
            <label>Von (Serverzeit)<input class="input" type="time" required bind:value={at} disabled={busy}/></label>
            <label>Bis (Serverzeit)<input class="input" type="time" required bind:value={until} disabled={busy}/></label>
          </div>
          {#if at===until}<p role="alert">Start und Ende müssen sich unterscheiden.</p>{/if}
        {/if}
        <label>Gleicher Dateiname<select class="input" bind:value={conflict} disabled={busy}>
          {#each Object.entries(conflicts) as [key,title]}<option value={key}>{title}</option>{/each}
        </select></label>
        <label>Quelldatei<select class="input" bind:value={release} disabled={busy}>
          <option value={false}>Behalten</option>
          <option value={true}>Nach Freigabe in den Papierkorb</option>
        </select></label>
        <label>Ausschlüsse<input class="input" disabled={busy} bind:value={exclude} placeholder="*.part, *.tmp, Vorschau"/></label>
        <details bind:open={limitsOpen}>
          <summary>Freiraum und Geschwindigkeit</summary>
          <div class="pair">
            <label>Am Ziel frei halten (MiB)<input class="input" type="number" min="0" max="1073741824" placeholder="0" bind:value={reserveMiB} disabled={busy}/></label>
            <label>Kopierlimit (MiB/s)<input class="input" type="number" min="0" max="4096" placeholder="Unbegrenzt" bind:value={rateMiB} disabled={busy}/></label>
          </div>
          {#if invalidLimits}<p role="alert">Ganze Zahlen eintragen, maximal 4096 MiB/s.</p>{/if}
        </details>
        <div class="actions">
          <button class="btn btn-primary" disabled={busy||invalidLimits||trigger==='window'&&(!at||!until||at===until)||!source||!target||source===target||trigger==='at'&&!at||trigger==='hours'&&(!Number.isInteger(hours)||hours<1||hours>8760)||trigger==='fill'&&(!Number.isInteger(fill)||fill<1||fill>100)} onclick={()=>send('save')}>Speichern</button>
          {#if plan.rules[category]}<button class="btn" disabled={busy} onclick={()=>send('remove')}>Regel entfernen</button>{/if}
        </div>
      </section>
    </div>
  {/if}
{/if}
<style>
  .layout,.pair,.editor,label,.categories{display:grid;min-width:0;gap:1rem}
  .layout{grid-template-columns:minmax(12rem,1fr) minmax(0,2fr);align-items:start}
  .categories{padding:.5rem;gap:.2rem}
  .categories button{background:transparent;color:inherit;text-align:left;border:0;border-radius:.5rem;padding:.65rem;cursor:pointer;font:inherit;overflow-wrap:anywhere}
  .categories button[aria-pressed=true],.categories button:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
  small{display:block;opacity:.75;margin-top:.25rem}
  .editor{padding:1.2rem}
  .pair{grid-template-columns:repeat(2,minmax(0,1fr))}
  label{gap:.4rem}
  summary{cursor:pointer}
  details .pair{margin-top:1rem}
  h2{margin:0}
  .input{width:100%;min-width:0;box-sizing:border-box}
  .actions{display:flex;gap:.5rem;flex-wrap:wrap}
  @media(max-width:760px){.layout,.pair{grid-template-columns:minmax(0,1fr)}.categories{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
