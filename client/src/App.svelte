<!-- Decides which screen to show -->
<script lang="ts">
  import { onMount } from 'svelte'
  import GameScreen from './games/GameScreen.svelte'
  import { session } from './lib/session.svelte'
  import CreateRoom from './screens/CreateRoom.svelte'
  import Home from './screens/Home.svelte'
  import JoinRoom from './screens/JoinRoom.svelte'
  import Lobby from './screens/Lobby.svelte'
  import Results from './screens/Results.svelte'

  onMount(() => session.listen())
</script>

<!-- Ask before a reload or closed tab drops you out of a room -->
<svelte:window onbeforeunload={(e) => { if (session.lobby) e.preventDefault() }} />

{#if !session.connected}
  <p class="connecting" role="status">Connecting…</p>
{/if}

{#if session.lobby?.phase === 'playing'}
  <GameScreen lobby={session.lobby} />
{:else if session.lobby?.phase === 'finished'}
  <Results lobby={session.lobby} />
{:else if session.lobby}
  <Lobby lobby={session.lobby} />
{:else if session.mode === 'menu'}
  <Home />
{:else if session.mode === 'create'}
  <CreateRoom />
{:else}
  <JoinRoom />
{/if}
