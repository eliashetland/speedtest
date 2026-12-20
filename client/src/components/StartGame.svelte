<!-- The host's last step: how long to play, and go -->
<script lang="ts">
  import Play from '@lucide/svelte/icons/play'
  import type { Lobby } from '../../../shared/events.ts'
  import BombSettings from '../games/bomb/BombSettings.svelte'
  import ChaosSettings from '../games/chaos/ChaosSettings.svelte'
  import ReflexSettings from '../games/reflex/ReflexSettings.svelte'
  import DuelSettings from '../games/duel/DuelSettings.svelte'
  import SoloSettings from '../games/solo/SoloSettings.svelte'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

{#if lobby.gameType === 'chaos'}
  <ChaosSettings {lobby} />
{:else if lobby.gameType === 'solo'}
  <SoloSettings />
{:else if lobby.gameType === 'duel'}
  <DuelSettings />
{:else if lobby.gameType === 'bomb'}
  <BombSettings />
{:else if lobby.gameType === 'reflex'}
  <ReflexSettings />
{/if}
<button class="btn primary" disabled={!session.connected || !lobby.ready || session.needsTeamChoice} onclick={() => session.start()}>
  Start game <Play size={20} />
</button>
