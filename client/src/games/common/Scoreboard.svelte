<!-- The live ranking that a managing host sees -->
<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import Zap from '@lucide/svelte/icons/zap'
  import { untrack } from 'svelte'
  import { flip } from 'svelte/animate'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import TiebreakPoints from '../../components/TiebreakPoints.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'
  import { slideMs } from '../../lib/motion'
  import { byRank } from '../../lib/rank'
  import { session } from '../../lib/session.svelte'

  /** `rolling` animates each change of a score. `currentId` marks whose turn it is. The arrows
      show who has moved since `playing` last became true, when the round's points were up for grabs */
  let { rolling = false, currentId, playing = false }: { rolling?: boolean; currentId?: string; playing?: boolean } = $props()

  let ranked = $derived(session.contestants.toSorted(byRank))
  const order = () => ranked.map((p) => p.id)
  let before = $state(untrack(order))

  $effect.pre(() => {
    if (playing) before = untrack(order)
  })

  /** Positive for someone who climbed */
  const climb = (id: string, place: number) => (before.includes(id) ? before.indexOf(id) - place : 0)
</script>

<ol class="players">
  {#each ranked as player, i (player.id)}
    {const places = $derived(climb(player.id, i))}
    <li class={['card', player.id === currentId && 'current']} animate:flip={{ duration: slideMs() * 2 }}>
      <span class={['move', places > 0 && 'up', places < 0 && 'down']}>
        {#if places > 0}<ArrowUp size={20} aria-label="Up" />{:else if places < 0}<ArrowDown size={20} aria-label="Down" />{/if}
      </span>
      <ColorBadge color={session.colorOf(player.color)} />
      <span class="name">{player.name}</span>
      {#if player.fastest !== null}
        <small class="muted"><Zap size={12} /> {(player.fastest / 1000).toFixed(2)}s</small>
      {/if}
      <TiebreakPoints {player} players={session.contestants} />
      <strong class="score">
        {#if rolling}<RollingNumber value={player.score} />{:else}{player.score}{/if}
      </strong>
    </li>
  {/each}
</ol>

<style>
  .players {
    min-height: 0;
    overflow-y: auto;
  }

  .card {
    flex: none;
  }

  .move {
    display: flex;
    flex: none;
    width: 1.25rem;
  }

  .up {
    color: #2ee66b;
    animation: nudge-up 0.5s ease-out;
  }

  .down {
    color: #ff5c5c;
    animation: nudge-down 0.5s ease-out;
  }

  @keyframes nudge-up {
    from {
      translate: 0 0.75rem;
      opacity: 0;
    }
  }

  @keyframes nudge-down {
    from {
      translate: 0 -0.75rem;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .up,
    .down {
      animation: none;
    }
  }

  .current {
    outline: 2px solid #fff;
    outline-offset: -2px;
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .players {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(22rem, 1fr));
      align-content: start;
      width: min(100%, 60rem);
      margin-inline: auto;
      font-size: 1.25rem;
    }
  }
</style>
