<!-- Pop-up callouts for a managing host -->
<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import Flame from '@lucide/svelte/icons/flame'
  import TrendingUp from '@lucide/svelte/icons/trending-up'
  import type { Highlight, Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'

  let { lobby }: { lobby: Lobby } = $props()

  const icons = { streak: Flame, comeback: TrendingUp, lead: Crown }

  function describe(h: Highlight) {
    if (h.kind === 'streak') return `On fire! ${h.count} in a row`
    return h.kind === 'comeback' ? 'What a comeback!' : 'New leader!'
  }

  // The id restarts the pop animation when a new highlight replaces the old one
  let moment = $state<(Highlight & { id: number }) | null>(null)

  $effect(() => {
    // Each message stays readable for MIN_MS. Only the most important newer one waits.
    const MIN_MS = 2000
    const priority = { lead: 0, streak: 1, comeback: 2 }
    let id = 0
    let shownAt = -MIN_MS
    let pending: Highlight | null = null
    let next: ReturnType<typeof setTimeout> | undefined
    let hide: ReturnType<typeof setTimeout>

    const display = (h: Highlight) => {
      clearTimeout(hide)
      shownAt = performance.now()
      moment = { ...h, id: ++id }
      hide = setTimeout(() => (moment = null), 3000)
    }
    const receive = (h: Highlight) => {
      if (!pending || priority[h.kind] >= priority[pending.kind]) pending = h
      next ??= setTimeout(() => {
        next = undefined
        if (pending) display(pending)
        pending = null
      }, Math.max(0, shownAt + MIN_MS - performance.now()))
    }
    socket.on('game:highlight', receive)
    return () => {
      clearTimeout(next)
      clearTimeout(hide)
      socket.off('game:highlight', receive)
    }
  })
</script>

<!-- Keeps its height when empty, so the scoreboard doesn't jump -->
<div class="highlight" role="status">
  {#if moment}
    {const player = $derived(lobby.players.find((p) => p.id === moment?.playerId))}
    {const Icon = $derived(icons[moment.kind])}
    {#key moment.id}
      <p style:background={session.colorOf(player?.color ?? null)?.hex}>
        <Icon size={28} />
        <span><strong>{player?.name}</strong> {describe(moment)}</span>
      </p>
    {/key}
  {/if}
</div>

<style>
  .highlight {
    display: grid;
    min-height: 4.5rem;
  }

  p {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    border-radius: 1rem;
    /* Readable on light and dark player colors */
    color: #fff;
    text-shadow: 0 0 4px #000, 0 0 2px #000;
    font-size: 1.125rem;
    animation: pop 0.3s ease-out;
  }

  @keyframes pop {
    from {
      transform: scale(0.6);
      opacity: 0;
    }
  }
</style>
