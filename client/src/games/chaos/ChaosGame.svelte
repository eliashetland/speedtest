<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import { teamsOf } from '../../lib/teams'
  import Board from '../common/Board.svelte'
  import { Countdown } from '../common/countdown.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import { Taps } from '../common/taps.svelte'
  import GameClock from './GameClock.svelte'
  import Highlights from './Highlights.svelte'
  import Race from './Race.svelte'
  import TeamScores from './TeamScores.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])

  const countdown = new Countdown()

  let teams = $derived(teamsOf(session.contestants, lobby.colors, (color) => taps.unconfirmed(color)))

  // In a big group there is only room for your own score
  let chips = $derived(
    session.contestants.length > 6 ? session.contestants.filter((p) => session.isMe(p.id)) : session.contestants,
  )

  // What races on a managing host's screen
  let runners = $derived(
    lobby.teams
      ? teams.map((t) => ({ id: t.color.id, color: t.color, name: t.members.map((p) => p.name).join(', '), score: t.score }))
      : session.contestants.map((p) => ({ id: p.id, color: session.colorOf(p.color), name: p.name, score: p.score })),
  )
</script>

<GameLayout>
  {#snippet header()}
    {#if session.me?.playing}
      <strong class="time">{countdown.seconds}</strong>
      {#each lobby.teams ? [] : chips as player (player.id)}
        <ScoreChip color={session.colorOf(player.color)} name={player.name} score={taps.score(player)} />
      {/each}
    {/if}
  {/snippet}

  {#if session.me?.playing}
    {#if lobby.teams}<TeamScores {teams} />{/if}
    <Board {taps} colors={lobby.colors} />
  {:else}
    <!-- On a big screen the time and the race are side by side -->
    <div class="manage">
      <GameClock seconds={countdown.seconds} duration={lobby.settings?.duration} />
      <div class="ranking">
        {#if !lobby.teams}<Highlights {lobby} />{/if}
        <Race {runners} />
      </div>
    </div>
  {/if}
</GameLayout>

<style>
  /* On a phone the two are simply part of the page */
  .manage,
  .ranking {
    display: contents;
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .manage {
      display: grid;
      flex: 1;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: minmax(0, 1fr);
      align-items: center;
      gap: 3rem;
      min-height: 0;
      padding: 0 2rem;
    }

    .ranking {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1rem;
      max-height: 100%;
      min-height: 0;
    }
  }
</style>
