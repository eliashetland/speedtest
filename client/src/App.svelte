<!-- Decides which screen to show -->
<script lang="ts">
  import { onMount } from 'svelte'
  import GameIntro from './games/GameIntro.svelte'
  import GameScreen from './games/GameScreen.svelte'
  import { bigScreen } from './lib/big-screen'
  import { session } from './lib/session.svelte'
  import { keepAwake } from './lib/wake-lock'
  import HostLobby from './screens/HostLobby.svelte'
  import Home from './screens/Home.svelte'
  import JoinRoom from './screens/JoinRoom.svelte'
  import Lobby from './screens/Lobby.svelte'
  import Results from './screens/Results.svelte'

  onMount(() => session.listen())

  // Screens stay on as long as you are in a room, also between rounds
  let inRoom = $derived(session.lobby !== null)
  $effect(() => {
    if (inRoom) return keepAwake()
  })
</script>

<!-- Ask before a reload or closed tab drops you out of a room -->
<svelte:window onbeforeunload={(e) => { if (session.lobby) e.preventDefault() }} />

{#if !session.connected}
  <p class="connecting" role="status">Connecting…</p>
{/if}

{#if session.lobby?.phase === 'intro'}
  <GameIntro lobby={session.lobby} />
{:else if session.lobby?.phase === 'playing'}
  <GameScreen lobby={session.lobby} />
{:else if session.lobby?.phase === 'finished'}
  <Results lobby={session.lobby} />
{:else if session.lobby && session.isHost && bigScreen.current}
  <HostLobby lobby={session.lobby} />
{:else if session.lobby}
  <Lobby lobby={session.lobby} />
{:else if session.mode === 'menu'}
  <Home />
{:else}
  <JoinRoom />
{/if}
