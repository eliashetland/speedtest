<!-- The ranking between rounds. It starts out as it was last time, and then everyone moves to
     their new place, with an arrow for those who climbed or fell. With `gained`, the new points
     are first counted up -->
<script lang="ts" module>
  // The order last shown, kept while this is off screen
  let last: string[] = []

  /** Called before a new game */
  export function forgetStandings() {
    last = []
  }
</script>

<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import { onMount, type Snippet } from 'svelte'
  import { flip } from 'svelte/animate'
  import type { Player } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'
  import TiebreakPoints from '../../components/TiebreakPoints.svelte'
  import { slideMs } from '../../lib/motion'
  import { byRank } from '../../lib/rank'
  import { session } from '../../lib/session.svelte'

  interface Props {
    /** Adds something of the game's own to each row */
    detail?: Snippet<[Player]>
    /** Shows the scores */
    points?: boolean
    /** Orders those on the same score */
    then?: (a: Player, b: Player) => number
    /** What this round added to a player's score */
    gained?: (id: string) => number
  }
  let { detail, points = true, then, gained }: Props = $props()

  const COUNT_MS = 900 // to count up the new points

  /** The score as it was before this round */
  const old = (player: Player) => player.score - (gained?.(player.id) ?? 0)
  /** How many of the new points have been counted so far */
  let counted = $state(0)
  const total = (player: Player) => old(player) + Math.min(counted, gained?.(player.id) ?? 0)

  // With new points to count, the order to start from follows from the scores without them
  // svelte-ignore state_referenced_locally
  const before = gained
    ? session.contestants.toSorted((a, b) => old(b) - old(a) || last.indexOf(a.id) - last.indexOf(b.id)).map((p) => p.id)
    : [...last]
  // Someone not shown before counts as last
  const was = (id: string) => (before.includes(id) ? before.indexOf(id) : before.length)

  // By score. Ties keep the order they had, so nobody moves without a reason
  let ranked = $derived(session.contestants.toSorted((a, b) => byRank(a, b) || (then?.(a, b) ?? 0) || was(a.id) - was(b.id)))
  let moved = $state(false)
  let shown = $derived(moved || !before.length ? ranked : session.contestants.toSorted((a, b) => was(a.id) - was(b.id)))

  $effect(() => {
    last = ranked.map((p) => p.id)
  })

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>
    const most = Math.max(0, ...session.contestants.map((p) => gained?.(p.id) ?? 0))
    // One point at a time, and the rows move when all are in
    const count = () => {
      if (counted >= most) return void (timer = setTimeout(() => (moved = true), most ? 400 : 0))
      counted++
      timer = setTimeout(count, COUNT_MS / most)
    }
    // A moment to find yourself first
    timer = setTimeout(count, 600)
    return () => clearTimeout(timer)
  })

  /** Positive for someone who climbed */
  const climb = (id: string) => (moved && before.includes(id) ? was(id) - ranked.findIndex((p) => p.id === id) : 0)
</script>

<ol class="players standings" aria-label="Standings">
  {#each shown as player (player.id)}
    {const places = $derived(climb(player.id))}
    <li class={['card', session.isMe(player.id) && 'mine']} animate:flip={{ duration: slideMs() * 2 }}>
      <span class={['move', places > 0 && 'up', places < 0 && 'down']}>
        {#if places > 0}<ArrowUp size={20} aria-label="Up" />{:else if places < 0}<ArrowDown size={20} aria-label="Down" />{/if}
      </span>
      <ColorBadge color={session.colorOf(player.color)} />
      <span class="name">{player.name}{session.isMe(player.id) ? ' (you)' : ''}</span>
      {@render detail?.(player)}
      {#if points}
        <TiebreakPoints {player} players={session.contestants} />
        <strong class="score">
          {#if gained}<RollingNumber value={total(player)} />{:else}{player.score}{/if}
        </strong>
      {/if}
    </li>
  {/each}
</ol>

<style>
  .standings {
    width: min(100%, 40rem);
    min-height: 0;
    margin-inline: auto;
    overflow-y: auto;
  }

  .card {
    flex: none;
  }

  .mine {
    font-weight: 800;
  }

  .move {
    display: flex;
    flex: none;
    width: 1.25rem;
  }

  .up {
    color: #2ee66b;
  }

  .down {
    color: #ff5c5c;
  }
</style>
