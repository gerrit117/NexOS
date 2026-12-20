<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError } from './api';

  let { onlogout }: {onlogout:()=>void}=$props();
  type Schedule={enabled:boolean;hour:string;interval:number;notify:boolean};
  let plan=$state<Schedule>();
  let zone=$state('');
  let busy=$state(false);
  let error=$state('');
  let saved=$state(false);

  async function load(save=false){
    if(busy)return;
    busy=true; saved=false; error='';
    try{
      const data=await api<{schedule:Schedule;zone:string}>(save?'PUT':'GET','/system/docker/updates',save?plan:undefined);
      plan=data.schedule; zone=data.zone; saved=save;
    } catch(e){
      if(e instanceof ApiError && e.status===401)onlogout();
      else error=e instanceof Error?e.message:'Prüfplan nicht verfügbar.';
    } finally{busy=false}
  }
  onMount(()=>{void load()});
</script>

<section class="panel panelbody" aria-label="Container-Updates">
  <h2>Container-Updates</h2>
  <p class="muted">NexOS vergleicht die Image-Kennungen mit Docker Hub. Installation und Neustart erfolgen erst nach deiner Bestätigung.</p>
  {#if plan}
    <form onsubmit={e=>{e.preventDefault();void load(true)}} oninput={()=>saved=false}>
      <label><input type="checkbox" disabled={busy} bind:checked={plan.enabled}/> Automatisch nach Updates suchen</label>
      <div class="schedule">
        <label class="field">Prüfintervall
          <select class="input" disabled={busy||!plan.enabled} bind:value={plan.interval}>
            <option value={24}>Täglich</option>
            <option value={12}>Alle 12 Stunden</option>
            <option value={6}>Alle 6 Stunden</option>
          </select>
        </label>
        <label class="field">Uhrzeit auf dem Server ({zone})
          <input class="input" type="time" required disabled={busy||!plan.enabled} bind:value={plan.hour}/>
        </label>
      </div>
      <label><input type="checkbox" disabled={busy} bind:checked={plan.notify}/> Verfügbare Updates in der Meldungszentrale anzeigen</label>
      <div class="actions">
        <button class="btn btn-primary" disabled={busy}>Prüfplan speichern</button>
        {#if saved}<span role="status">Prüfplan gespeichert.</span>{/if}
      </div>
    </form>
  {/if}
  {#if error}<p class="alert alert-error" role="alert">{error}</p>
    <button class="btn" onclick={()=>load()}>Prüfplan neu laden</button>{/if}
</section>
<style>
  form {display:grid;gap:14px}
  .schedule {display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))}
  .field,.input {min-width:0}
</style>
