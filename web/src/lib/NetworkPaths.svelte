<script lang="ts">
  let {share,nfs=false}:{share:string;nfs?:boolean}=$props();
  const host=location.hostname, slash=String.fromCharCode(92);
  const paths=$derived(nfs?[['NFS',host+':/'+share]]:[
    ['Windows',slash+slash+host+slash+share],
    ['macOS','smb://'+host+'/'+share],
    ['Linux','//'+host+'/'+share]
  ]);
  let copied=$state('');
  async function copy(input:HTMLInputElement){
    try{await navigator.clipboard.writeText(input.value);copied=input.value}
    catch{input.focus();input.select();copied=document.execCommand('copy')?input.value:''}
  }
</script>
{#each paths as [label,path]}
  {@const done=copied===path}
  <div class="path">
    <span>{label}</span>
    <input class="input" aria-label={label+'-Pfad'} readonly value={path} onfocus={e=>e.currentTarget.select()}/>
    <button class="btn" type="button" aria-label={label+'-Pfad kopieren'} title={done?'Kopiert':'Kopieren'} onclick={e=>copy(e.currentTarget.previousElementSibling as HTMLInputElement)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        {#if done}<path d="M4 12l5 5L20 6"/>{:else}<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>{/if}
      </svg>
    </button>
  </div>
{/each}
<style>
  .path{display:grid;grid-template-columns:68px minmax(0,1fr) auto;align-items:center;gap:6px;font-size:13px;margin:6px 0}
  input{min-width:0;width:100%;font-family:monospace}
</style>
