<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import Flame from '@lucide/svelte/icons/flame'
  import TrendingUp from '@lucide/svelte/icons/trending-up'
  import Zap from '@lucide/svelte/icons/zap'
  import X from '@lucide/svelte/icons/x'
  import type { ColorId, Highlight, Lobby, SlotIndex } from '../../shared/events.ts'
  import { socket } from './socket'

  interface Props {
    lobby: Lobby
    timeLeft: number
    isHost: boolean
    onend: () => void
  }
  let { lobby, timeLeft, isHost, onend }: Props = $props()

  let now = $state(performance.now())
  // Counts down from the server's remaining time, so phone clocks don't matter
  let deadline = $derived(performance.now() + timeLeft)
  let seconds = $derived(Math.max(0, Math.ceil((deadline - now) / 1000)))
  let me = $derived(lobby.players.find((p) => p.id === socket.id))
  let slots = $derived(me?.slots ?? [null, null])
  let contestants = $derived(lobby.players.filter((p) => p.playing))

  $effect(() => {
    const interval = setInterval(() => (now = performance.now()), 100)
    return () => clearInterval(interval)
  })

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

  const icons = { streak: Flame, comeback: TrendingUp, lead: Crown }

  function describe(h: Highlight) {
    if (h.kind === 'streak') return `On fire! ${h.count} in a row`
    return h.kind === 'comeback' ? 'What a comeback!' : 'New leader!'
  }

  const find = (id: ColorId | null) => lobby.colors.find((c) => c.id === id)

  function press(slot: SlotIndex) {
    const color = slots[slot]
    if (color) socket.emit('game:press', slot, color)
  }
</script>

<div class="game">
  <header>
    {#if me?.playing}<strong class="time">{seconds}</strong>{/if}
    {#if me?.playing}
      {#each contestants as player (player.id)}
        <span class="chip">
          <span class="swatch" style:background={find(player.color)?.hex}></span>
          {player.name}: {player.score}
        </span>
      {/each}
    {/if}
    {#if isHost}<button class="end" aria-label="End game" onclick={onend}><X size={20} /></button>{/if}
  </header>

  {#if me?.playing}
    {#each [0, 1] as const as slot (slot)}
      <button
        class="slot"
        aria-label={find(slots[slot])?.name ?? 'Empty'}
        style:background={find(slots[slot])?.hex}
        onpointerdown={() => press(slot)}
      ></button>
    {/each}
  {:else}
    <strong class="big-time" role="timer">{seconds}</strong>
    <!-- Keeps its height when empty, so the scoreboard doesn't jump -->
    <div class="highlight" role="status">
      {#if moment}
        {const player = $derived(lobby.players.find((p) => p.id === moment?.playerId))}
        {const Icon = $derived(icons[moment.kind])}
        {#key moment.id}
          <p style:background={find(player?.color ?? null)?.hex}>
            <Icon size={28} />
            <span><strong>{player?.name}</strong> {describe(moment)}</span>
          </p>
        {/key}
      {/if}
    </div>
    <ol class="players">
      {#each contestants.toSorted((a, b) => b.score - a.score) as player (player.id)}
        <li class="card">
          <span class="swatch" style:background={find(player.color)?.hex}></span>
          <span class="name">{player.name}</span>
          {#if player.fastest !== null}
            <small class="muted"><Zap size={12} /> {(player.fastest / 1000).toFixed(2)}s</small>
          {/if}
          <strong class="score">{player.score}</strong>
        </li>
      {/each}
    </ol>
  {/if}
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: max(0.75rem, env(safe-area-inset-top)) 0.75rem max(0.75rem, env(safe-area-inset-bottom));
    background: var(--bg);
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .time {
    min-width: 2.2em;
    font-family: var(--display);
    font-size: 1.75rem;
  }

  .big-time {
    padding: 1rem 0 0;
    font-family: var(--display);
    font-size: 45vw;
    line-height: 1;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .highlight {
    display: grid;
    min-height: 4.5rem;
  }

  .highlight p {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    border-radius: 1rem;
    /* Readable on every player color */
    color: var(--bg);
    font-size: 1.125rem;
    animation: pop 0.3s ease-out;
  }

  @keyframes pop {
    from {
      transform: scale(0.6);
      opacity: 0;
    }
  }

  .chip {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.6rem;
    border-radius: 2rem;
    background: var(--surface);
    font-size: 0.875rem;
  }

  .end {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    margin-left: auto;
    border: 0;
    border-radius: 50%;
    background: var(--surface);
  }

  .slot {
    flex: 1;
    border: 2px dashed var(--line);
    border-radius: 2rem;
    background: transparent;
    touch-action: none;
  }

  .slot:not([aria-label='Empty']) {
    border: 0;
  }
</style>
