<!-- Reflex for a managing host: one big light, breathing red until it bursts green -->
<script lang="ts">
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'

  let { green }: { green: boolean } = $props()
</script>

<div class={['signal', green && 'green']}>
  <div class="light">
    <span class="ring"></span>
    <span class="ring"></span>
    <p role="status">{green ? 'TAP!' : 'Wait…'}</p>
  </div>
  <div class="runners" aria-hidden="true">
    {#each session.contestants as player, i (player.id)}
      <span style:animation-delay="{i * 60}ms"><ColorBadge color={session.colorOf(player.color)} /></span>
    {/each}
  </div>
</div>

<style>
  .signal {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3rem;
    min-height: 0;
    --light: #ff5c5c;
  }

  .green {
    --light: #2ee66b;
  }

  .light {
    display: grid;
    place-items: center;
    width: min(60vw, 40dvh);
    aspect-ratio: 1;
    container-type: inline-size;
  }

  .light > * {
    grid-area: 1 / 1;
  }

  p {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: var(--light);
    color: var(--bg);
    font-family: var(--display);
    font-size: 20cqw;
    font-weight: 800;
    z-index: 1;
    animation: breathe 1.2s ease-in-out infinite alternate;
  }

  .green p {
    animation: burst 0.35s cubic-bezier(0.3, 2, 0.5, 1);
  }

  .ring {
    width: 100%;
    height: 100%;
    border: 4px solid var(--light);
    border-radius: 50%;
    animation: ripple 2.4s ease-out infinite;
  }

  .ring + .ring {
    animation-delay: 1.2s;
  }

  .green .ring {
    border-width: 8px;
    animation-duration: 0.8s;
  }

  .green .ring + .ring {
    animation-delay: 0.4s;
  }

  .runners {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1.5rem;
  }

  .runners span {
    scale: 1.5;
  }

  .green .runners span {
    animation: jump 0.3s ease-in-out infinite alternate;
  }

  @keyframes breathe {
    to {
      scale: 0.92;
      opacity: 0.7;
    }
  }

  @keyframes burst {
    from {
      scale: 0.5;
    }
  }

  @keyframes ripple {
    to {
      scale: 1.7;
      opacity: 0;
    }
  }

  @keyframes jump {
    to {
      translate: 0 -0.75rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    p,
    .ring,
    .green p,
    .green .runners span {
      animation: none;
    }
  }
</style>
