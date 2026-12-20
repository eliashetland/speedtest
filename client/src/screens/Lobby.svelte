<!-- The waiting room before a game -->
<script lang="ts">
  import type { ColorId, Lobby } from '../../../shared/events.ts'
  import ColorPicker from '../components/ColorPicker.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import GamePicker from '../components/GamePicker.svelte'
  import GameSettings from '../components/GameSettings.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import { slide } from 'svelte/transition'
  import PlayerList from '../components/PlayerList.svelte'
  import PrivacyToggle from '../components/PrivacyToggle.svelte'
  import RoomInvite from '../components/RoomInvite.svelte'
  import StartGame from '../components/StartGame.svelte'
  import { slideMs } from '../lib/motion'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  // Opened from my icon in the player list. Without a color it is always open
  let picking = $state(false)
  // How far the invite can shrink by scrolling
  let collapse = $state(0)
  // The host's bar lies over the page, which leaves this much room for it at the end
  let bar = $state(0)

  let showColors = $derived(session.me?.playing && (picking || !session.me.color))

  // A color belongs to one player, or in teams to one team
  const taken = (id: ColorId) =>
    lobby.teams
      ? lobby.teamColors.some((color, team) => color === id && team !== session.me?.team)
      : lobby.players.some((p) => p.color === id && !session.isMe(p.id))

  // Runs again whenever one of the choices changes
  $effect(() => {
    if (session.isHost) session.shareSettings()
  })

  function pick(id: ColorId) {
    session.pickColor(id)
    picking = false
  }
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
      {#if showColors}
        <div class="picker" transition:slide={{ duration: slideMs() }}>
          <ColorPicker
            title={lobby.teams ? 'Pick your team’s color' : 'Pick your color'}
            colors={lobby.colors}
            selected={session.me?.color}
            {taken}
            onpick={pick}
          />
        </div>
      {/if}
    </div>
  </section>

  <div class={['actions', { pinned: session.isHost }]} bind:offsetHeight={null, (height) => (bar = height!)}>
    <ErrorMessage />
    <p class="muted" role="status">
      {#if lobby.ready}
        {session.isHost ? 'Ready to start!' : 'Waiting for the host to start…'}
      {:else if session.contestants.length < lobby.minPlayers}
        Waiting for {lobby.minPlayers === 1 ? 'a player' : `at least ${lobby.minPlayers} players`}…
      {:else if lobby.teams && lobby.teamColors.some((_, team) => !session.contestants.some((p) => p.team === team))}
        Every team needs a player
      {:else if lobby.unevenTeams}
        Teams can differ by at most 1 player
      {:else}
        Waiting for {lobby.teams ? 'every team' : 'everyone'} to pick a color…
      {/if}
    </p>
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

  /* As wide as the screen, so the row of colors isn't clipped while sliding */
  .picker {
    margin: 0 -1.25rem;
    padding: 1rem 1.25rem 0;
  }

  .panel h3 {
    margin-bottom: -0.75rem;
  }
</style>
