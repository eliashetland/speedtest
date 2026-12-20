<!-- Pick an open room, or scan or type the room code -->
<script lang="ts">
  import LogIn from '@lucide/svelte/icons/log-in'
  import BackButton from '../components/BackButton.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import OpenRooms from '../components/OpenRooms.svelte'
  import Scanner from '../components/Scanner.svelte'
  import { goFullscreen } from '../lib/fullscreen'
  import { session } from '../lib/session.svelte'

  function submit(event: SubmitEvent) {
    event.preventDefault()
    goFullscreen()
    session.join()
  }

  function joinRoom(code: string) {
    session.code = code
    session.join()
  }
</script>

<main class="screen">
  <BackButton />
  <h2>Join room</h2>
  <OpenRooms onpick={joinRoom} />
  <Scanner onscan={joinRoom} />
  <form onsubmit={submit}>
    <label class="field">
      Room code
      <input class="code" bind:value={session.code} maxlength="8" autocomplete="off" autocapitalize="characters" required />
    </label>
    <div class="actions">
      <ErrorMessage />
      <button class="btn primary" disabled={!session.connected}>Join room <LogIn size={22} /></button>
    </div>
  </form>
</main>

<style>
  input.code {
    text-transform: uppercase;
  }
</style>
