<script lang="ts">
  import type { Me } from '../lib/api';
  import Router from './Router.svelte';

  let { me, onunauthorized }: { me: Me; onunauthorized: () => void } = $props();
</script>

<!-- Einstellungen: weitere Abschnitte kommen später dazu. -->
<Router {me} {onunauthorized} />
