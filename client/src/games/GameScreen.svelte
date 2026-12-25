<!-- Shows whichever game the room is playing -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import BombGame from './bomb/BombGame.svelte'
  import ChaosGame from './chaos/ChaosGame.svelte'
  import DuelGame from './duel/DuelGame.svelte'
  import LastStandingGame from './last-standing/LastStandingGame.svelte'
  import ReflexGame from './reflex/ReflexGame.svelte'

  import SoloGame from './solo/SoloGame.svelte'
  import WantedGame from './wanted/WantedGame.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

{#if lobby.gameType === 'chaos'}
  <ChaosGame {lobby} />
{:else if lobby.gameType === 'solo'}
  <SoloGame {lobby} />
{:else if lobby.gameType === 'duel'}
  <DuelGame {lobby} />
{:else if lobby.gameType === 'last-standing'}
  <LastStandingGame {lobby} />
{:else if lobby.gameType === 'wanted'}
  <WantedGame {lobby} />
{:else if lobby.gameType === 'bomb'}
  <BombGame {lobby} />
{:else}
  <ReflexGame {lobby} />
{/if}
