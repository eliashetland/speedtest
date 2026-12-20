<!-- Whether people without the code can find the room in the list of open rooms -->
<script lang="ts">
  import Globe from '@lucide/svelte/icons/globe'
  import Lock from '@lucide/svelte/icons/lock'
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<button
  aria-label="Public room"
  aria-pressed={lobby.listed}
  disabled={!session.connected}
  onclick={() => session.setListed(!lobby.listed)}
>
  {#if lobby.listed}
    <Globe />
  {:else}
    <Lock />
  {/if}
</button>

<style>
  button {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: transparent;
  }
</style>
