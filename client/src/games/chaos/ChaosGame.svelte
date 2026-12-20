<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import { teamsOf } from '../../lib/teams'
  import Board from '../common/Board.svelte'
  import { Countdown } from '../common/countdown.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import { Taps } from '../common/taps.svelte'
  import Highlights from './Highlights.svelte'
  import TeamScores from './TeamScores.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])

  const countdown = new Countdown()

  let teams = $derived(teamsOf(session.contestants, lobby.colors, (color) => taps.unconfirmed(color)))

  // In a big group there is only room for your own score
  let chips = $derived(
    session.contestants.length > 6 ? session.contestants.filter((p) => session.isMe(p.id)) : session.contestants,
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
    <strong class="big-time" role="timer">{countdown.seconds}</strong>
    {#if lobby.teams}
      <TeamScores {teams} />
    {:else}
      <Highlights {lobby} />
      <Scoreboard />
    {/if}
  {/if}
</GameLayout>

<style>
  .big-time {
    padding: 1rem 0 0;
    font-family: var(--display);
    font-size: 45vw;
    line-height: 1;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
</style>
