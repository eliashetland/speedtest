<!-- Leaves the room. Red, to set it apart from the other buttons -->
<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out'
  import { session } from '../lib/session.svelte'
</script>

<button aria-label="Leave room" onclick={() => session.leave()}><LogOut size={20} /></button>

<style>
  button {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: transparent;
    color: #ff5c5c;
  }

  /* The arrow points out to the left, like it's on the left side of the screen */
  button :global(svg) {
    scale: -1 1;
  }
</style>
