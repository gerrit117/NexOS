<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api, ApiError } from './api';

  const names = {
    appdata: 'Appdata', docker: 'Docker-Systemdaten', vm: 'Virtuelle Maschinen',
    download: 'Downloads', extract: 'Entpacken', transcode: 'Transcoding',
    library: 'Bibliotheken', archive: 'Archiv', backup: 'Sicherungen',
  };
  type Role = keyof typeof names;
  type Target = {
    id: string; name: string; kind: string; system?: boolean; free?: number;
    roles: Role[]; reserveMiB?: number; blocked?: string;
  };
  type Plan = { revision: number; targets: Target[] };
  let { size, close, onunauthorized }: {
    size:(n:number)=>string; close:()=>void; onunauthorized:()=>void;
  } = $props();

  let dialog: HTMLDialogElement;
  let plan = $state<Plan>();
  let current = $state<Target>();
  let reserve = $state<number>();
  const invalidReserve = $derived(reserve!==undefined && (!Number.isInteger(reserve)||reserve<0||reserve>1073741824));
  let selection = $state<Role[]>([]);
  let busy = $state(false);
  let error = $state('');
  let message = $state('');
  let heading: HTMLHeadingElement;
  const changed = $derived(current && ((reserve??0)!==(current.reserveMiB??0) || selection.length!==current.roles.length || selection.some(r=>!current?.roles.includes(r))));

  async function edit(target?: Target) {
    error = message = '';
    current = target;
    reserve = target?.blocked ? undefined : target?.reserveMiB;
    selection = target && !target.blocked ? [...target.roles] : [];
    await tick();
    heading.focus();
  }

  async function request(save = false) {
    if (busy) return;
    busy = true;
    message = error = '';
    try {
      const endpoint = '/storage/roles';
      if (save && current && plan) {
        const name = current.name;
        plan = await api<Plan>('PUT', endpoint, {id:current.id,roles:selection,reserveMiB:reserve??0,revision:plan.revision});
        await edit();
        message = name + ' · Rollen gespeichert';
      } else {
        plan = await api<Plan>('GET', endpoint);
        await edit();
      }
    } catch (e) {
      if (e instanceof ApiError && e.status===401) onunauthorized();
      else error = e instanceof Error ? e.message : 'Speicherrollen nicht verfügbar.';
    } finally {
      busy = false;
    }
  }

  onMount(()=>{dialog.showModal();void request()});
</script>

<dialog bind:this={dialog} aria-labelledby="role-title" oncancel={e=>{if(busy)e.preventDefault()}} onclose={close}>
  <h2 tabindex="-1" id="role-title" bind:this={heading}>{current?.name ?? 'Speicherrollen'}</h2>
  {#if error}
    <div role="alert" class="alert alert-error">{error}
      <button class="btn" disabled={busy} onclick={()=>request()}>Neu laden</button>
    </div>
  {/if}
  {#if message}<p role="status" class="alert alert-ok">{message}</p>{/if}
  {#if current}
    <p class="muted">{current.kind} · {current.id}</p>
    {#if current.blocked}
      <p>Zuordnung{current.reserveMiB?" und Reserve":""} entfernen?</p>
    {:else}
      <fieldset>
        <legend>Verwendung</legend>
        {#if current.system}<label><input type="checkbox" checked disabled/> System</label>{/if}
        {#each Object.entries(names) as [key,title]}
          <label><input type="checkbox" value={key} bind:group={selection} disabled={busy}/> {title}</label>
        {/each}
      </fieldset>
      {#if current.id.startsWith('pool:')}
        <label class="reserve">Beim Einsortieren frei halten (MiB)
          <input class="input" type="number" min="0" max="1073741824" placeholder="0" disabled={busy} bind:value={reserve}/>
        </label>
        {#if invalidReserve}<p role="alert">Ganze Zahl zwischen 0 und 1073741824 eingeben.</p>{/if}
      {/if}
    {/if}
    <footer>
      <button class="btn" disabled={busy} onclick={()=>edit()}>Abbrechen</button>
      <button class="btn btn-primary" disabled={busy||invalidReserve||!changed||!!error} onclick={()=>request(true)}>{busy?'Speichert …':selection.length||reserve?'Speichern':'Zuordnung entfernen'}</button>
    </footer>
  {:else}

    {#if plan}
      {#each plan.targets as target (target.id)}
        <div class="target">
          <div>
            <strong>{target.name}</strong>
            <p class="muted">{target.kind}{#if target.free!=null} · {size(target.free)} frei{/if}</p>
            {#if target.blocked}<p class="reason">{target.blocked}</p>{/if}
            <div class="roles">
              {#if target.reserveMiB}<span class="badge">{size(target.reserveMiB*1048576)} Reserve</span>{/if}
              {#if target.system}<span class="badge">System</span>{/if}
              {#each target.roles as role}<span class="badge good">{names[role]}</span>{/each}
            </div>
          </div>
          {#if !target.blocked || target.roles.length || target.reserveMiB}
            <button class="btn" disabled={busy} onclick={()=>edit(target)}>{target.blocked?'Zuordnung entfernen':target.roles.length||target.reserveMiB?'Bearbeiten':'Zuweisen'}</button>
          {/if}
        </div>
      {:else}
        <p>Keine Speicherorte mit eindeutiger Kennung gefunden.</p>
      {/each}
    {:else if busy}<p role="status">Speicherorte werden geprüft …</p>{/if}
    <footer><button class="btn" onclick={()=>dialog.close()}>Schließen</button></footer>
  {/if}
</dialog>

<style>
  .reserve{display:grid;gap:.45rem;margin-top:1rem}
  .reserve input{min-width:0;width:100%;box-sizing:border-box}
  dialog{width:min(36rem,calc(100vw - 2rem));max-height:90dvh;overflow:auto;overflow-wrap:anywhere;border:1px solid var(--nx-line);border-radius:var(--nx-radius);padding:20px;background:var(--nx-panel);color:var(--nx-ink)}
  dialog::backdrop{background:#121c2c70}
  h2{font-size:17px;margin-bottom:8px;outline:none}
  h2+p,.alert{margin-bottom:14px}
  .target,footer,.alert{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .target{padding:14px 0;border-top:1px solid var(--nx-line)}
  .target>div{flex:1 1 175px;min-width:0}
  .roles{display:flex;gap:5px;flex-wrap:wrap}
  .badge{font-size:12px;margin-top:5px}
  .reason{color:var(--nx-amber)}
  fieldset{margin:16px 0;padding:0;min-width:0;border:0}
  legend{font-weight:600;margin-bottom:6px}
  label{display:flex;gap:10px;align-items:center;min-height:36px;border-top:1px solid var(--nx-line);cursor:pointer}
  input{width:17px;height:17px;accent-color:var(--nx-accent)}
  footer{justify-content:flex-end;margin-top:10px}
  @media(max-width:680px),(pointer:coarse){label,.btn{min-height:44px}}
</style>
