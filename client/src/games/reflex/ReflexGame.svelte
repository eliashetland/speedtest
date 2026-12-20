<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'
  import GameLayout from '../common/GameLayout.svelte'
  import Standings from '../common/Standings.svelte'
  import Fastest from './Fastest.svelte'
  import SignalLight from './SignalLight.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let reflex = $derived(lobby.reflex!)
  let green = $derived(reflex.stage === 'go')

  /** When this screen turned green */
  let greenAt: number | null = null
  /** My tap, and which round it was for */
  let mine = $state<{ round: number; ms: number | null } | null>(null)
  let answer = $derived(mine?.round === reflex.round ? mine : null)

  $effect(() => {
    greenAt = null
    // Start the clock when the browser draws green, not when the message arrives
    if (green) requestAnimationFrame(() => (greenAt = performance.now()))
  })

  function tap(event: PointerEvent) {
    if (answer) return
    const ms = green && greenAt !== null ? Math.max(0, event.timeStamp - greenAt) : null
    mine = { round: reflex.round, ms }
    socket.emit('reflex:tap', reflex.round, ms)
    navigator.vibrate?.(15)
  }
</script>

<GameLayout>
  {#snippet header()}
    <strong class="time">{reflex.round}/{reflex.total}</strong>
    <!-- The standings count the new points up, so the total isn't given away here -->
    {#if session.me?.playing && reflex.stage !== 'result'}<span>Points: {session.me.score}</span>{/if}
  {/snippet}

  {#if reflex.stage === 'result'}
    {#if !session.me?.playing}<Fastest {lobby} />{/if}
    <Standings gained={(id) => reflex.points[id] ?? 0}>
      {#snippet detail(player)}
        {const time = $derived(reflex.times[player.id])}
        <span>{time === undefined ? 'No tap' : time === null ? 'Too early' : `${(time / 1000).toFixed(3)}s`}</span>
        <span class="muted">+{reflex.points[player.id] ?? 0}</span>
      {/snippet}
    </Standings>
  {:else if session.me?.playing}
    <button class={['pad', green && !answer && 'green', answer?.ms === null && 'early']} onpointerdown={tap}>
      {#if !answer}
        {green ? 'TAP!' : 'Wait for green…'}
      {:else if answer.ms === null}
        Too early!
      {:else}
        {(answer.ms / 1000).toFixed(3)}s
      {/if}
    </button>
  {:else}
    <SignalLight {green} />
  {/if}
</GameLayout>

<style>
  .pad {
    display: grid;
    flex: 1;
    place-items: center;
    font-family: var(--display);
    font-size: 2rem;
    text-align: center;
  }

  .pad {
    border: 0;
    border-radius: 2rem;
    background: var(--surface);
    touch-action: none;
  }

  .green {
    background: #2ee66b;
    color: var(--bg);
    font-size: 3.5rem;
  }

  .early {
    background: #800f2f;
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .pad {
      font-size: 6rem;
    }
  }
</style>
