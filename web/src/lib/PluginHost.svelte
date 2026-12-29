<script lang="ts">
  import DockerWizard from './DockerWizard.svelte';
  import DockerSchedule from './DockerSchedule.svelte';
  import DockerAppdata from './DockerAppdata.svelte';
  import DockerControl from './DockerControl.svelte';
  import { api, ApiError, can, PERM, type Me } from './api';
  let preparing=$state(false);
  async function timerAction(method:'GET'|'POST'|'PUT',data?:unknown){
    if(!manage||settings)throw new Error('Zugriff verweigert.');
    try{return await api(method,'/system/docker/timers',data)}
    catch(e){if(e instanceof ApiError&&e.status===401)onlogout();throw e}
  }
  async function groupStatus(id:number){
    if(!manage||settings||!Number.isSafeInteger(id))throw new Error('Zugriff verweigert.');
    return api('GET','/system/docker/install/'+id);
  }
  async function groupAction(method:'GET'|'PUT'|'POST',data?:unknown){
    if(!manage||settings)throw new Error('Zugriff verweigert.');
    try{return await api(method,'/system/docker/group',data)}
    catch(e){if(e instanceof ApiError&&e.status===401)onlogout();throw e}
  }
  async function updateCheck(id?:string|string[]){
    if(!manage||settings)throw new Error('Zugriff verweigert.');
    try{return await api(id===undefined?'GET':'POST','/system/docker/updates',id===undefined?undefined:Array.isArray(id)?{ids:id}:{id})}
    catch(e){if(e instanceof ApiError && e.status===401)onlogout();throw e}
  }
  async function layout(data?:unknown){
    try{return await api(data?'PUT':'GET','/system/docker/layout',data)}
    catch(e){if(e instanceof ApiError&&e.status===401)onlogout();throw e}
  }
  async function networkAction(data:unknown){
    if(!manage||settings)throw new Error('Zugriff verweigert.');
    try{await api('POST','/system/docker/network',data)}
    catch(e){if(e instanceof ApiError&&e.status===401)onlogout();throw e}
  }
  let editID=$state('');
  async function containerAction(command:{action:string;id:string;name:string}){
    if (!manage || settings) throw new Error('Zugriff verweigert.');
    if(command.action==='duplicate'){editID=command.id;wizard='duplicate';return}
    if(command.action==='export'){
      const data=await api('GET','/system/docker/transfer?id='+encodeURIComponent(command.id));
      const a=document.createElement('a');
      a.download=command.name+'.nexos.json';
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return;
    }
    if (command.action==='edit'||command.action==='update'){preparing=command.action==='update';editID=command.id;wizard='manage';return}
    try{await api('POST','/system/docker/container',command)}
    catch(e){if(e instanceof ApiError && e.status===401)onlogout();throw e}
  }
  import { loadPlugin, pluginProps, PluginLoadError, PLUGIN_UNAUTHORIZED_EVENT, type NavItem } from './plugins';

  let { item, me, onlogout, settings = false }: { settings?: boolean; item: NavItem; me: Me; onlogout: () => void } = $props();

  let wizard = $state('');
  const manage = $derived(item.plugin === 'docker' && !item.state &&
    (me.isAdmin || (me.permissions.includes('docker.admin') && me.permissions.includes('docker.read'))));
  let phase = $state<'loading' | 'ready' | 'error'>('loading');
  let message = $state('');
  let attempt = $state(0);
  let host = $state<HTMLDivElement>();

  // Lädt das Paket und setzt das Element ein. Beim Wechsel der Seite oder beim Verlassen wird es entfernt.
  $effect(() => {
    const allow=manage && !settings;
    const it = item;
    const at = attempt;
    const isSettings = settings;
    const h = host;
    if (!h || it.state) return;
    let cancelled = false;
    // S2: Meldet das Element 401, endet die Sitzung im Kern wie bei jeder anderen Seite.
    const onUnauthorized = () => onlogout();
    h.addEventListener(PLUGIN_UNAUTHORIZED_EVENT, onUnauthorized);
    phase = 'loading';
    message = '';
    loadPlugin(it, at)
      .then(() => {
        if (cancelled) return;
        const el = document.createElement(it.element);
        Object.assign(el, pluginProps(it, { username: me.username, permissions: me.permissions }));
        if(it.plugin==='docker'&&!isSettings)Object.assign(el,{layout});
        if (allow) Object.assign(el,{containerAction,timerAction,groupAction,groupStatus,updateCheck,networkAction,manageList:()=>wizard='manage'});
        if (isSettings) Object.assign(el, { view: 'settings' });
        h.replaceChildren(el);
        phase = 'ready';
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        message = e instanceof PluginLoadError ? e.message : 'Die Seite konnte nicht angezeigt werden.';
        phase = 'error';
      });
    return () => {
      cancelled = true;
      h.removeEventListener(PLUGIN_UNAUTHORIZED_EVENT, onUnauthorized);
      h.replaceChildren();
    };
  });
</script>

{#if wizard && manage}
  <DockerWizard mode={wizard} {preparing} {editID} {onlogout} close={() => {wizard = ''; editID=''; preparing=false}} />
{:else}
<div class="titlebar">
  <div>
    <h1>{item.title}</h1>
  </div>
  {#if manage && !settings}
    <div class="actions">
      <button class="btn" onclick={() => wizard = 'catalog'}>App-Katalog</button>

      <button class="btn btn-primary" onclick={() => wizard = 'new'}>+ Container hinzufügen</button>
    </div>
  {/if}
</div>

{#if settings && manage}
  <DockerControl {onlogout} changed={() => attempt++} />
  {#if me.isAdmin}<DockerAppdata {onlogout} />{/if}
  <DockerSchedule {onlogout} />
{/if}

{#if item.state}
  <section class="panel panelbody" role="status">
    {#if item.state === 'deaktiviert'}
      <h2>Docker ist deaktiviert</h2>
      <p class="muted">Das Docker-Plugin ist installiert. Nach der Aktivierung ist dieser Bereich wieder verfügbar.</p>
    {:else if item.state === 'inkompatibel'}
      <h2>Docker-Plugin ist inkompatibel</h2>
      <p class="muted">Prüfe, ob die Versionen von NexOS und dem Docker-Plugin zusammenpassen.</p>
    {:else}
      <h2>Docker-Plugin konnte nicht geladen werden</h2>
      <p class="muted">Prüfe die Installation des Docker-Plugins.</p>
    {/if}
    {#if can(me, PERM.plugins)}<a href="#/extensions">Erweiterungen</a>{/if}
  </section>
{:else if phase === 'loading'}
  <p class="muted" role="status">Lädt …</p>
{:else if phase === 'error'}
  <div class="alert alert-error" role="alert">
    <p>Die Seite „{item.label}“ konnte nicht geladen werden.</p>
    <p>{message}</p>
  </div>
  <div><button class="btn" type="button" onclick={() => attempt++}>Erneut versuchen</button></div>
{/if}

{#if !item.state}
  <div class="plugin-host" bind:this={host} hidden={phase !== 'ready'}></div>
{/if}
{/if}
