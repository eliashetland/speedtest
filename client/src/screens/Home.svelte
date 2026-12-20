<script lang="ts">
  import { flushSync } from 'svelte'
  import LogIn from '@lucide/svelte/icons/log-in'
  import Plus from '@lucide/svelte/icons/plus'
  import Zap from '@lucide/svelte/icons/zap'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import { goFullscreen } from '../lib/fullscreen'
  import { session } from '../lib/session.svelte'

  function open(mode: 'create' | 'join') {
    goFullscreen()
    session.show(mode)
    // Shows the next screen while still inside the tap, which phones require to open the keyboard
    flushSync()
  }
</script>

<main class="screen home">
  <h1><Zap size={56} fill="currentColor" aria-hidden="true" />Speedtest</h1>
  <div class="stack">
    <ErrorMessage />
    <button class="btn primary" onclick={() => open('create')}>Create room <Plus size={22} /></button>
    <button class="btn secondary" onclick={() => open('join')}>Join room <LogIn size={22} /></button>
  </div>
</main>

<style>
  .home {
    justify-content: center;
    gap: 3.5rem;
  }

  h1 {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    font-size: clamp(2rem, 10.5vw, 3rem);
    font-weight: 800;
  }
</style>
