<!-- "+1" floating up from its parent each time the number grows. The parent must be positioned -->
<script lang="ts">
  import { untrack } from 'svelte'

  let { value }: { value: number } = $props()

  let pops = $state<{ id: number; gain: number }[]>([])
  let nextId = 0
  // svelte-ignore state_referenced_locally
  let last = value

  $effect(() => {
    const now = value
    untrack(() => {
      if (now > last) {
        const id = ++nextId
        pops.push({ id, gain: now - last })
        setTimeout(() => (pops = pops.filter((p) => p.id !== id)), 800)
      }
      last = now
    })
  })
</script>

{#each pops as { id, gain } (id)}
  <span class="gain" aria-hidden="true">+{gain}</span>
{/each}

<style>
  .gain {
    position: absolute;
    top: 0;
    right: 6rem;
    z-index: 2;
    color: #5ee07a;
    font-family: var(--display);
    font-size: 1.5rem;
    font-weight: 800;
    text-shadow: 0 0 4px #000;
    pointer-events: none;
    animation: rise 0.8s ease-out forwards;
  }

  @keyframes rise {
    from {
      scale: 0.5;
    }
    30% {
      scale: 1.3;
    }
    to {
      translate: 0 -2rem;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .gain {
      display: none;
    }
  }
</style>
