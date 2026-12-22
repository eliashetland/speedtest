<!-- What a host who only manages sees: the players in a ring, and the bomb thrown from one
     to the next until it goes off -->
<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import Explosion from './Explosion.svelte'
  import FuseBomb from './FuseBomb.svelte'
  import Lives from './Lives.svelte'

  let { lobby, compact = false }: { lobby: Lobby; /** Fits in half a screen */ compact?: boolean } = $props()

  let bomb = $derived(lobby.bomb!)
  let ring = $state<HTMLElement>()

  // Only those still in, and the one who just went out until the bang is over
  let seats = $derived(
    session.contestants
      .filter((p) => bomb.aliveIds.includes(p.id) || (bomb.stage === 'out' && bomb.outId === p.id))
      .map((player, i, all) => {
      const angle = (i / all.length) * 2 * Math.PI - Math.PI / 2
      return { player, x: 50 + 40 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) }
    }),
  )
  let holding = $derived(seats.find((s) => s.player.id === bomb.holderId))
  let blown = $derived(bomb.stage === 'out' ? seats.find((s) => s.player.id === bomb.outId) : undefined)

  // Where a seat is on the whole screen, for the explosion
  function onScreen(x: number, y: number) {
    const box = ring!.getBoundingClientRect()
    return { x: (box.left + (box.width * x) / 100) / window.innerWidth, y: (box.top + (box.height * y) / 100) / window.innerHeight }
  }
</script>

<div class={['ring', compact && 'compact', blown && 'quake']} bind:this={ring}>
  {#each seats as { player, x, y } (player.id)}
    <div
      class={['seat', !bomb.aliveIds.includes(player.id) && 'out', player.id === bomb.holderId && 'hot']}
      style:left="{x}%"
      style:top="{y}%"
    >
      <span class="badge"><ColorBadge color={session.colorOf(player.color)} /></span>
      <span class="who">{player.name}</span>
      <Lives left={bomb.lives[player.id] ?? 0} of={bomb.maxLives} />
    </div>
  {/each}

  {#if bomb.stage === 'live' && holding}
    <!-- A ring goes out from the new holder on each pass -->
    {#key bomb.passes}
      <span class="ripple" style:left="{holding.x}%" style:top="{holding.y}%" aria-hidden="true"></span>
    {/key}
  {/if}

  {#if blown}
    <p class="centre" role="status">
      <strong>{blown.player.name} {bomb.aliveIds.includes(blown.player.id) ? 'lost a life!' : 'is out!'}</strong>
    </p>
  {/if}

  {#if bomb.stage === 'live' && holding}
    <!-- Slides to the new holder, hopping and spinning on the way -->
    <div class="bomb" style:left="{holding.x}%" style:top="{holding.y}%" role="img" aria-label="{holding.player.name} has the bomb">
      <div class={['throw', bomb.passes % 2 ? 'odd' : 'even']}><FuseBomb /></div>
    </div>
  {/if}

  {#if blown && ring}
    <Explosion {...onScreen(blown.x, blown.y)} />
  {/if}
</div>

<style>
  .ring {
    position: relative;
    flex: 1;
    min-height: 0;
    --size: min(9rem, 24vw, 18dvh);
  }

  .seat,
  .bomb,
  .centre {
    position: absolute;
    translate: -50% -50%;
  }

  .seat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    transition:
      scale 0.2s,
      opacity 0.3s;
  }

  /* Sized rather than scaled, so that the icon stays sharp */
  .badge {
    --badge-size: 3.5rem;
    margin: 0.5rem;
    transition: margin 0.2s;
  }

  .badge :global(.badge) {
    transition:
      width 0.2s,
      height 0.2s;
  }

  .who {
    max-width: 8rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 700;
  }

  .hot .badge {
    --badge-size: 4.5rem;
    margin: 0;
  }

  .out {
    opacity: 0.25;
  }

  /* In half a screen: just the colors, with the name only on whoever holds the bomb */
  .compact {
    position: absolute;
    inset: 0;
    --size: min(4.5rem, 14vw, 9dvh);
  }

  .compact .seat {
    gap: 0.1rem;
  }

  .compact .badge {
    --badge-size: 2.1rem;
    margin: 0.25rem;
  }

  .compact.ring .hot .badge {
    --badge-size: 2.6rem;
    margin: 0;
  }

  .compact .who {
    display: none;
    max-width: 6rem;
    font-size: 0.8rem;
  }

  .compact .hot .who {
    display: block;
  }

  .compact .seat :global(.lives) {
    font-size: 0.7rem;
  }

  .compact .centre {
    font-size: 1rem;
  }

  .compact .ripple {
    width: 3rem;
    height: 3rem;
  }

  .compact .bomb {
    margin: -1rem 0 0 1.25rem;
  }

  /* The one holding it trembles in a red ring */
  .hot .badge {
    border-radius: 50%;
    box-shadow: 0 0 0 4px #ff5c5c;
    animation: tremble 0.12s linear infinite alternate;
  }

  .hot .who {
    color: #ff5c5c;
  }

  .ripple {
    position: absolute;
    width: 6rem;
    height: 6rem;
    border: 4px solid #ff5c5c;
    border-radius: 50%;
    translate: -50% -50%;
    opacity: 0;
    pointer-events: none;
    animation: ripple 0.6s 0.35s ease-out;
  }

  .quake {
    animation: quake 0.6s ease-in-out;
  }

  @keyframes tremble {
    from {
      translate: -2px 0;
    }
    to {
      translate: 2px 0;
    }
  }

  @keyframes ripple {
    from {
      scale: 0.5;
      opacity: 1;
    }
    to {
      scale: 2.2;
      opacity: 0;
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

  .centre {
    left: 50%;
    top: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-family: var(--display);
    font-size: 1.5rem;
    text-align: center;
  }

  /* Just above and beside the holder, so their name can still be read */
  .bomb {
    z-index: 1;
    width: var(--size);
    margin: -2rem 0 0 2.5rem;
    transition:
      left 0.4s cubic-bezier(0.4, 0, 0.3, 1),
      top 0.4s cubic-bezier(0.4, 0, 0.3, 1);
  }

  /* Two names for the same throw, so that each new one starts over without relighting the fuse */
  .odd {
    animation: throw-odd 0.4s ease-out;
  }

  .even {
    animation: throw-even 0.4s ease-out;
  }

  @keyframes throw-odd {
    50% {
      translate: 0 -60%;
      scale: 1.35;
      rotate: 180deg;
    }
    to {
      rotate: 360deg;
    }
  }

  @keyframes throw-even {
    50% {
      translate: 0 -60%;
      scale: 1.35;
      rotate: -180deg;
    }
    to {
      rotate: -360deg;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .ring {
      --size: min(11rem, 22dvh);
    }

    .badge {
      --badge-size: 6rem;
      margin: 1rem;
    }

    .hot .badge {
      --badge-size: 7.5rem;
      margin: 0.25rem;
    }

    .who {
      max-width: 14rem;
      font-size: 1.75rem;
    }

    .centre {
      font-size: 3rem;
    }

    .seat :global(.lives) {
      font-size: 1.75rem;
    }

    .ripple {
      width: 9rem;
      height: 9rem;
    }

    /* Clear of the holder's icon */
    .bomb {
      margin: -4rem 0 0 6.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bomb {
      transition: none;
    }

    .odd,
    .even,
    .quake,
    .ripple,
    .hot .badge {
      animation: none;
    }
  }
</style>
