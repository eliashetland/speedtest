<!-- Last Man Standing for a managing host: those still in around a ring, each ticked off in the
     order they get safe, and shaking while they still have to tap. The one who drops out blows up -->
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
  // Only those still in, and the one who just went out until the bang is over
  let seats = $derived(
    session.contestants
      .filter((p) => survival.aliveIds.includes(p.id) || p.id === survival.outId)
      .map((player, i, all) => {
        const angle = (i / all.length) * 2 * Math.PI - Math.PI / 2
        return { player, x: 50 + 40 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) }
      }),
  )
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
    const tile = arena.querySelector('.doomed .badge')
    if (tile) burst(tile, ['#ff3b30', '#fb8c00', '#888888'])
  })
</script>

<div class={['ring', survival.stage === 'out' && 'quake']} bind:this={arena}>
  {#each seats as { player, x, y } (player.id)}
    {const color = $derived(session.colorOf(player.color))}
    {const place = $derived(safe.indexOf(player.id) + 1)}
    <div
      class={[
        'seat',
        place && 'safe',
        player.id === survival.outId && 'doomed',
        survival.stage === 'live' && !place && survival.aliveIds.includes(player.id) && 'waiting',
      ]}
      style:left="{x}%"
      style:top="{y}%"
    >
      <span class="badge"><ColorBadge {color} /></span>
      <strong class="who">{player.name}</strong>
      <span class="state">
        {#if player.id === survival.outId}
          <Skull aria-label="Out" />
        {:else if place}
          <Check aria-label="Safe" />{place}
        {/if}
      </span>
    </div>
  {/each}

  {#if survival.stage === 'out' && out}
    <p class="centre" role="status"><strong>{out.name} is out!</strong></p>
  {/if}
</div>

<style>
  .ring {
    position: relative;
    flex: 1;
    min-height: 0;
  }

  .seat,
  .centre {
    position: absolute;
    translate: -50% -50%;
  }

  .seat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    transition: color 0.3s;
  }

  /* Sized rather than scaled, so that the icon stays sharp */
  .badge {
    --badge-size: min(3.5rem, 11dvh);
    margin: 0.5rem;
    border-radius: 50%;
    box-shadow: 0 0 0 4px transparent;
    transition: box-shadow 0.3s;
  }

  .who {
    max-width: 8rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .centre {
    left: 50%;
    top: 50%;
    font-family: var(--display);
    font-size: 1.5rem;
    text-align: center;
    color: #ff5c5c;
    animation: slam 0.4s ease-in;
  }

  .quake {
    animation: quake 0.6s ease-in-out;
  }

  .state {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    height: 1.5rem;
    font-family: var(--display);
  }

  /* Still to tap: trembles and blinks red */
  .waiting .badge {
    animation:
      nervous 0.15s linear infinite alternate,
      blink 0.5s ease-in-out infinite alternate;
  }

  .safe {
    color: #2ee66b;
  }

  .safe .badge {
    box-shadow: 0 0 0 4px #2ee66b;
    animation: hop 0.4s ease-out;
  }

  .doomed {
    color: #ff5c5c;
  }

  .doomed .badge {
    box-shadow: 0 0 0 4px #ff5c5c;
    animation: shake 0.5s ease-in-out;
  }

  @keyframes nervous {
    from {
      translate: -2px 0;
    }
    to {
      translate: 2px 0;
    }
  }

  @keyframes blink {
    from {
      box-shadow: 0 0 0 4px transparent;
    }
    to {
      box-shadow: 0 0 0 4px #ff5c5c;
    }
  }

  @keyframes quake {
    15%,
    55% {
      translate: -1rem 0.5rem;
    }
    35%,
    75% {
      translate: 1rem -0.5rem;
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
    .badge {
      --badge-size: min(6rem, 14dvh);
      margin: 1rem;
    }

    .who,
    .state {
      font-size: 1.5rem;
    }

    .who {
      max-width: 14rem;
    }

    .state {
      height: 2.5rem;
    }

    .centre {
      font-size: 3rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .centre,
    .quake,
    .waiting .badge,
    .safe .badge,
    .doomed .badge {
      animation: none;
    }
  }
</style>
