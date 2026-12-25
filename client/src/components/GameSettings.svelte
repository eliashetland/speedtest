<!-- The extra rules for the chosen game. The host picks them, and everyone else sees what is picked -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'
  import BombSettings from '../games/bomb/BombSettings.svelte'
  import SettingsSummary from './SettingsSummary.svelte'
  import ChaosSettings from '../games/chaos/ChaosSettings.svelte'
  import DuelSettings from '../games/duel/DuelSettings.svelte'
  import ReflexSettings from '../games/reflex/ReflexSettings.svelte'
  import SoloSettings from '../games/solo/SoloSettings.svelte'
  import WantedSettings from '../games/wanted/WantedSettings.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  // Runs again whenever one of the host's choices changes
  $effect(() => {
    if (session.isHost) session.shareSettings()
  })
</script>

<!-- Last Man Standing has nothing to choose -->
{#if lobby.gameType !== 'last-standing'}
  <h3>Options</h3>
{/if}

{#if !session.isHost}
  <SettingsSummary {lobby} />
{:else if lobby.gameType === 'bomb'}
  <BombSettings {lobby} />
{:else}
  {#if lobby.gameType === 'chaos'}
    <ChaosSettings {lobby} />
  {:else if lobby.gameType === 'solo'}
    <SoloSettings />
  {:else if lobby.gameType === 'duel'}
    <DuelSettings />
  {:else if lobby.gameType === 'wanted'}
    <WantedSettings />
  {:else if lobby.gameType === 'reflex'}
    <ReflexSettings />
  {/if}
{/if}

<style>
  h3 {
    margin-bottom: -0.5rem; /* closer to the options than to what is above */
  }
</style>
