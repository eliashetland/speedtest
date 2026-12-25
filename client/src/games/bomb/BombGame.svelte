<script lang="ts">
  import BombIcon from '@lucide/svelte/icons/bomb'
  import { onDestroy } from 'svelte'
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

  // Targeted mode: tapping without the bomb locks the buttons, so there is no use in spamming
  const COOLDOWN_MS = 1000
  let locked = $state(false)
  let cooldown: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(cooldown))

  function pick(targetId: string | null) {
    if (locked) return
    if (holding) return pass(targetId)
    locked = true
    navigator.vibrate?.(200)
    cooldown = setTimeout(() => (locked = false), COOLDOWN_MS)
  }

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
         lower half is for whoever holds the bomb. In targeted mode it always has the buttons,
         scrambled on each pass, so they can't be aimed at ahead of time -->
    <div class="halves">
      <div class="stage"><BombStage {lobby} compact /></div>
      {#if bomb.mode === 'targeted'}
        <Targets players={alive.filter((p) => !session.isMe(p.id))} passes={bomb.passes} {holding} {locked} cooldownMs={COOLDOWN_MS} onpick={pick} />
      {:else if bomb.stage === 'live' && holding}
        <button class="half bomb" aria-label="Pass the bomb" onpointerdown={() => pass(null)}>
          <BombIcon size="min(45vw, 20dvh)" />
        </button>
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
