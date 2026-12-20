<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import type { Lobby } from '../../../shared/events.ts'
  import ColorBadge from '../components/ColorBadge.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import Podium from '../components/Podium.svelte'
  import SoloTally from '../games/solo/SoloTally.svelte'
  import TeamScores from '../games/chaos/TeamScores.svelte'
  import { session } from '../lib/session.svelte'
  import { teamsOf } from '../lib/teams'

  let { lobby }: { lobby: Lobby } = $props()

  let teams = $derived(teamsOf(session.contestants, lobby.colors).toSorted((a, b) => b.score - a.score))
  let tie = $derived(teams.length > 1 && teams[0]!.score === teams[1]!.score)
  // In the podium a team stands where a player would
  let entries = $derived(
    teams.map((t) => ({ id: t.color.id, name: t.color.name, color: t.color.id, score: t.score, fastest: null })),
  )

  let ranked = $derived(session.contestants.toSorted((a, b) => b.score - a.score))
  // Solo lists everyone, with what they tapped. Otherwise those on the podium are left out
  let solo = $derived(lobby.gameType === 'solo')
  let listed = $derived(solo ? ranked : ranked.slice(3))
</script>

<main class="screen">
  <div class="corner">
    <LeaveButton />
  </div>
  <h2>{lobby.gameType === 'chaos' ? "Time's up!" : 'Game over'}</h2>
  {#if lobby.teams}
    {#if teams[0]}<h2>{tie ? "It's a tie!" : `${teams[0].color.name} team wins!`}</h2>{/if}
    <Podium players={entries} colors={lobby.colors} myId={session.me?.color ?? undefined} />
    <TeamScores {teams} />
  {:else}
    <Podium players={session.contestants} colors={lobby.colors} myId={session.me?.id} />
  {/if}

  <!-- Everyone who didn't make the podium -->
  {#if !lobby.teams && listed.length}
    <ol class="players">
      {#each listed as player (player.id)}
        <li class={["card", session.isMe(player.id) && "mine"]}>
          <span class="rank">{ranked.filter((p) => p.score > player.score).length + 1}</span>
          <ColorBadge color={session.colorOf(player.color)} />
          <span class="name">{player.name}{session.isMe(player.id) ? ' (you)' : ''}</span>
          {#if solo}<SoloTally tally={player.tally} mines={lobby.settings?.mines ?? false} />{/if}
          <strong class="score">{player.score}</strong>
        </li>
      {/each}
    </ol>
  {/if}

  <div class="actions">
    <ErrorMessage />
    {#if session.isHost && lobby.unevenTeams}
      <p class="muted">The teams are uneven now. Go back to the lobby to fix them.</p>
    {/if}
    {#if session.isHost}
      <button class="btn primary" disabled={!session.connected || !lobby.ready} onclick={() => session.start()}>
        Start over <RotateCcw size={20} />
      </button>
      <button class="btn secondary" disabled={!session.connected} onclick={() => session.end()}>
        Back to lobby <ArrowLeft size={20} />
      </button>
    {:else}
      <p class="muted">Waiting for the host…</p>
    {/if}
  </div>
</main>

<style>
  .corner {
    position: absolute;
    top: max(1rem, env(safe-area-inset-top));
    left: 0.75rem;
  }

  /* Room for the button above the headings */
  main {
    padding-top: max(4.5rem, calc(env(safe-area-inset-top) + 3.5rem));
  }

  .card.mine {
    font-weight: 800;
  }

  .rank {
    font-family: var(--display);
  }
</style>
