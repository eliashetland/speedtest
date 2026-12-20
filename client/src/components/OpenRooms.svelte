<!-- Rooms whose hosts let anyone find them. Kept up to date while on screen -->
<script lang="ts">
  import LogIn from '@lucide/svelte/icons/log-in'
  import type { OpenRoom } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import { socket } from '../lib/socket'

  let { onpick }: { onpick: (code: string) => void } = $props()

  let rooms = $state<OpenRoom[]>([])

  $effect(() => {
    const show = (list: OpenRoom[]) => (rooms = list)
    // The server forgets us on disconnect, so ask again after a reconnect
    const watch = () => socket.emit('rooms:watch')
    socket.on('rooms:open', show)
    socket.on('connect', watch)
    watch()
    return () => {
      socket.off('rooms:open', show)
      socket.off('connect', watch)
      socket.emit('rooms:unwatch')
    }
  })
</script>

{#if rooms.length}
  <section>
    <h3>Open rooms</h3>
    <ul class="players">
      {#each rooms as room (room.code)}
        {const game = $derived(gameInfo[room.gameType])}
        <li>
          <button class="card" onclick={() => onpick(room.code)}>
            <game.icon size={24} />
            <span class="name">
              <strong>{room.host}’s room</strong>
              <small>{game.name} · {room.players} {room.players === 1 ? 'player' : 'players'}</small>
            </span>
            <LogIn size={20} />
          </button>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  h3 {
    margin-bottom: 0.5rem;
  }

  button {
    width: 100%;
    min-height: 4rem;
    border: 0;
    text-align: left;
  }

  .name {
    display: flex;
    flex-direction: column;
  }

  small {
    color: var(--muted);
  }
</style>
