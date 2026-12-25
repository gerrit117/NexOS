<script lang="ts">
  import {onMount} from 'svelte';
  import type {Container} from './types';
  type Target={id:string;name:string};
  const days=['So','Mo','Di','Mi','Do','Fr','Sa'];
  const labels={start:'Starten',stop:'Stoppen',restart:'Neu starten'};
  type Timer={id:number;action:keyof typeof labels;clock:string;days:number[];targets:Target[];enabled:boolean;last:string};
  let {call,items,initial,close}:{
    call:(m:'GET'|'PUT'|'POST',data?:unknown)=>Promise<{timers:Timer[],zone:string}>,
    items:Container[],initial:Container[],close:()=>void
  }=$props();
  let dialog:HTMLDialogElement;
  let editing=$state<Timer>();
  function edit(t?:Timer){
    editing=t;problem='';remove=0;search='';
    action=t?.action??'start';clock=t?.clock??'08:00';week=t?[...t.days]:[1,2,3,4,5,6,0];
    ids=t?t.targets.filter(c=>items.some(i=>i.idFull===c.id&&i.name===c.name)).map(c=>c.id):[];
    active=true
  }
  let active=$state(false),busy=$state(false),problem=$state(''),zone=$state(''),list=$state<Timer[]>([]);
  let action=$state<keyof typeof labels>('start'),clock=$state('08:00'),week=$state([1,2,3,4,5,6,0]);
  let ids=$state<string[]>([]),remove=$state(0),search=$state('');
  const targets=$derived(items.filter(c=>ids.includes(c.idFull)).map(c=>({id:c.idFull,name:c.name})));
  async function request(method:'GET'|'PUT'|'POST',data?:unknown){
    if(busy)return;
    busy=true;problem='';
    try{
      const result=await call(method,data);
      list=result.timers;zone=result.zone;remove=0;
      if(method==='POST'){active=false;ids=[];search=''}
    }catch(e){problem=(e as Error).message}finally{busy=false}
  }
  onMount(()=>{
    dialog.showModal();
    ids=initial.map(c=>c.idFull);active=ids.length>0;
    void request('GET');
  });
</script>
<dialog bind:this={dialog} aria-labelledby="timer-title" oncancel={e=>{if(busy)e.preventDefault();else close()}}>
  <h2 id="timer-title">{active?(editing?'Zeitplan bearbeiten':'Zeitplan anlegen'):'Zeitpläne'}</h2>
  {#if active}
    <form onsubmit={e=>{e.preventDefault();request('POST',{action,clock,days:week,targets,replace:editing?.id})}}>
      {#if editing}
        {#each editing.targets.filter(c=>!items.some(i=>i.idFull===c.id&&i.name===c.name)) as missing}
          <p class="alert">{missing.name} fehlt oder wurde ersetzt. Bei Bedarf neu auswählen.</p>
        {/each}
      {/if}
      <div class="time-fields">
        <label>Aktion<select bind:value={action}>{#each Object.entries(labels) as [k,v]}<option value={k}>{v}</option>{/each}</select></label>
        <label>Serverzeit · {zone}<input type="time" required bind:value={clock}/></label>
      </div>
      <div class="week">{#each [1,2,3,4,5,6,0] as d}
        <button type="button" class="btn" aria-pressed={week.includes(d)} onclick={()=>week=week.includes(d)?week.filter(v=>v!==d):[...week,d]}>{days[d]}</button>
      {/each}</div>
      <label>Container · {targets.length} ausgewählt<input type="search" placeholder="Filtern" bind:value={search}/></label>
      <div class="timer-targets">
        {#each items.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())) as c}
          <label><input type="checkbox" bind:group={ids} value={c.idFull}/>{c.name}</label>
        {/each}
      </div>
      {#if targets.length>100}<p class="alert">Maximal 100 Container</p>{/if}
      <div class="controls">
        <button class="btn" type="button" disabled={busy} onclick={()=>{active=false;problem=''}}>Zurück</button>
        <button class="btn primary" disabled={busy||!week.length||!targets.length||targets.length>100||!zone}>Zeitplan speichern</button>
      </div>
    </form>
  {:else}
    {#each list as t}
      <fieldset>
        <legend>#{t.id} · {labels[t.action]} · {t.clock} {zone}</legend>
        <span class="muted small">{t.enabled?'Aktiv':'Pausiert'} · {t.days.length===7?'Täglich':t.days.map(d=>days[d]).join(', ')}</span>
        <p>{t.targets.map(c=>c.name).join(', ')}</p>
        {#if t.targets.some(c=>!items.some(i=>i.idFull===c.id&&i.name===c.name))}
          <p role="alert">Container fehlt oder wurde ersetzt. Auswahl bearbeiten.</p>
        {/if}
        <div class="controls">
          {#if remove===t.id}
            <button class="btn" onclick={()=>remove=0}>Behalten</button>
            <button class="btn danger" disabled={busy} onclick={()=>request('PUT',{id:t.id,remove:true})}>Zeitplan entfernen</button>
          {:else}
            <button class="plain" disabled={busy} onclick={()=>edit(t)}>Bearbeiten</button>
            <button class="plain" disabled={busy} onclick={()=>request('PUT',{id:t.id,enabled:!t.enabled})}>{t.enabled?'Pausieren':'Aktivieren'}</button>
            <button class="plain" disabled={busy} onclick={()=>remove=t.id}>Entfernen</button>
          {/if}
        </div>
      </fieldset>
    {:else}{#if !busy}<p class="muted">Keine Zeitpläne</p>{/if}{/each}
    <div class="controls">
      <button class="btn" disabled={busy} onclick={close}>Schließen</button>
      <button class="btn primary" disabled={busy||!items.length} onclick={()=>edit()}>Zeitplan anlegen</button>
    </div>
  {/if}
  {#if problem}<p class="alert" role="alert">{problem}</p>{/if}
</dialog>
