<!-- What a managing host sees during a Solo turn: the player large, each point as it happens,
     and a blast when they hit a mine -->
<script lang="ts">
  import { untrack } from 'svelte'
  import type { Player } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'
  import { session } from '../../lib/session.svelte'
  import Explosion from '../bomb/Explosion.svelte'
  import SoloTally from './SoloTally.svelte'

  /** `seconds` is what is left: of the turn when `live`, otherwise until it starts */
  let { player, live, seconds }: { player: Player; live: boolean; seconds: number } = $props()

  interface Pop {
    id: number
    kind: 'hit' | 'miss' | 'mine'
    /** Percent from the left: beside the score on either side, so it stays readable */
    x: number
  }

  const points = { hit: '+1', miss: '−1', mine: '−2' }

  let pops = $state<Pop[]>([])
  /** Counts mines, to set off a new blast for each */
  let blast = $state(0)
  let origin = $state({ x: 0.5, y: 0.5 })
  let scoreBox: HTMLElement
  let stage: HTMLElement

  let duration = $derived(session.lobby?.settings?.duration)
  let color = $derived(session.colorOf(player.color))

  let nextId = 0
  let seen = { id: '', hit: 0, miss: 0, mine: 0 }

  function pop(kind: Pop['kind']) {
    const id = ++nextId
    // Every other one on each side, scattered a little
    pops.push({ id, kind, x: (id % 2 ? 80 : 20) + Math.random() * 10 - 5 })
    setTimeout(() => (pops = pops.filter((p) => p.id !== id)), 1000)
  }

  // The counts only go up during a turn, so each step is something that just happened
  $effect(() => {
    const now = { id: player.id, hit: player.tally.hits, miss: player.tally.misses, mine: player.tally.mines }
    untrack(() => {
      if (now.id === seen.id) {
        if (now.hit > seen.hit) pop('hit')
        if (now.miss > seen.miss) pop('miss')
        if (now.mine > seen.mine) {
          pop('mine')
          const box = scoreBox.getBoundingClientRect()
          origin = { x: (box.left + box.width / 2) / window.innerWidth, y: (box.top + box.height / 2) / window.innerHeight }
          blast++
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            stage.animate({ translate: ['0', '-1rem', '0.8rem', '-0.5rem', '0.25rem', '0'] }, 450)
          }
        }
      }
      seen = now
    })
  })
</script>

<section class="stage" style:--color={color?.hex} bind:this={stage}>
  <p class="who" role="status">
    <ColorBadge {color} />
    <strong>{live ? `${player.name} is playing` : `Next: ${player.name}`}</strong>
  </p>

  <div class="middle" bind:this={scoreBox}>
    {#if live}
      <strong class="score"><RollingNumber value={player.score} /></strong>
    {:else}
      <strong class="score">{seconds}</strong>
    {/if}
    {#each pops as { id, kind, x } (id)}
      <span class={['pop', kind]} style:left="{x}%" aria-hidden="true">{points[kind]}</span>
    {/each}
  </div>

  {#if live}
    <SoloTally tally={player.tally} mines={session.lobby?.settings?.mines ?? false} />
    <div class="clock">
      <div class="bar">
        {#if duration}<div style:width="{Math.min(100, (seconds / duration) * 100)}%"></div>{/if}
      </div>
      <strong>{seconds}</strong>
    </div>
  {/if}
</section>

{#if blast}
  {#key blast}
    <Explosion x={origin.x} y={origin.y} />
  {/key}
{/if}

<style>
  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 1.25rem 1rem;
    border-radius: 1.5rem;
    background: var(--surface);
  }

  .who {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-family: var(--display);
    font-size: 1.25rem;
  }

  .middle {
    position: relative;
    display: grid;
    place-items: center;
    align-self: stretch;
  }

  .score {
    color: var(--color);
    font-family: var(--display);
    font-size: 6rem;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .pop {
    position: absolute;
    bottom: 0;
    font-family: var(--display);
    font-size: 2.5rem;
    font-weight: 800;
    translate: -50% 0;
    pointer-events: none;
    animation: rise 1s ease-out forwards;
  }

  .hit {
    color: #5ee07a;
  }

  .miss {
    color: var(--muted);
  }

  .mine {
    color: #ff5c5c;
    font-size: 4rem;
  }

  @keyframes rise {
    from {
      scale: 0.5;
    }
    25% {
      scale: 1.3;
    }
    to {
      translate: -50% -7rem;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pop {
      animation: none;
    }
  }

  .stage :global(.tally) {
    gap: 2rem;
    font-size: 1.5rem;
  }

  .stage :global(.tally .lucide) {
    width: 1.5rem;
    height: 1.5rem;
  }

  .clock {
    display: flex;
    align-self: stretch;
    align-items: center;
    gap: 0.75rem;
    font-family: var(--display);
    font-size: 1.5rem;
  }

  .clock strong {
    min-width: 2em;
    text-align: right;
  }

  .bar {
    flex: 1;
    overflow: hidden;
    height: 0.75rem;
    border-radius: 1rem;
    background: var(--line);
  }

  .bar div {
    height: 100%;
    background: var(--color);
    transition: width 1s linear;
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .who {
      font-size: 2rem;
    }

    .score {
      font-size: 12rem;
    }

    .pop {
      font-size: 4rem;
    }

    .mine {
      font-size: 6rem;
    }
  }
</style>
