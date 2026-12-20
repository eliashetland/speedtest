<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import Board from '../common/Board.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import Standings from '../common/Standings.svelte'
  import { Taps } from '../common/taps.svelte'
  import DuelArena from './DuelArena.svelte'
  import DuelCard from './DuelCard.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])

  // Before a new round, once there is something to show. Only for players: a managing host
  // stays on the arena
  let standings = $derived(session.me?.playing && lobby.duel?.stage === 'ready' && session.contestants.some((p) => p.score > 0))
</script>

<GameLayout>
  {#snippet header()}
    {#if lobby.duel}
      <strong class="time">{lobby.duel.place ? 'Tie-break' : `${lobby.duel.number}/${lobby.duel.total}`}</strong>
      <!-- A managing host has them large in the arena -->
      {#each session.me?.playing ? lobby.duel.playerIds : [] as id (id)}
        {const player = $derived(lobby.players.find((p) => p.id === id))}
        {#if player}
          <ScoreChip color={session.colorOf(player.color)} name={player.name} score={lobby.duel.place ? player.score : taps.score(player)} />
        {/if}
      {/each}
    {/if}
  {/snippet}

  <!-- Over the middle of the screen. A managing host has the arena instead -->
  {#if lobby.duel && session.me?.playing && lobby.duel.stage !== 'live'}
    <div class={['announce', !standings && 'floating']}>
      <DuelCard duel={lobby.duel} players={lobby.players} colors={lobby.colors} />
    </div>
  {/if}

  {#if standings}
    <Standings />
  {:else if session.me?.playing}
    <Board {taps} colors={lobby.colors} />
  {:else if lobby.duel}
    <div class="host-view">
      <DuelArena {lobby} duel={lobby.duel} />
      <Scoreboard rolling playing={lobby.duel.stage === 'live'} />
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
</style>
