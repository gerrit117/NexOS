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
    roles: Role[]; blocked?: string;
  };
  type Plan = { revision: number; targets: Target[] };
  let { size, close, onunauthorized }: {
    size:(n:number)=>string; close:()=>void; onunauthorized:()=>void;
  } = $props();

  let dialog: HTMLDialogElement;
  let plan = $state<Plan>();
  let current = $state<Target>();
  let selection = $state<Role[]>([]);
  let busy = $state(false);
  let error = $state('');
  let message = $state('');
  let heading: HTMLHeadingElement;
  const changed = $derived(current && (selection.length!==current.roles.length || selection.some(r=>!current?.roles.includes(r))));

  async function edit(target?: Target) {
    error = message = '';
    current = target;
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
        plan = await api<Plan>('PUT', endpoint, {id:current.id,roles:selection,revision:plan.revision});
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
      <p>Zuordnung für {current.roles.map(r=>names[r]).join(', ')} entfernen?</p>
    {:else}
      <fieldset>
        <legend>Verwendung</legend>
        {#if current.system}<label><input type="checkbox" checked disabled/> System</label>{/if}
        {#each Object.entries(names) as [key,title]}
          <label><input type="checkbox" value={key} bind:group={selection} disabled={busy}/> {title}</label>
        {/each}
      </fieldset>
    {/if}
    <footer>
      <button class="btn" disabled={busy} onclick={()=>edit()}>Abbrechen</button>
      <button class="btn btn-primary" disabled={busy||!changed||!!error} onclick={()=>request(true)}>{busy?'Speichert …':selection.length?'Speichern':'Zuordnung entfernen'}</button>
    </footer>
  {:else}
    <p class="muted">Hier merkst du Speicherorte vor. Daten verschiebst du separat.</p>
    {#if plan}
      {#each plan.targets as target (target.id)}
        <div class="target">
          <div>
            <strong>{target.name}</strong>
            <p class="muted">{target.kind}{#if target.free!=null} · {size(target.free)} frei{/if}</p>
            {#if target.blocked}<p class="reason">{target.blocked}</p>{/if}
            <div class="roles">
              {#if target.system}<span class="badge">System</span>{/if}
              {#each target.roles as role}<span class="badge good">{names[role]}</span>{/each}
            </div>
          </div>
          {#if !target.blocked || target.roles.length}
            <button class="btn" disabled={busy} onclick={()=>edit(target)}>{target.blocked?'Zuordnung entfernen':target.roles.length?'Bearbeiten':'Zuweisen'}</button>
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
