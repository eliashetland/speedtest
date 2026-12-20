<script lang="ts">
  import { session } from '../lib/session.svelte'
</script>

{#if session.error}<p class="alert" role="alert">{session.error}</p>{/if}
