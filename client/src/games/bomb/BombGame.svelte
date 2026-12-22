<script lang="ts">
  import BombIcon from '@lucide/svelte/icons/bomb'
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'
  import GameLayout from '../common/GameLayout.svelte'
  import BombStage from './BombStage.svelte'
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

  {#if !session.me?.playing || isOut}
    <!-- A host who only manages, and anyone out, has nothing to tap: the ring gets the screen -->
    <BombStage {lobby} />
  {:else}
    <!-- Everyone sees the ring in the upper half, so a host needs no screen of their own. The
         lower half is for whoever holds the bomb. In targeted mode it has the targets, and
         tapping the bomb itself sends it to someone at random -->
    <div class="halves">
      <div class="stage"><BombStage {lobby} compact /></div>
      {#if bomb.stage === 'live' && holding}
        {#if bomb.mode === 'targeted'}
          <Targets players={alive.filter((p) => !session.isMe(p.id))} onpick={pass} />
        {:else}
          <button class="half bomb" aria-label={bomb.mode === 'order' ? 'Pass the bomb' : 'Pass the bomb to someone at random'} onpointerdown={() => pass(null)}>
            <BombIcon size="min(45vw, 20dvh)" />
          </button>
        {/if}
      {:else}
        <div class="half empty" role="status">
          {#if bomb.stage === 'live' && holder}
            <ColorBadge color={session.colorOf(holder.color)} />
            <strong>{holder.name} has the bomb</strong>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</GameLayout>

<style>
  .halves {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.75rem;
    min-height: 0;
  }

  .half {
    display: grid;
    flex: 1;
    place-items: center;
    min-height: 0;
    border-radius: 2rem;
  }

  /* The ring fills it, so it has a size of its own to place the players in */
  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
  }

  .bomb {
    border: 0;
    background: #ff5c5c;
    color: var(--bg);
    touch-action: none;
    animation: throb 0.5s ease-in-out infinite alternate;
  }

  .empty {
    align-content: center;
    justify-items: center;
    gap: 0.75rem;
    border: 2px dashed var(--line);
    font-family: var(--display);
    text-align: center;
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
