<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import Flame from '@lucide/svelte/icons/flame'
  import TrendingUp from '@lucide/svelte/icons/trending-up'
  import Zap from '@lucide/svelte/icons/zap'
  import X from '@lucide/svelte/icons/x'
  import type { ColorId, Highlight, Lobby, Player, SlotIndex } from '../../shared/events.ts'
  import ColorBadge from './ColorBadge.svelte'
  import ColorIcon from './ColorIcon.svelte'
  import { ink } from './ink'
  import DuelCard from './DuelCard.svelte'
  import { shatter, type Shard } from './shatter'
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

  // A tapped color shatters right away, without waiting for the server
  interface Burst {
    id: number
    color: ColorId
    /** The server has emptied the slot */
    confirmed: boolean
    shards: Shard[]
  }
  let bursts = $state<[Burst | null, Burst | null]>([null, null])
  let burstId = 0

  // When each slot's color appeared on this screen
  const shownAt: [number | null, number | null] = [null, null]
  const seen: [ColorId | null, ColorId | null] = [null, null]

  $effect(() => {
    for (const slot of [0, 1] as const) {
      const color = slots[slot]
      if (color === seen[slot]) continue
      seen[slot] = color
      shownAt[slot] = null
      // Start the clock when the browser draws the color, not when the message arrives
      if (color) requestAnimationFrame((time) => (shownAt[slot] = time))
    }
  })

  // Tapped, but the server's answer has not arrived yet
  function pending(slot: SlotIndex) {
    const burst = bursts[slot]
    return burst && !burst.confirmed && slots[slot] === burst.color ? burst.color : null
  }

  // What a slot shows: nothing while its tapped color is waiting for the server
  const visible = (slot: SlotIndex) => (pending(slot) ? null : slots[slot])

  // Counts my own taps before the server does. It is the server's score again once it answers
  const score = (player: Player) =>
    player.score + ([0, 1] as const).filter((slot) => pending(slot) === player.color).length

  // A new color in a slot replaces whatever is left of the old one
  $effect(() => {
    for (const slot of [0, 1] as const) {
      const burst = bursts[slot]
      if (!burst) continue
      const current = slots[slot]
      if (!current) burst.confirmed = true
      else if (current !== burst.color || burst.confirmed) bursts[slot] = null
    }
  })

  function press(slot: SlotIndex, event: PointerEvent & { currentTarget: HTMLElement }) {
    const color = visible(slot)
    if (!color) return
    // The cracks start under the finger
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    const y = ((event.clientY - box.top) / box.height) * 100
    bursts[slot] = { id: ++burstId, color, confirmed: false, shards: shatter(x, y) }
    const since = shownAt[slot]
    socket.emit('game:press', slot, color, since === null ? null : Math.max(0, event.timeStamp - since))
    navigator.vibrate?.(15)
  }
</script>

<div class="game">
  <header>
    {#if lobby.duel}
      <strong class="time">{lobby.duel.number}/{lobby.duel.total}</strong>
      {#each lobby.duel.playerIds as id (id)}
        {const player = $derived(lobby.players.find((p) => p.id === id))}
        {#if player}
          <span class="chip">
            <ColorBadge color={find(player.color)} />
            {player.name}: {score(player)}
          </span>
        {/if}
      {/each}
    {:else if me?.playing}
      <strong class="time">{seconds}</strong>
      {#each contestants.length > 6 ? contestants.filter((p) => p.id === socket.id) : contestants as player (player.id)}
        <span class="chip">
          <ColorBadge color={find(player.color)} />
          {player.name}: {score(player)}
        </span>
      {/each}
    {/if}
    {#if isHost}<button class="end" aria-label="End game" onclick={onend}><X size={20} /></button>{/if}
  </header>

  {#if lobby.duel && (lobby.duel.stage !== 'live' || !me?.playing)}
    <!-- Over the middle of the screen for players, in place of the timer for a managing host -->
    <div class={['announce', me?.playing && 'floating']}>
      <DuelCard duel={lobby.duel} players={lobby.players} colors={lobby.colors} />
    </div>
  {/if}

  {#if me?.playing}
    {#each [0, 1] as const as slot (slot)}
      {const shown = $derived(find(visible(slot)))}
      <button
        class="slot"
        aria-label={shown?.name ?? 'Empty'}
        style:background={shown?.hex}
        style:color={shown && ink(shown.id)}
        onpointerdown={(e) => press(slot, e)}
      >
        {#if shown}<ColorIcon id={shown.id} size="min(45vw, 20dvh)" />{/if}
        {#if bursts[slot]}
          {#key bursts[slot].id}
            <span class="shards" aria-hidden="true">
              {#each bursts[slot].shards as shard, i (i)}
                <span
                  style:background="color-mix(in srgb, {find(bursts[slot].color)?.hex}, {shard.shade > 1 ? '#fff' : '#000'} {Math.abs(shard.shade - 1) * 70}%)"
                  style:clip-path={shard.clip}
                  style:transform-origin={shard.origin}
                  style:--x="{shard.x}%"
                  style:--y="{shard.y}%"
                  style:--turn="{shard.turn}deg"
                ></span>
              {/each}
            </span>
          {/key}
        {/if}
      </button>
    {/each}
  {:else}
    {#if !lobby.duel}
    <strong class="big-time" role="timer">{seconds}</strong>
    <!-- Keeps its height when empty, so the scoreboard doesn't jump -->
    <div class="highlight" role="status" hidden={lobby.duel !== null}>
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
    {/if}
    <ol class="players">
      {#each contestants.toSorted((a, b) => b.score - a.score) as player (player.id)}
        <li class="card">
          <ColorBadge color={find(player.color)} />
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

  .players {
    min-height: 0;
    overflow-y: auto;
  }

  .players .card {
    flex: none;
  }

  .floating {
    position: absolute;
    inset: 50% 1.5rem auto;
    z-index: 1;
    translate: 0 -50%;
    pointer-events: none;
  }

  .big-time {
    padding: 1rem 0 0;
    font-family: var(--display);
    font-size: 45vw;
    line-height: 1;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .highlight:not([hidden]) {
    display: grid;
    min-height: 4.5rem;
  }

  .highlight p {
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
    display: grid;
    place-items: center;
    min-height: 0;
    position: relative;
    flex: 1;
    border: 2px dashed var(--line);
    border-radius: 2rem;
    background: transparent;
    touch-action: none;
  }

  .slot:not([aria-label='Empty']) {
    border: 0;
  }
  .shards {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Each shard covers the whole slot and is clipped to its own shape */
  .shards span {
    position: absolute;
    inset: 0;
    border-radius: 2rem;
    animation: break 0.4s cubic-bezier(0.2, 0.6, 0.4, 1) forwards;
    will-change: transform, opacity;
  }

  @keyframes break {
    to {
      transform: translate(var(--x), var(--y)) rotate(var(--turn)) scale(0.7);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shards {
      display: none;
    }
  }
</style>
