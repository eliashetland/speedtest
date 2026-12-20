<!-- Shows whichever game the room is playing -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import ChaosGame from './chaos/ChaosGame.svelte'
  import DuelGame from './duel/DuelGame.svelte'
  import LastStandingGame from './last-standing/LastStandingGame.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

{#if lobby.gameType === 'chaos'}
  <ChaosGame {lobby} />
{:else if lobby.gameType === 'duel'}
  <DuelGame {lobby} />
{:else}
  <LastStandingGame {lobby} />
{/if}
