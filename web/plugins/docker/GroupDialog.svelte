<script lang="ts">
  import {onMount} from 'svelte';
  import type {Container} from './types';
  type Rule={after:Record<string,boolean>,delay:number};
  type Rules={revision:number,entries:Record<string,Rule>};
  let {items,edit,schedule,call,check,close}:{
    items:Container[],edit:boolean,schedule:()=>void,call:(m:'GET'|'PUT'|'POST',data?:unknown)=>Promise<any>,
    check:(ids:string[])=>Promise<void>,close:(msg?:string,id?:number)=>void
  }=$props();
  let dialog:HTMLDialogElement;
  let rules=$state<Rules>(),busy=$state(false),problem=$state(''),name=$state(''),dep=$state('');
  const labels={start:'Starten',stop:'Stoppen',restart:'Neu starten',check:'Updates prüfen'};
  let action=$state<keyof typeof labels>('restart');
  const names=$derived(items.map(c=>c.name));
  const options=$derived([...new Set([...Object.keys(rules?.entries??{}),...names])]);
  function getRule(n:string){
    return rules&&Object.hasOwn(rules.entries,n)?rules.entries[n]:undefined;
  }
  const rule=$derived(getRule(name));
  const candidates=$derived(names.filter(n=>n!==name&&!Object.hasOwn(rule?.after??{},n)));
  const selected=$derived(items.filter(c=>action==='check'||(action==='start'?['created','exited'].includes(c.state):c.state==='running')));
  const sequence=$derived.by(()=>{
    const seen=new Set<string>(),order:string[]=[];
    function visit(n:string){
      if(seen.has(n))return;
      seen.add(n);
      Object.keys(getRule(n)?.after??{}).sort().forEach(visit);
      if(selected.some(c=>c.name===n))order.push(n);
    }
    selected.forEach(c=>visit(c.name));
    return order;
  });
  function add(){
    if(!rules||!dep)return;
    const after={...rule?.after,[dep]:false};
    rules.entries[name]={after,delay:rule?.delay??0};dep='';
  }
  function remove(k:string){
    if(!rules||!rule)return;
    delete rule.after[k];
    if(!Object.keys(rule.after).length)delete rules.entries[name];
  }
  onMount(async()=>{
    dialog.showModal();
    try{
      rules=await call('GET');
      name=options[0]??'';
      if(!selected.length)action='start';
    }catch(e){problem=(e as Error).message}
  });
  async function submit(){
    if(!rules||busy)return;
    busy=true;problem='';
    try{
      if(edit){await call('PUT',rules);close('Startregeln gespeichert.')}
      else if(action==='check'){await check(selected.map(c=>c.idFull));close()}
      else{
        const members=selected.map(c=>({name:c.name,id:c.idFull,state:c.state,action,confirm:c.name}));
        const job=await call('POST',{revision:rules.revision,action,members});
        close('Auftrag #'+job.id+' · '+labels[action],job.id);
      }
    }catch(e){problem=(e as Error).message}finally{busy=false}
  }
</script>

<dialog class="group-dialog" bind:this={dialog} aria-labelledby="group-title" oncancel={e=>{if(busy)e.preventDefault();else close()}}>
  <h2 id="group-title">{edit?'Startregeln':items.length+' Container'}</h2>
  {#if rules}
    {#if edit}
      <p class="muted small">Serverweit für NexOS-Starts. Autostart beim Bearbeiten des Containers auf NexOS umstellen.</p>
      <label>Container<select bind:value={name} onchange={()=>dep=''}>
        {#each options as n}<option value={n}>{n}{names.includes(n)?'':' (fehlt)'}{getRule(n)?' · geregelt':''}</option>{/each}
      </select></label>
      {#if rule}
        {#each Object.keys(rule.after) as k}
          <fieldset><legend>{k}</legend>
            <div class="controls">
              <select aria-label={'Bedingung '+k} bind:value={rule.after[k]}>
                <option value={false}>Läuft</option><option value={true}>Healthcheck bestanden</option>
              </select>
              <button class="plain" onclick={()=>remove(k)}>Entfernen</button>
            </div>
          </fieldset>
        {/each}
        <label>Mindestlaufzeit je Dienst (Sekunden)<input type="number" min="0" max="15" bind:value={rule.delay}/></label>
      {/if}
      {#if names.includes(name)}
        <label>Start nach<select bind:value={dep}><option value="">Dienst wählen</option>
          {#each candidates as n}<option value={n}>{n}</option>{/each}
        </select></label>
        <button class="plain" disabled={!dep} onclick={add}>Hinzufügen</button>
      {/if}
    {:else}
      <button class="plain" onclick={schedule}>Zeitplan anlegen</button>
      <label>Aktion<select bind:value={action}>
        {#each Object.entries(labels) as [key,title]}<option value={key}>{title}</option>{/each}
      </select></label>
      {#if selected.length}
        {#if action==='check'}<p>{selected.map(c=>c.name).join(', ')}</p>
        {:else}
          {#if action!=='start'}<h3>Stoppen</h3><p>{[...sequence].reverse().join(' → ')}</p>{/if}
          {#if action!=='stop'}<h3>Starten</h3><p>{sequence.join(' → ')}</p>{/if}
        {/if}
      {/if}
      {#if selected.length<items.length}<p class="muted">Übersprungen · {items.filter(c=>!selected.includes(c)).map(c=>c.name).join(', ')}</p>{/if}
      {#if selected.length>100}<p>Maximal 100 Container pro Auftrag.</p>{/if}
    {/if}
  {/if}
  {#if problem}<p role="alert" class="alert">{problem}</p>{/if}
  <div class="controls">
    <button class="btn" disabled={busy} onclick={()=>close()}>Abbrechen</button>
    <button class="btn primary" disabled={!rules||busy||(edit?!!dep||!!rule&&(!Number.isInteger(rule.delay)||rule.delay<0||rule.delay>15):!selected.length||selected.length>100)} onclick={submit}>{edit?'Speichern':labels[action]+' ('+selected.length+')'}</button>
  </div>
</dialog>
