<!-- The waiting room before a game -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import ColorPicker from '../components/ColorPicker.svelte'
  import ErrorMessage from '../components/ErrorMessage.svelte'
  import HostSettings from '../components/HostSettings.svelte'
  import LeaveButton from '../components/LeaveButton.svelte'
  import PlayerList from '../components/PlayerList.svelte'
  import RoomQr from '../components/RoomQr.svelte'
  import StartGame from '../components/StartGame.svelte'
  import { gameTypes } from '../lib/options'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<main class="screen">
  <header>
    <h2>{gameTypes[lobby.gameType]}</h2>
  </header>

  <RoomQr code={lobby.code} />

  <div>
    <p class="muted">Room code</p>
    <h2 class="code">{lobby.code}</h2>
  </div>

  <PlayerList {lobby} />

  {#if session.isHost}
    <HostSettings {lobby} />
  {/if}

  {#if session.me?.playing}
    <ColorPicker {lobby} />
  {/if}

  <div class="actions">
    <ErrorMessage />
    <p class="muted" role="status">
      {#if lobby.ready}
        {session.isHost ? 'Ready to start!' : 'Waiting for the host to start…'}
      {:else if session.contestants.length < lobby.minPlayers}
        Waiting for {lobby.minPlayers === 1 ? 'a player' : `at least ${lobby.minPlayers} players`}…
      {:else if lobby.teams && session.contestants.every((p) => p.color !== null)}
        Waiting for at least two teams…
      {:else}
        Waiting for everyone to pick a color…
      {/if}
    </p>
    {#if session.isHost}
      <StartGame {lobby} />
    {/if}
    <LeaveButton />
  </div>
</main>

<style>
  h2.code {
    font-size: 2.5rem;
  }
</style>
