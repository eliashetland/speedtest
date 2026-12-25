<!-- The first screen: create a room or join one. Asks for your name the first time -->
<script lang="ts">
  import ColorBadge from '../components/ColorBadge.svelte'
  import ColorPicker from '../components/ColorPicker.svelte'
  import GameBrowser from '../components/GameBrowser.svelte'
  import LayoutGrid from '@lucide/svelte/icons/layout-grid'
  import Check from '@lucide/svelte/icons/check'
  import LogIn from '@lucide/svelte/icons/log-in'
  import Pencil from '@lucide/svelte/icons/pencil'
  import Plus from '@lucide/svelte/icons/plus'
  import Zap from '@lucide/svelte/icons/zap'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import NameField from '../components/NameField.svelte'
  import { flushSync } from 'svelte'
  import { goFullscreen } from '../lib/fullscreen'
  import { saveName } from '../lib/preferences'
  import { session } from '../lib/session.svelte'

  // Set when the page was opened from a room's QR code, so there is no code to ask for
  const linked = session.code
  // Whether the name shows as a field, or as a greeting
  let editing = $state(!session.name)
  let favorite = $derived(session.colors.find((c) => c.id === session.favorite))
  // There is a greeting to go back to
  let renaming = $state(false)

  let browser = $state<GameBrowser>()

  function rename() {
    editing = renaming = true
    // Shows the field while still inside the tap, which phones require to open the keyboard
    flushSync()
  }

  function done() {
    session.name = session.name.trim()
    if (!session.name) return
    saveName(session.name)
    editing = renaming = false
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    goFullscreen()
    if ((event.submitter as HTMLButtonElement).value === 'create') session.create()
    else if (linked) session.join()
    else session.show('join')
  }
</script>

{#snippet create(style: string)}
  <button class={['btn', style]} value="create" disabled={!session.connected}>Create room <Plus size={22} /></button>
{/snippet}

<main class="screen home">
  {#if renaming}
    <button class="corner" aria-label="Save name" onclick={done}><Check /></button>
  {:else if !editing}
    <button class="corner" aria-label="Edit name" onclick={rename}><Pencil size={20} /></button>
  {/if}
  <h1><Zap size={56} fill="currentColor" aria-hidden="true" />Speedtest</h1>
  <form onsubmit={submit}>
    {#if editing}
      <NameField onenter={renaming ? done : undefined} />
      {#if renaming && session.colors.length}
        <!-- Tapping the chosen one again clears it -->
        <ColorPicker
          title="Favorite color"
          colors={session.colors}
          selected={session.favorite}
          onpick={(id) => session.setFavorite(id === session.favorite ? null : id)}
        />
      {/if}
    {:else}
      <h2>
        Welcome back<br />
        <span class="who">
          {#if favorite}<ColorBadge color={favorite} />{/if}
          {session.name}
        </span>
      </h2>
    {/if}
    <ErrorMessage />
    <!-- The first button is the one the keyboard's Enter key presses -->
    {#if linked}
      <button class="btn primary" value="join" disabled={!session.connected}>Join room {linked} <LogIn size={22} /></button>
      {@render create('secondary')}
    {:else}
      {@render create('primary')}
      <button class="btn secondary" value="join">Join room <LogIn size={22} /></button>
    {/if}
  </form>
  <button type="button" class="games" onclick={() => browser?.open()}><LayoutGrid size={18} /> About the games</button>
  <GameBrowser bind:this={browser} title="The games" />
</main>

<style>
  .corner {
    position: absolute;
    top: max(1rem, env(safe-area-inset-top));
    right: 0.75rem;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    background: transparent;
  }

  /* Quieter than the two ways into a room, and closer to them than they are to the title */
  .games {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.4rem;
    min-height: 2.75rem;
    margin-top: -2.5rem;
    border: 0;
    background: transparent;
    font-weight: 600;
    color: var(--muted);
  }

  h2 {
    overflow-wrap: anywhere;
    margin-bottom: 1rem;
  }

  .who {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    max-width: 100%;
  }

  .home {
    justify-content: center;
    gap: 3.5rem;
  }

  form {
    flex: none;
    gap: 0.75rem;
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
