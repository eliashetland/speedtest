<!-- A bomb going off: a flash, a fireball with shockwaves, burning bits and smoke from one spot,
     while the whole screen shakes -->
<script lang="ts">
  import confetti from 'canvas-confetti'
  import { onMount } from 'svelte'

  /** Where it goes off, as parts of the screen */
  let { x = 0.5, y = 0.5 }: { x?: number; y?: number } = $props()

  const SHAKES = 14

  onMount(() => {
    const options = { origin: { x, y }, spread: 360, shapes: ['circle' as const], disableForReducedMotion: true }
    // Fire, fast sparks, dark debris that falls, then smoke that drifts up
    confetti({ ...options, particleCount: 180, startVelocity: 55, ticks: 90, gravity: 0.7, scalar: 1.6, colors: ['#ff3b30', '#fb8c00', '#fdd835', '#fff'] })
    confetti({ ...options, particleCount: 90, startVelocity: 90, ticks: 45, decay: 0.86, scalar: 0.7, colors: ['#fff', '#fdd835'] })
    confetti({ ...options, particleCount: 40, startVelocity: 45, ticks: 130, gravity: 1.8, scalar: 1.8, shapes: ['square'], colors: ['#222', '#555', '#7a2e12'] })
    const smoke = setTimeout(
      () => confetti({ ...options, particleCount: 45, startVelocity: 18, ticks: 120, gravity: -0.25, scalar: 3.5, colors: ['#444', '#666', '#888'] }),
      150,
    )
    navigator.vibrate?.([400, 60, 250, 60, 120])

    // Violent at first, then dying down
    const jolts = Array.from({ length: SHAKES }, (_, i) => {
      const force = 1.5 * (1 - i / SHAKES)
      return `${(i % 2 ? 1 : -1) * force}rem ${(Math.random() - 0.5) * 2 * force}rem`
    })
    const shake = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? undefined
      : document.querySelector('.game')?.animate({ translate: ['0 0', ...jolts, '0 0'] }, 600)

    return () => {
      clearTimeout(smoke)
      shake?.cancel()
      confetti.reset()
    }
  })
</script>

<div class="blast" style:--x="{x * 100}%" style:--y="{y * 100}%" aria-hidden="true">
  <div class="flash"></div>
  <div class="fire"></div>
  <span class="wave"></span>
  <span class="wave late"></span>
  <strong class="boom">BOOM!</strong>
</div>

<style>
  .blast {
    position: fixed;
    inset: 0;
    z-index: 5;
    overflow: hidden;
    pointer-events: none;
  }

  .blast > * {
    position: absolute;
  }

  .flash,
  .fire {
    inset: 0;
    opacity: 0;
  }

  .flash {
    background: #fff;
    animation: fade 0.25s ease-out;
  }

  .fire {
    background: radial-gradient(circle at var(--x) var(--y), #fff, #fdd835 15%, #fb8c00 35%, #ff3b30aa 55%, #ff3b3000 75%);
    transform-origin: var(--x) var(--y);
    animation: fire 0.9s ease-out;
  }

  .wave {
    left: var(--x);
    top: var(--y);
    width: 8rem;
    height: 8rem;
    border: 0.6rem solid #fff;
    border-radius: 50%;
    opacity: 0;
    translate: -50% -50%;
    animation: wave 0.6s ease-out;
  }

  .late {
    border-color: #fb8c00;
    animation-delay: 0.12s;
  }

  .boom {
    /* Kept on the screen when it goes off near an edge */
    left: clamp(7rem, var(--x), 100% - 7rem);
    top: clamp(3rem, var(--y), 100% - 3rem);
    color: #fdd835;
    font-family: var(--display);
    font-size: 4.5rem;
    white-space: nowrap;
    text-shadow:
      0 0 0.5rem #ff3b30,
      0.25rem 0.25rem 0 #b3261e;
    opacity: 0;
    translate: -50% -50%;
    rotate: -8deg;
    animation: boom 1s ease-out;
  }

  @keyframes fade {
    from {
      opacity: 1;
    }
  }

  @keyframes fire {
    from {
      scale: 0.2;
      opacity: 1;
    }
    30% {
      scale: 1.5;
      opacity: 1;
    }
    to {
      scale: 2;
    }
  }

  @keyframes wave {
    from {
      scale: 0.2;
      opacity: 1;
    }
    to {
      scale: 8;
    }
  }

  @keyframes boom {
    from {
      scale: 0.2;
      opacity: 1;
    }
    20% {
      scale: 1.3;
    }
    35%,
    75% {
      scale: 1;
      opacity: 1;
    }
    to {
      scale: 1.2;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .flash,
    .wave {
      display: none;
    }

    .fire,
    .boom {
      animation-name: fade;
    }
  }
</style>
