<!-- The phones as they lie side by side, with this one filled in -->
<script lang="ts">
  let { count, current }: { count: number; /** Counted from 0 */ current: number } = $props()
</script>

<div class="phones" role="img" aria-label="This is phone {current + 1} of {count}, from the left">
  {#each { length: count }, i}
    <span class={['phone', i === current && 'current']}></span>
  {/each}
</div>

<style>
  .phones {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .phone {
    width: 2.25rem;
    height: 4rem;
    border: 3px solid currentColor;
    border-radius: 0.6rem;
    opacity: 0.45;
  }

  .current {
    background: currentColor;
    opacity: 1;
  }
</style>
