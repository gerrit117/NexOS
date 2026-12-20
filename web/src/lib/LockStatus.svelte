<script lang="ts">
  let { open, device }:{open:boolean;device:string}=$props();
  let active=$state(false),hover=$state(false),keyboard=$state(false);
  const label=$derived(open?'LUKS entsperrt':'LUKS gesperrt');
  function hide(){active=hover=keyboard=false}
</script>

<span class="lock">
  <button type="button" class:open aria-label={label+' · '+device}
    onmouseenter={()=>hover=true} onmouseleave={()=>hover=false}
    onfocus={e=>keyboard=e.currentTarget.matches(':focus-visible')}
    onblur={hide} onkeydown={e=>{if(e.key==='Escape')hide()}}
    onclick={()=>{if(active)hide();else active=true}}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="12" rx="3"/>
      <path d={open?'M7 10V6a4 4 0 0 1 8 0':'M7 10V7a5 5 0 0 1 10 0v3'}/>
      <path d="M12 15v2"/>
    </svg>
  </button>
  {#if active||hover||keyboard}<span role="tooltip">{label}</span>{/if}
</span>
<style>
  .lock{position:relative;display:inline-flex;flex:none}
  button{display:grid;place-items:center;background:var(--nx-side);color:var(--nx-ink);border:0;border-radius:10px;width:40px;height:40px;cursor:help}
  .open{color:var(--nx-accent);background:var(--nx-soft)}
  [role=tooltip]{position:absolute;top:50%;transform:translateY(-50%);right:calc(100% + 8px);white-space:nowrap;z-index:3;pointer-events:none;background:var(--nx-ink);color:var(--nx-panel);border-radius:7px;padding:7px 10px;font-size:.84rem}
</style>
