<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left'
  import { session } from '../lib/session.svelte'
</script>

<button class="back" aria-label="Back" onclick={() => session.show('menu')}><ArrowLeft /></button>

<style>
  .back {
    position: absolute;
    top: max(1rem, env(safe-area-inset-top));
    left: 0.75rem;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: transparent;
  }
</style>
