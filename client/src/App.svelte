<script lang="ts">
  import { onMount } from 'svelte'
  import type { Lobby } from '../../shared/events.ts'
  import { socket } from './socket'

  let name = $state('')
  let code = $state('')
  let lobby = $state<Lobby | null>(null)
  let error = $state('')
  let connected = $state(socket.connected)

  function join() {
    error = ''
    socket.emit('lobby:join', name, code, (result) => {
      if (!result.ok) error = result.error
    })
  }

  function leave() {
    socket.emit('lobby:leave')
    lobby = null
  }

  onMount(() => {
    const onConnect = () => {
      connected = true
      // The server forgets us on disconnect, so rejoin after a reconnect
      if (lobby) join()
    }
    const onDisconnect = () => (connected = false)
    const onUpdate = (next: Lobby) => (lobby = next)

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('lobby:update', onUpdate)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('lobby:update', onUpdate)
    }
  })
</script>

<main>
  <h1>speedtest</h1>
  {#if !connected}
    <p>Connecting…</p>
  {/if}

  {#if lobby}
    <h2>Lobby {lobby.code}</h2>
    <ul>
      {#each lobby.players as player (player.id)}
        <li>{player.name}{player.id === socket.id ? ' (you)' : ''}</li>
      {/each}
    </ul>
    <button onclick={leave}>Leave</button>
  {:else}
    <form onsubmit={(e) => { e.preventDefault(); join() }}>
      <input bind:value={name} placeholder="Your name" maxlength="20" required />
      <input bind:value={code} placeholder="Lobby code" maxlength="8" required />
      <button disabled={!connected}>Join</button>
    </form>
    {#if error}<p role="alert">{error}</p>{/if}
  {/if}
</main>
