<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import Board from '../common/Board.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import { Taps } from '../common/taps.svelte'
  import DuelCard from './DuelCard.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])
</script>

<GameLayout>
  {#snippet header()}
    {#if lobby.duel}
      <strong class="time">{lobby.duel.number}/{lobby.duel.total}</strong>
      {#each lobby.duel.playerIds as id (id)}
        {const player = $derived(lobby.players.find((p) => p.id === id))}
        {#if player}
          <ScoreChip color={session.colorOf(player.color)} name={player.name} score={taps.score(player)} />
        {/if}
      {/each}
    {/if}
  {/snippet}

  <!-- Over the middle of the screen for players, above the scoreboard for a managing host -->
  {#if lobby.duel && (lobby.duel.stage !== 'live' || !session.me?.playing)}
    <div class={['announce', session.me?.playing && 'floating']}>
      <DuelCard duel={lobby.duel} players={lobby.players} colors={lobby.colors} />
    </div>
  {/if}

  {#if session.me?.playing}
    <Board {taps} colors={lobby.colors} />
  {:else}
    <Scoreboard />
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
</style>
