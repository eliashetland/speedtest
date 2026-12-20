<!-- Chaos for a managing host: a bar for each player or team, growing and overtaking -->
<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import { flip } from 'svelte/animate'
  import type { Color } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'
  import { slideMs } from '../../lib/motion'
  import Gain from '../common/Gain.svelte'

  interface Runner {
    id: string
    color?: Color
    name: string
    score: number
  }

  let { runners }: { runners: Runner[] } = $props()

  let ranked = $derived(runners.toSorted((a, b) => b.score - a.score))
  // The bars are measured against the leader, with some room to start with
  let top = $derived(Math.max(10, ...runners.map((r) => r.score)))
</script>

<ol class="race">
  {#each ranked as { id, color, name, score } (id)}
    {const leads = $derived(score > 0 && score === ranked[0]?.score)}
    <li class={['lane', leads && 'leads']} style:--color={color?.hex} animate:flip={{ duration: slideMs() }}>
      <div class="bar" style:width="{(score / top) * 100}%"></div>
      <ColorBadge {color} />
      <span class="name">{name}</span>
      {#if leads}<span class="crown"><Crown size={22} aria-label="Leading" /></span>{/if}
      <strong class="score"><RollingNumber value={score} /></strong>
      <Gain value={score} />
    </li>
  {/each}
</ol>

<style>
  .race {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
    min-height: 0;
    overflow-y: auto;
    list-style: none;
  }

  .lane {
    position: relative;
    display: flex;
    flex: none;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.25rem;
    padding: 0 1rem;
    border: 2px solid transparent;
    border-radius: 1rem;
    background: var(--surface);
  }

  .leads {
    border-color: var(--color);
  }

  .bar {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 0.875rem;
    background: var(--color);
    opacity: 0.4;
    transition: width 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
  }

  .lane > :global(.badge),
  .name,
  .crown,
  .score {
    position: relative;
  }

  .crown {
    display: flex;
    color: #fdd835;
    animation: drop 0.4s cubic-bezier(0.3, 1.8, 0.5, 1);
  }

  .score {
    min-width: 2ch;
    font-size: 1.5rem;
    text-align: right;
  }

  @keyframes drop {
    from {
      translate: 0 -1.5rem;
      scale: 2;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar {
      transition: none;
    }

    .crown {
      animation: none;
    }
  }
</style>
