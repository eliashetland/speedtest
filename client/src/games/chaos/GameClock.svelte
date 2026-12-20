<!-- The seconds left inside a ring that empties, beating red at the end -->
<script lang="ts">
  let { seconds, duration }: { seconds: number; duration?: number } = $props()

  let left = $derived(duration ? Math.min(1, seconds / duration) : 1)
  let hurry = $derived(seconds > 0 && seconds <= 5)
</script>

<div class={['clock', hurry && 'hurry']} role="timer">
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="46" />
    <circle class="left" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="{left * 100} 100" />
  </svg>
  <!-- A new element each second, so that each one beats -->
  {#key seconds}
    <strong>{seconds}</strong>
  {/key}
</div>

<style>
  .clock {
    display: grid;
    flex: none;
    place-items: center;
    width: min(70vw, 30dvh);
    aspect-ratio: 1;
    margin-inline: auto;
    container-type: inline-size;
  }

  svg,
  strong {
    grid-area: 1 / 1;
  }

  svg {
    width: 100%;
    rotate: -90deg;
  }

  circle {
    fill: none;
    stroke: var(--surface);
    stroke-width: 6;
  }

  .left {
    stroke: #fff;
    stroke-linecap: round;
    transition: stroke-dasharray 1s linear;
  }

  strong {
    font-family: var(--display);
    font-size: 36cqw;
    font-variant-numeric: tabular-nums;
  }

  .hurry strong {
    color: #ff5c5c;
    animation: beat 0.5s ease-out;
  }

  .hurry .left {
    stroke: #ff5c5c;
  }

  @keyframes beat {
    from {
      scale: 1.35;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .clock {
      width: min(36vw, 70dvh);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hurry strong {
      animation: none;
    }
  }
</style>
