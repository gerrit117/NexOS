<script lang="ts">
  import {onMount} from 'svelte';
  import {api, ApiError} from './api';
  import {activity} from './activity.svelte';

  type Target={name:string;hasArchive:boolean;marked:boolean;free:number;onSystemDisk:boolean};
  type Preview={bytes:number;free:number;running:string[];confirm:string};
  let {names,source,close,submitted,onlogout}:{
    names:string[];source:{id:string;path:string};close:()=>void;
    submitted:(id:number)=>void;onlogout:()=>void;
  }=$props();
  let dialog:HTMLDialogElement;
  let targets=$state<Target[]>([]), name=$state(''), busy=$state(true);
  let error=$state(''), password=$state(''), repeat=$state(''), preview=$state<Preview>();
  const target=$derived(targets.find(t=>t.name===name));
  const initialize=$derived(!!target&&!target.hasArchive);
  const ready=$derived(!busy&&!!target&&(!preview||(password.trim()===password&&password.length>=12&&(!initialize||password===repeat))));

  function size(bytes:number){
    const u=Math.min(5,Math.floor(Math.log(Math.max(1,bytes))/Math.log(1024)));
    return (bytes/1024**u).toLocaleString('de-DE',{maximumFractionDigits:1})+' '+['B','KiB','MiB','GiB','TiB','PiB'][u];
  }
  function fail(e:unknown){
    if(e instanceof ApiError&&e.status===401)onlogout();
    error=e instanceof Error?e.message:'Sicherung nicht verfügbar.';
  }
  async function load(){
    try{
      const {options}=await api<{options:{available:boolean;targets:Target[]}}>('GET','/backups');
      if(!options.available)throw new Error('Restic ist nicht installiert.');
      targets=options.targets.filter(t=>t.marked||t.hasArchive);
      if(!targets.length)error='Kein Sicherungsziel verfügbar.';
    }catch(e){fail(e)}finally{busy=false}
  }
  onMount(()=>{dialog.showModal();void load()});

  async function submit(event:SubmitEvent){
    event.preventDefault();
    if(!ready)return;
    busy=true;error='';
    const data={names,source,target:name,initialize};
    const url='/system/docker/appdata/backup';
    try{
      if(!preview)preview=await api<Preview>('POST',url,data);
      else{
        const result=await api<{id:number}>('POST',url,{...data,confirm:preview.confirm,password});
        submitted(result.id);
        void activity.refresh();
      }
    }catch(e){fail(e);preview=undefined}finally{password=repeat='';busy=false}
  }
</script>

<dialog bind:this={dialog} aria-label="Appdata sichern" oncancel={e=>{e.preventDefault();if(!busy)close()}}>
  <form onsubmit={submit}>
    <h2>Appdata sichern</h2>
    <div class="summary">
      {#each names as n}<div><strong>{n}</strong>{#if preview}<span>{preview.running.includes(n)?'Wird angehalten':'Bleibt gestoppt'}</span>{/if}</div>{/each}
    </div>
    {#if preview && target}
      <p>{target.name} · {size(preview.bytes)} ausgewählt · {size(preview.free)} frei</p>
      <p>Gesichert werden Appdata und die Containerkonfiguration. Werte der Umgebungsvariablen und weitere Volumes sind ausgenommen.</p>
      <label class="field">{initialize?'Neues Archivpasswort':'Archivpasswort'}
        <input class="input" type="password" minlength="12" maxlength="1024" autocomplete={initialize?'new-password':'current-password'} bind:value={password} disabled={busy}/>
      </label>
      {#if initialize}
        <small>Mindestens 12 Zeichen. Für die Wiederherstellung aufbewahren.</small>
        <label class="field">Passwort wiederholen
          <input class="input" type="password" autocomplete="new-password" bind:value={repeat} disabled={busy}/>
        </label>
        {#if repeat && repeat!==password}<small>Passwörter stimmen nicht überein.</small>{/if}
      {/if}
    {:else}
      <label class="field">Sicherungsziel
        <select class="input" bind:value={name} disabled={busy} onchange={()=>error=''}>
          <option value="">Auswählen</option>
          {#each targets as t}<option value={t.name}>{t.name} · {size(t.free)} frei</option>{/each}
        </select>
      </label>
    {/if}
    {#if target?.onSystemDisk}<p class="alert alert-warn">Das Ziel liegt auf dem Systemlaufwerk.</p>{/if}
    {#if error}<p role="alert" class="alert alert-warn">{error}</p>{/if}
    <footer>
      <button type="button" class="btn" disabled={busy} onclick={()=>{password=repeat='';if(preview)preview=undefined;else close()}}>{preview?'Zurück':'Abbrechen'}</button>
      <button class="btn btn-primary" type="submit" disabled={!ready}>{busy?'Bitte warten …':!preview?'Auswahl prüfen':initialize?'Archiv anlegen und sichern':'Sichern'}</button>
    </footer>
  </form>
</dialog>

<style>
  dialog{width:min(30rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid #8794ab55;border-radius:1rem;background:var(--panel,Canvas);color:inherit;padding:1.25rem}
  dialog::backdrop{background:#15263d70}
  h2{margin-top:0}
  .summary{display:grid;gap:.45rem;background:#8190a514;padding:.9rem;border-radius:.65rem;max-height:24vh;overflow:auto}
  .summary div,footer{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
  .field,p,footer{margin-top:1rem}
  .field{display:grid;gap:.3rem}
  .input{min-width:0}
</style>
