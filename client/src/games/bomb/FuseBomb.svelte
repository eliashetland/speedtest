<!-- A bomb with a burning fuse. How long the real fuse is stays a secret, so this one burns
     down fast at first and then ever slower, without running out -->
<script lang="ts">
  import { onMount } from 'svelte'

  let burnt = $state(0) // seconds since it was lit
  let fuse = $state<SVGPathElement>()

  onMount(() => {
    const lit = performance.now()
    const interval = setInterval(() => (burnt = (performance.now() - lit) / 1000), 100)
    return () => clearInterval(interval)
  })

  // The part of the fuse that is left, from 1 down towards a stub
  let left = $derived(0.2 + 0.8 * Math.exp(-burnt / 12))
  let tip = $derived(fuse?.getPointAtLength(fuse.getTotalLength() * left))
</script>

<svg viewBox="0 0 100 100" aria-hidden="true">
  <path
    bind:this={fuse}
    d="M62 34 C66 18 78 14 84 22 S96 30 94 14"
    pathLength="1"
    stroke-dasharray="{left} 1"
    fill="none"
    stroke="#c9a46a"
    stroke-width="4"
    stroke-linecap="round"
  />
  <rect x="52" y="28" width="20" height="14" rx="3" fill="#6b6f7a" transform="rotate(35 62 35)" />
  <circle cx="44" cy="60" r="30" fill="#2b2d36" stroke="#fff" stroke-width="3" />
  <path d="M26 52 A20 20 0 0 1 40 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" />
  {#if tip}
    <g transform="translate({tip.x} {tip.y})">
      <g class="spark">
        <circle r="7" fill="#fb8c00" />
        <path d="M0-12V12M-12 0H12M-8-8L8 8M-8 8L8-8" stroke="#fdd835" stroke-width="2" stroke-linecap="round" />
        <circle r="3" fill="#fff" />
      </g>
    </g>
  {/if}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    overflow: visible;
  }

  .spark {
    animation: spark 0.16s steps(2) infinite;
  }

  @keyframes spark {
    to {
      transform: rotate(45deg) scale(1.3);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spark {
      animation: none;
    }
  }
</style>
