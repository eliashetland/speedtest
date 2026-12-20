<!-- A player's lives in Bomb, the lost ones hollow. Nothing to show when there is only one -->
<script lang="ts">
  import Heart from '@lucide/svelte/icons/heart'

  let { left, of }: { left: number; of: number } = $props()
</script>

{#if of > 1}
  <span class="lives" role="img" aria-label="{left} of {of} lives left">
    {#each { length: of }, i}
      <span class={['heart', i >= left && 'lost']}><Heart size="1em" fill={i < left ? 'currentColor' : 'none'} /></span>
    {/each}
  </span>
{/if}

<style>
  .lives {
    display: inline-flex;
    gap: 0.15em;
    color: #ff5c5c;
  }

  .heart {
    display: flex;
    transition: color 0.3s;
  }

  .lost {
    color: var(--line);
    animation: lose 0.6s ease-out;
  }

  @keyframes lose {
    30% {
      scale: 2;
      color: #ff5c5c;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .lost {
      animation: none;
    }
  }
</style>
