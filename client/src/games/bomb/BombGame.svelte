<script lang="ts">
  import BombIcon from '@lucide/svelte/icons/bomb'
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'
  import GameLayout from '../common/GameLayout.svelte'
  import RoundCard from '../common/RoundCard.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import Targets from './Targets.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let bomb = $derived(lobby.bomb!)
  let alive = $derived(lobby.players.filter((p) => bomb.aliveIds.includes(p.id)))
  let holder = $derived(lobby.players.find((p) => p.id === bomb.holderId))
  let isOut = $derived(session.me?.playing && !bomb.aliveIds.includes(session.me.id))

  // The handover I have already answered, so the bomb leaves my screen right away
  let answered = $state(0)
  // The bomb is on this screen, whoever's it is
  let holding = $derived(bomb.phoneId !== null && session.isMe(bomb.phoneId) && answered !== bomb.passes)
  // On someone else's phone, it has to say whose it is
  let theirs = $derived(holder && !session.isMe(holder.id) ? holder : undefined)

  $effect(() => {
    if (holding) navigator.vibrate?.([80, 40, 80])
  })

  function pass(targetId: string | null) {
    answered = bomb.passes
    socket.emit('bomb:pass', bomb.passes, targetId)
  }
</script>

{#snippet face()}
  <BombIcon size="min(45vw, 20dvh)" />
  {#if theirs}
    <span class="whose">
      <ColorBadge color={session.colorOf(theirs.color)} />
      {theirs.name}
    </span>
  {/if}
{/snippet}

<GameLayout>
  <!-- Who is still in -->
  {#snippet header()}
    <strong class="time">{alive.length}</strong>
    {#each alive as player (player.id)}
      <ColorBadge color={session.colorOf(player.color)} />
    {/each}
    {#if isOut}<span class="muted">You're out</span>{/if}
  {/snippet}

  {#if bomb.stage !== 'live'}
    <div class="middle">
      <RoundCard {lobby} survival={bomb} />
    </div>
    {#if !session.me?.playing}<Scoreboard />{/if}
  {:else if holding}
    <!-- The bomb takes one half, and in targeted mode the targets take the other -->
    <div class={['halves', bomb.slot === 1 && 'flipped']}>
      {#if bomb.mode === 'order'}
        <button class="half bomb" aria-label="Pass the bomb" onpointerdown={() => pass(null)}>
          {@render face()}
        </button>
        <div class="half empty"></div>
      {:else}
        <div class="half bomb">
          {@render face()}
        </div>
        <Targets players={alive.filter((p) => p.id !== bomb.holderId)} onpick={pass} />
      {/if}
    </div>
  {:else}
    <div class="middle" role="status">
      {#if holder}
        <ColorBadge color={session.colorOf(holder.color)} />
        <strong>{session.isMe(holder.id) ? 'You have' : `${holder.name} has`} the bomb</strong>
      {/if}
    </div>
    {#if !session.me?.playing}<Scoreboard />{/if}
  {/if}
</GameLayout>

<style>
  .middle {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    font-family: var(--display);
    text-align: center;
  }

  .halves {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.75rem;
    min-height: 0;
  }

  .flipped {
    flex-direction: column-reverse;
  }

  .half {
    display: grid;
    flex: 1;
    place-content: center;
    justify-items: center;
    gap: 0.5rem;
    min-height: 0;
    border-radius: 2rem;
  }

  .bomb {
    border: 0;
    background: #ff5c5c;
    color: var(--bg);
    touch-action: none;
    animation: throb 0.5s ease-in-out infinite alternate;
  }

  .whose {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--display);
    font-size: 1.5rem;
  }

  .empty {
    border: 2px dashed var(--line);
  }

  @keyframes throb {
    to {
      filter: brightness(1.35);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bomb {
      animation: none;
    }
  }
</style>
