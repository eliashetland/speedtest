<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import type { Lobby } from '../../../shared/events.ts'
  import ColorBadge from '../components/ColorBadge.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import Podium from '../components/Podium.svelte'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let ranked = $derived(session.contestants.toSorted((a, b) => b.score - a.score))
</script>

<main class="screen">
  <h2>{lobby.gameType === 'chaos' ? "Time's up!" : 'Game over'}</h2>
  <Podium players={session.contestants} colors={lobby.colors} myId={session.me?.id} />

  <!-- Everyone who didn't make the podium -->
  {#if ranked.length > 3}
    <ol class="players">
      {#each ranked.slice(3) as player (player.id)}
        <li class={["card", session.isMe(player.id) && "mine"]}>
          <span class="rank">{ranked.filter((p) => p.score > player.score).length + 1}</span>
          <ColorBadge color={session.colorOf(player.color)} />
          <span class="name">{player.name}{session.isMe(player.id) ? ' (you)' : ''}</span>
          <strong class="score">{player.score}</strong>
        </li>
      {/each}
    </ol>
  {/if}

  <div class="actions">
    <ErrorMessage />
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
    <LeaveButton />
  </div>
</main>

<style>
  .card.mine {
    font-weight: 800;
  }

  .rank {
    font-family: var(--display);
  }
</style>
