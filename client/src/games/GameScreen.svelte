<!-- Shows whichever game the room is playing -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import ChaosGame from './chaos/ChaosGame.svelte'
  import DuelGame from './duel/DuelGame.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

{#if lobby.gameType === 'chaos'}
  <ChaosGame {lobby} />
{:else}
  <DuelGame {lobby} />
{/if}
