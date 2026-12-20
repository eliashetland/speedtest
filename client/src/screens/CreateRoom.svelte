<script lang="ts">
  import Plus from '@lucide/svelte/icons/plus'
  import BackButton from '../components/BackButton.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import NameField from '../components/NameField.svelte'
  import { goFullscreen } from '../lib/fullscreen'
  import { gameTypes } from '../lib/options'
  import { session } from '../lib/session.svelte'

  function submit(event: SubmitEvent) {
    event.preventDefault()
    goFullscreen()
    session.create()
  }
</script>

<main class="screen">
  <BackButton />
  <h2>Create room</h2>
  <form onsubmit={submit}>
    <NameField focus />
    <fieldset class="segmented games">
      <legend>Game type</legend>
      {#each Object.entries(gameTypes) as [id, label] (id)}
        <label><input type="radio" bind:group={session.gameType} value={id} /> {label}</label>
      {/each}
    </fieldset>
    <div class="actions">
      <ErrorMessage />
      <button class="btn primary" disabled={!session.connected}>Create room <Plus size={22} /></button>
    </div>
  </form>
</main>
