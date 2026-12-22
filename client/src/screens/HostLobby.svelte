<!-- The waiting room on a big screen, for the host: how to join, who is in, and what to play,
     side by side -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import Copy from '@lucide/svelte/icons/copy'
  import Zap from '@lucide/svelte/icons/zap'
  import { toDataURL } from 'qrcode'
  import type { Lobby } from '../../../shared/events.ts'
  import ColorChoice from '../components/ColorChoice.svelte'
  import GamePicker from '../components/GamePicker.svelte'
  import GameSettings from '../components/GameSettings.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import LobbyStatus from '../components/LobbyStatus.svelte'
  import PlayerList from '../components/PlayerList.svelte'
  import PrivacyToggle from '../components/PrivacyToggle.svelte'
  import StartGame from '../components/StartGame.svelte'
  import { pageAddress, roomLink } from '../lib/room-link'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let picking = $state(false)
  let link = $derived(roomLink(lobby.code))

  // Shows for a moment that the link is on the clipboard
  let copied = $state(false)
  let timer: ReturnType<typeof setTimeout>
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      return
    }
    copied = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied = false), 1800)
  }
</script>

<main class="board">
  <header>
    <LeaveButton />
    <h1><Zap size={32} fill="currentColor" aria-hidden="true" />Speedtest</h1>
    <PrivacyToggle {lobby} />
  </header>

  <section class="join" aria-label="How to join">
    <h2>Scan to join</h2>
    {#await toDataURL(link, { width: 960, margin: 2 }) then src}
      <img {src} alt="QR code for joining this room" />
    {/await}
    <p class="muted">or open</p>
    <button type="button" class={['address', copied && 'copied']} onclick={copy} aria-label="Copy the link to this room">
      <strong>{pageAddress(link)}</strong>
      {#if copied}<Check size={20} aria-hidden="true" />{:else}<Copy size={20} aria-hidden="true" />{/if}
      <span class="note" role="status">{copied ? 'Copied' : ''}</span>
    </button>
    <p class="muted">and type</p>
    <h2 class="code">{lobby.code}</h2>
    <p class="count"><strong>{session.contestants.length}</strong> {session.contestants.length === 1 ? 'player' : 'players'} in</p>
  </section>

  <section class="who">
    <PlayerList {lobby} bind:picking />
    <ColorChoice {lobby} bind:picking />
  </section>

  <section class="game">
    <div class="setup">
      <h3>Game</h3>
      <GamePicker {lobby} />
      <GameSettings {lobby} />
    </div>
    <div class="go">
      <LobbyStatus {lobby} />
      <StartGame {lobby} />
    </div>
  </section>
</main>

<style>
  .board {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    gap: 1.5rem 2.5rem;
    height: 100dvh;
    padding: 1.25rem 2.5rem 1.5rem;
    animation: arrive 0.4s ease-out;
  }

  header {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  /* The corner buttons' icons grow with the screen like everything else */
  header :global(button .lucide) {
    width: 1.75rem;
    height: 1.75rem;
  }

  h1 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.75rem;
    font-weight: 800;
  }

  section {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .join {
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    text-align: center;
  }

  /* As big as the column and the height of the screen allow */
  img {
    width: min(100%, 48dvh);
    aspect-ratio: 1;
    border-radius: 1.5rem;
  }

  .address {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.9rem;
    border: 2px dashed var(--line);
    border-radius: 0.75rem;
    background: transparent;
    transition:
      border-color 0.2s,
      color 0.2s;
  }

  .address:hover {
    border-color: var(--muted);
  }

  .copied {
    border-style: solid;
    border-color: #2ee66b;
    color: #2ee66b;
  }

  .join .code {
    font-size: clamp(3rem, 6.5vw, 9rem);
    line-height: 1;
    margin-right: -0.2em; /* evens out the letter spacing after the last one */
  }

  .count strong {
    font-family: var(--display);
    font-size: 1.5rem;
  }

  .who {
    gap: 0.5rem;
    overflow-y: auto;
    /* Room for outlines, labels and sliding rows */
    margin: 0 -1.25rem;
    padding: 0 1.25rem;
  }

  .game {
    gap: 1rem;
  }

  .setup {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1rem;
    min-height: 0;
    overflow-y: auto;
  }

  .setup h3 {
    margin-bottom: -0.5rem;
  }

  .go {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    text-align: center;
  }

  @keyframes arrive {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .board {
      animation: none;
    }
  }
</style>
