<!-- The waiting room before a game -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import ColorChoice from '../components/ColorChoice.svelte'
  import GamePicker from '../components/GamePicker.svelte'
  import GameSettings from '../components/GameSettings.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import LobbyStatus from '../components/LobbyStatus.svelte'
  import PlayerList from '../components/PlayerList.svelte'
  import PrivacyToggle from '../components/PrivacyToggle.svelte'
  import RoomInvite from '../components/RoomInvite.svelte'
  import StartGame from '../components/StartGame.svelte'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  // Opened from my icon in the player list. Without a color it is always open
  let picking = $state(false)
  // How far the invite can shrink by scrolling
  let collapse = $state(0)
  // The host's bar lies over the page, which leaves this much room for it at the end
  let bar = $state(0)
</script>

<!-- Always tall enough to scroll the invite down to its smallest -->
<main class="screen" style:min-height="calc(100dvh + {collapse}px)" style:padding-bottom={session.isHost ? `${bar}px` : null}>
  <RoomInvite code={lobby.code} bind:collapse>
    {#snippet left()}
      <LeaveButton />
    {/snippet}
    {#snippet right()}
      {#if session.isHost}
        <PrivacyToggle {lobby} />
      {/if}
    {/snippet}
  </RoomInvite>

  <section class="panel">
    <h3>Game</h3>
    <GamePicker {lobby} />
    <GameSettings {lobby} />
  </section>

  <section class="panel">
    <div>
      <PlayerList {lobby} bind:picking />
      <ColorChoice {lobby} bind:picking />
    </div>
  </section>

  <div class={['actions', { pinned: session.isHost }]} bind:offsetHeight={null, (height) => (bar = height!)}>
    <LobbyStatus {lobby} />
    {#if session.isHost}
      <StartGame {lobby} />
    {/if}
  </div>
</main>

<style>
  /* The invite starts at the very top, and has its own room above */
  /* Fades in on arrival. Only opacity: moving it would unfix the host's bar */
  main {
    padding-top: 0;
    animation: arrive 0.3s ease-out;
  }

  @keyframes arrive {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    main {
      animation: none;
    }
  }

  .actions {
    padding-top: 1.75rem;
  }

  /* The host's start button is always in reach, over whatever is scrolled behind it */
  .pinned {
    position: fixed;
    inset: auto 0 0;
    z-index: 2;
    padding: 0.75rem 1.25rem max(0.75rem, env(safe-area-inset-bottom));
    background: var(--bg);
  }

  /* Groups are set apart by space: more between them than inside them */
  .panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.75rem;
  }

  .panel h3 {
    margin-bottom: -0.75rem;
  }
</style>
