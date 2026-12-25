<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import type { ColorId, Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import PhoneRow from '../../components/PhoneRow.svelte'
  import { session } from '../../lib/session.svelte'
  import { socket } from '../../lib/socket'
  import { Countdown } from '../common/countdown.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import ScoreChip from '../common/ScoreChip.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import { makeCrowd } from './crowd'
  import Field from './Field.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const countdown = new Countdown()

  let wanted = $derived(lobby.wanted!)
  let turns = $derived(wanted.mode === 'turns')
  let timed = $derived(wanted.goal === 'time')
  let live = $derived(wanted.stage === 'live')
  let target = $derived(session.colorOf(wanted.target))
  let player = $derived(lobby.players.find((p) => p.id === wanted.playerId))
  let playing = $derived(session.me?.playing ?? false)
  let myTime = $derived(wanted.times[session.me?.id ?? ''])

  // Taking turns, the phones lie side by side and each shows its own part of the field
  let phones = $derived(turns ? wanted.phoneIds.length : 1)
  let phone = $derived(turns ? Math.max(0, wanted.phoneIds.indexOf(session.me?.id ?? '')) : 0)

  // More of a crowd for each one found, or each round
  // Hard has twice as many, so that they lie over each other
  let hard = $derived(wanted.level === 'hard')
  let myFound = $derived(wanted.found[session.me?.id ?? ''] ?? 0)
  let step = $derived(timed ? wanted.number - 1 : turns ? wanted.finds : myFound)
  let perPhone = $derived(Math.min(24, (turns ? 12 : 14) + 2 * step) * (hard ? 2 : 1))
  // These only change when they have a new value, not on every update from the server
  // All at once for points, each goes through the same crowds at their own pace
  let seed = $derived(wanted.seed + (!turns && !timed ? myFound : 0))
  let targetId = $derived(wanted.target)
  let colorIds = $derived(lobby.colors.map((c) => c.id).join())
  let crowd = $derived(makeCrowd(seed, targetId, colorIds.split(',') as ColorId[], phones, perPhone, hard))
  // When the icons started moving, worked out once for each crowd so they don't jump
  let start = $derived.by(() => {
    seed
    return untrack(() => performance.now() - (wanted.seconds * 1000 - session.timeLeft))
  })

  // A wrong tap locks this phone for a moment, so tapping everything doesn't work
  let locked = $state(false)
  let lock: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(lock))

  function pick(color: ColorId) {
    if (locked) return
    socket.emit('wanted:tap', seed, color)
    if (color === wanted.target) return void navigator.vibrate?.(30)
    locked = true
    navigator.vibrate?.(200)
    lock = setTimeout(() => (locked = false), 1000)
  }

  let results = $derived(
    session.contestants.toSorted((a, b) =>
      timed ? (wanted.times[a.id] ?? Infinity) - (wanted.times[b.id] ?? Infinity) : (wanted.found[b.id] ?? 0) - (wanted.found[a.id] ?? 0),
    ),
  )
  const seconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`
</script>

{#snippet poster()}
  <div class="card" role="status">
    <strong class="title">WANTED</strong>
    <span class="big"><ColorBadge color={target} /></span>
    {#if turns && player}
      <strong>{session.isMe(player.id) ? 'Your turn!' : `Next: ${player.name}`}</strong>
      {#if playing && phones > 1}<PhoneRow count={phones} current={phone} />{/if}
    {:else}
      <strong>{timed ? 'Find it first!' : 'Find as many as you can!'}</strong>
    {/if}
    <!-- Taking turns for time: those who have had their go this round -->
    {#if turns && timed}
      {#each results.filter((p) => wanted.times[p.id] !== undefined) as p (p.id)}
        <span class="muted">{p.name}: {seconds(wanted.times[p.id]!)}</span>
      {/each}
    {/if}
  </div>
{/snippet}

{#snippet ranking()}
  <div class="card" role="status">
    <strong class="title">{timed ? `Round ${wanted.number}` : "Time's up!"}</strong>
    {#each results as p (p.id)}
      <span class="row">
        <ColorBadge color={session.colorOf(p.color)} />
        {p.name}
        {#if timed}
          <span class="muted">{wanted.times[p.id] === undefined ? 'Not found' : seconds(wanted.times[p.id]!)}</span>
          <strong>+{wanted.points[p.id] ?? 0}</strong>
        {:else}
          <strong>{wanted.found[p.id] ?? 0} found</strong>
        {/if}
      </span>
    {/each}
  </div>
{/snippet}

<GameLayout>
  {#snippet header()}
    <strong class="time">{countdown.seconds}</strong>
    <span class="target">Wanted <ColorBadge color={target} /></span>
    {#if turns && player}
      <ScoreChip color={session.colorOf(player.color)} name={player.name} score={player.score} rolling />
    {:else if !turns && session.me?.playing}
      <ScoreChip color={session.colorOf(session.me.color)} name={session.me.name} score={session.me.score} rolling />
    {/if}
    <span class="muted">{wanted.number}/{wanted.total}</span>
  {/snippet}

  {#if !playing}
    <div class="host-view">
      <div class="centre">
        {#if wanted.stage === 'result'}{@render ranking()}{:else}{@render poster()}{/if}
      </div>
      <Scoreboard rolling currentId={wanted.playerId ?? undefined} playing={live} />
    </div>
  {:else if live && (turns || !timed || myTime === undefined)}
    <div class="play">
      <Field {crowd} colors={lobby.colors} {start} {phone} {phones} onpick={pick} />
      {#if locked}<strong class="wrong" role="alert">Wrong one!</strong>{/if}
    </div>
  {:else}
    <div class="centre">
      {#if wanted.stage === 'ready'}
        {@render poster()}
      {:else if wanted.stage === 'result'}
        {@render ranking()}
      {:else}
        <div class="card" role="status">
          <strong class="title">Found it!</strong>
          <strong>{seconds(myTime ?? 0)}</strong>
          <span class="muted">Waiting for the others…</span>
        </div>
      {/if}
    </div>
  {/if}
</GameLayout>

<style>
  .target,
  .row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .play {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .wrong {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: #000a;
    color: #ff453a;
    font-family: var(--display);
    font-size: 2.5rem;
  }

  .centre {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    min-height: 0;
    overflow-y: auto;
  }

  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 1.5rem 1rem;
    border-radius: 1.5rem;
    background: var(--surface);
    font-family: var(--display);
    font-size: 1.25rem;
    text-align: center;
  }

  .title {
    color: #fdd835;
    font-size: 2rem;
  }

  .big {
    --badge-size: 7rem;
  }
</style>
