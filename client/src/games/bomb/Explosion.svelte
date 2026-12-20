<!-- The bomb going off: a flash, and burning bits flying from one spot -->
<script lang="ts">
  import confetti from 'canvas-confetti'
  import { onMount } from 'svelte'

  /** Where it goes off, as parts of the screen */
  let { x = 0.5, y = 0.5 }: { x?: number; y?: number } = $props()

  onMount(() => {
    const options = { origin: { x, y }, spread: 360, ticks: 90, disableForReducedMotion: true }
    confetti({ ...options, particleCount: 160, startVelocity: 55, gravity: 0.7, scalar: 1.4, shapes: ['circle'], colors: ['#ff3b30', '#fb8c00', '#fdd835', '#fff'] })
    confetti({ ...options, particleCount: 50, startVelocity: 30, gravity: 0.3, scalar: 2.2, shapes: ['circle'], colors: ['#555', '#888'] })
    navigator.vibrate?.([300, 80, 200])
    return () => confetti.reset()
  })
</script>

<div class="flash" style:--x="{x * 100}%" style:--y="{y * 100}%" aria-hidden="true"></div>

<style>
  .flash {
    position: fixed;
    inset: 0;
    z-index: 5;
    background: radial-gradient(circle at var(--x) var(--y), #fff, #fdd835 15%, #fb8c00 35%, #ff3b3000 70%);
    pointer-events: none;
    animation: flash 0.9s ease-out forwards;
  }

  @keyframes flash {
    from {
      scale: 0.3;
    }
    30% {
      scale: 1.4;
    }
    to {
      scale: 1.8;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .flash {
      animation-name: fade;
    }
  }

  @keyframes fade {
    to {
      opacity: 0;
    }
  }
</style>
