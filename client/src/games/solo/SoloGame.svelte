<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import SoloStage from './SoloStage.svelte'
  import SoloTally from './SoloTally.svelte'
  import Board from '../common/Board.svelte'
  import { Countdown } from '../common/countdown.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import Standings from '../common/Standings.svelte'
  import { Taps } from '../common/taps.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])
  const countdown = new Countdown()

  let player = $derived(lobby.players.find((p) => p.id === lobby.solo?.playerId))
  let myTurn = $derived(session.isMe(lobby.solo?.playerId ?? ''))
  let live = $derived(lobby.solo?.stage === 'live')

  // Before a new round, once there is something to show. Only for players: a managing host
  // has the ranking beside the stage
  let standings = $derived(session.me?.playing && lobby.solo?.stage === 'ready' && session.contestants.some((p) => p.score > 0))
</script>

<GameLayout>
  {#snippet header()}
    {#if lobby.solo && player}
      <!-- A managing host has all of this large on the stage instead -->
      {#if session.me?.playing}
        <strong class="time">{countdown.seconds}</strong>
        <ScoreChip color={session.colorOf(player.color)} name={player.name} score={taps.soloScore(player)} rolling />
        <SoloTally tally={player.tally} mines={!!lobby.settings?.mines} />
      {/if}
      <span class="muted">{lobby.solo.number}/{lobby.solo.total}</span>
    {/if}
  {/snippet}

  <!-- Over the middle of the screen for players. A managing host has the stage instead -->
  {#if player && !live && session.me?.playing}
    <div class={['announce', !standings && 'floating']}>
      <div class="turn" role="status">
        <ColorBadge color={session.colorOf(player.color)} />
        <strong>{myTurn ? 'Your turn!' : `Next: ${player.name}`}</strong>
        <strong class="count">{countdown.seconds}</strong>
      </div>
    </div>
  {/if}

  {#if standings}
    <Standings />
  {:else if session.me?.playing}
    <Board {taps} colors={lobby.colors} mineColor={session.colorOf(lobby.solo?.mineColor ?? null)} />
  {:else}
    <div class="host-view">
      {#if player}
        <SoloStage {player} {live} seconds={countdown.seconds} />
      {/if}
      <Scoreboard rolling currentId={player?.id} playing={live} />
    </div>
  {/if}
</GameLayout>

<style>
  .floating {
    position: absolute;
    inset: 50% 1.5rem auto;
    z-index: 1;
    translate: 0 -50%;
    pointer-events: none;
  }

  .turn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 1.5rem 1rem;
    border-radius: 1.5rem;
    background: var(--surface);
    font-family: var(--display);
    font-size: 1.25rem;
    text-align: center;
  }

  .count {
    font-size: 4rem;
    line-height: 1;
  }
</style>
