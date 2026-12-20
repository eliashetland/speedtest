<!-- The extra rules for the chosen game. The host picks them, and only some are shown to others -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'
  import BombSettings from '../games/bomb/BombSettings.svelte'
  import ChaosSettings from '../games/chaos/ChaosSettings.svelte'
  import DuelSettings from '../games/duel/DuelSettings.svelte'
  import ReflexSettings from '../games/reflex/ReflexSettings.svelte'
  import SoloSettings from '../games/solo/SoloSettings.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

{#if lobby.gameType === 'bomb'}
  <BombSettings {lobby} />
{:else if session.isHost}
  {#if lobby.gameType === 'chaos'}
    <ChaosSettings {lobby} />
  {:else if lobby.gameType === 'solo'}
    <SoloSettings />
  {:else if lobby.gameType === 'duel'}
    <DuelSettings />
  {:else if lobby.gameType === 'reflex'}
    <ReflexSettings />
  {/if}
{/if}
