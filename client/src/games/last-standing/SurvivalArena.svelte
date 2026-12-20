<!-- Last Man Standing for a managing host: a tile each, lighting up in the order they get
     safe, until one is left and drops out -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import Skull from '@lucide/svelte/icons/skull'
  import { untrack } from 'svelte'
  import type { Lobby, Survival } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import { burst } from '../common/burst'

  let { lobby, survival }: { lobby: Lobby; survival: Survival } = $props()

  let out = $derived(lobby.players.find((p) => p.id === survival.outId))
  let onBoard = $derived(new Set(lobby.players.flatMap((p) => p.slots)))
  let arena: HTMLElement
  /** Who is safe this round, the quickest first */
  let safe = $state<string[]>([])

  $effect(() => {
    const { stage, aliveIds, outId } = survival
    const colors = onBoard
    const players = session.contestants
    untrack(() => {
      if (stage === 'ready') return void (safe = [])
      for (const p of players) {
        // Their color is gone, so it has been tapped. The very last tap ends the round
        const done = aliveIds.includes(p.id) && p.id !== outId && (stage === 'out' || !colors.has(p.color))
        if (done && !safe.includes(p.id)) safe.push(p.id)
      }
    })
  })

  $effect(() => {
    if (survival.stage !== 'out' || !survival.outId) return
    const tile = arena.querySelector('.doomed')
    if (tile) burst(tile, ['#ff3b30', '#fb8c00', '#888888'])
  })
</script>

<div class="arena" bind:this={arena}>
  <p class="title" role="status">
    {#if survival.stage === 'out' && out}
      <strong class="gone">{out.name} is out!</strong>
    {:else}
      <strong>Round {survival.round}</strong>
      <span class="muted">{survival.stage === 'live' ? 'Tap your color!' : 'Get ready…'}</span>
    {/if}
  </p>

  <ul class="tiles">
    {#each session.contestants as player (player.id)}
      {const color = $derived(session.colorOf(player.color))}
      {const place = $derived(safe.indexOf(player.id) + 1)}
      <li
        class={[
          'tile',
          place && 'safe',
          player.id === survival.outId ? 'doomed' : !survival.aliveIds.includes(player.id) && 'dead',
          survival.stage === 'live' && !place && survival.aliveIds.includes(player.id) && 'waiting',
        ]}
        style:--color={color?.hex}
      >
        <span class="badge-big"><ColorBadge {color} /></span>
        <strong class="who">{player.name}</strong>
        <span class="state">
          {#if player.id === survival.outId || !survival.aliveIds.includes(player.id)}
            <Skull aria-label="Out" />
          {:else if place}
            <Check aria-label="Safe" />{place}
          {/if}
        </span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .arena {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1rem;
    min-height: 0;
  }

  .title {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 3.5rem;
    font-family: var(--display);
    font-size: 1.5rem;
    text-align: center;
  }

  .gone {
    color: #ff5c5c;
    animation: slam 0.4s ease-in;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    align-content: center;
    flex: 1;
    gap: 0.75rem;
    min-height: 0;
    padding: 0.25rem;
    overflow-y: auto;
    list-style: none;
  }

  .tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    padding: 1rem 0.5rem;
    border: 3px solid transparent;
    border-radius: 1.5rem;
    background: var(--surface);
    transition:
      scale 0.3s,
      opacity 0.3s;
  }

  .badge-big {
    scale: 2;
    margin: 0.875rem;
  }

  .who {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .state {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    height: 1.5rem;
    font-family: var(--display);
  }

  .waiting {
    border-color: var(--line);
    animation: nervous 0.4s ease-in-out infinite alternate;
  }

  .safe {
    border-color: #2ee66b;
    color: #2ee66b;
    animation: hop 0.4s ease-out;
  }

  .doomed {
    border-color: #ff5c5c;
    color: #ff5c5c;
    animation: shake 0.5s ease-in-out;
  }

  .dead {
    opacity: 0.25;
  }

  @keyframes nervous {
    to {
      rotate: 2deg;
    }
  }

  @keyframes hop {
    40% {
      translate: 0 -0.75rem;
      scale: 1.1;
    }
  }

  @keyframes shake {
    20%,
    60% {
      translate: -0.75rem 0;
      rotate: -6deg;
    }
    40%,
    80% {
      translate: 0.75rem 0;
      rotate: 6deg;
    }
  }

  @keyframes slam {
    from {
      scale: 3;
      opacity: 0;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .title {
      font-size: 2.5rem;
    }

    .tiles {
      grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    }

    .tile {
      justify-self: center;
      width: min(100%, 18rem);
      padding: 2rem 0.5rem;
    }

    .badge-big {
      scale: 3.5;
      margin: 2.25rem;
    }

    .who,
    .state {
      font-size: 1.75rem;
    }

    .state {
      height: 2.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .gone,
    .waiting,
    .safe,
    .doomed {
      animation: none;
    }
  }
</style>
