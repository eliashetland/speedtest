<!-- Step 1: scan or type the room code. Step 2: your name. -->
<script lang="ts">
  import ArrowRight from '@lucide/svelte/icons/arrow-right'
  import LogIn from '@lucide/svelte/icons/log-in'
  import { flushSync } from 'svelte'
  import BackButton from '../components/BackButton.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import NameField from '../components/NameField.svelte'
  import Scanner from '../components/Scanner.svelte'
  import { goFullscreen } from '../lib/fullscreen'
  import { session } from '../lib/session.svelte'

  function submitCode(event: SubmitEvent) {
    event.preventDefault()
    session.enterCode()
    // Shows the name field while still inside the tap, which phones require to open the keyboard
    flushSync()
  }

  function submitName(event: SubmitEvent) {
    event.preventDefault()
    goFullscreen()
    session.join()
  }
</script>

<main class="screen">
  <BackButton />
  <h2>Join room</h2>
  {#if !session.hasCode}
    <Scanner onscan={(code) => session.enterCode(code)} />
    <form onsubmit={submitCode}>
      <label class="field">
        Room code
        <input class="code" bind:value={session.code} maxlength="8" autocomplete="off" autocapitalize="characters" required />
      </label>
      <div class="actions">
        <ErrorMessage />
        <button class="btn primary">Next <ArrowRight size={22} /></button>
      </div>
    </form>
  {:else}
    <form onsubmit={submitName}>
      <NameField focus />
      <div class="actions">
        <ErrorMessage />
        <button class="btn primary" disabled={!session.connected}>Join room <LogIn size={22} /></button>
      </div>
    </form>
  {/if}
</main>

<style>
  input.code {
    text-transform: uppercase;
  }
</style>
