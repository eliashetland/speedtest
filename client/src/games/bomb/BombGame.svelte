<script lang="ts">
  import BombIcon from '@lucide/svelte/icons/bomb'
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'
  import GameLayout from '../common/GameLayout.svelte'
  import Standings from '../common/Standings.svelte'
  import RoundCard from '../common/RoundCard.svelte'
  import BombStage from './BombStage.svelte'
  import Explosion from './Explosion.svelte'
  import Lives from './Lives.svelte'
  import Targets from './Targets.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let bomb = $derived(lobby.bomb!)
  let alive = $derived(lobby.players.filter((p) => bomb.aliveIds.includes(p.id)))
  let holder = $derived(lobby.players.find((p) => p.id === bomb.holderId))
  let isOut = $derived(session.me?.playing && !bomb.aliveIds.includes(session.me.id))

  // The handover I have already answered, so the bomb leaves my screen right away
  let answered = $state(0)
  let holding = $derived(holder !== undefined && session.isMe(holder.id) && answered !== bomb.passes)

  // Before each new round but the first. Only for players: a managing host stays on the ring
  let standings = $derived(session.me?.playing && bomb.stage === 'ready' && bomb.round > 1)

  $effect(() => {
    if (holding) navigator.vibrate?.([80, 40, 80])
  })

  function pass(targetId: string | null) {
    answered = bomb.passes
    socket.emit('bomb:pass', bomb.passes, targetId)
  }
</script>

<GameLayout>
  <!-- Who is still in -->
  {#snippet header()}
    {#each alive as player (player.id)}
      <ColorBadge color={session.colorOf(player.color)} />
    {/each}
    {#if isOut}
      <span class="muted">You're out</span>
    {:else if session.me?.playing}
      <Lives left={bomb.lives[session.me.id] ?? 0} of={bomb.maxLives} />
    {/if}
  {/snippet}

  <!-- It went off in my hands -->
  {#if bomb.stage === 'out' && bomb.outId && session.isMe(bomb.outId)}
    <Explosion />
  {/if}

  {#if standings}
    <RoundCard {lobby} survival={bomb} />
    <!-- Lives rather than points: the last one standing wins -->
    <Standings points={false} then={(a, b) => (bomb.lives[b.id] ?? 0) - (bomb.lives[a.id] ?? 0)}>
      {#snippet detail(player)}
        {#if !bomb.aliveIds.includes(player.id)}
          <span class="muted">Out</span>
        {:else}
          <Lives left={bomb.lives[player.id] ?? 0} of={bomb.maxLives} />
        {/if}
      {/snippet}
    </Standings>
  {:else if !session.me?.playing}
    <BombStage {lobby} />
  {:else if bomb.stage !== 'live'}
    <div class="middle">
      <RoundCard {lobby} survival={bomb} />
    </div>
  {:else if holding}
    <!-- The bomb takes one half, and in targeted mode the targets take the other -->
    <div class={['halves', bomb.slot === 1 && 'flipped']}>
      {#if bomb.mode === 'order'}
        <button class="half bomb" aria-label="Pass the bomb" onpointerdown={() => pass(null)}>
          <BombIcon size="min(45vw, 20dvh)" />
        </button>
        <div class="half empty"></div>
      {:else}
        <div class="half bomb" role="img" aria-label="You have the bomb">
          <BombIcon size="min(45vw, 20dvh)" />
        </div>
        <Targets players={alive.filter((p) => !session.isMe(p.id))} onpick={pass} />
      {/if}
    </div>
  {:else}
    <div class="middle" role="status">
      {#if holder && !session.isMe(holder.id)}
        <ColorBadge color={session.colorOf(holder.color)} />
        <strong>{holder.name} has the bomb</strong>
      {/if}
    </div>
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
    place-items: center;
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
