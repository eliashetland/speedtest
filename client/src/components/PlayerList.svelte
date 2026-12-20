<!-- Everyone in the room. The host can remove the others. -->
<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import UserX from '@lucide/svelte/icons/user-x'
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'
  import ColorBadge from './ColorBadge.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<ul class="players">
  {#each lobby.players as player (player.id)}
    <li class="card">
      {#if player.playing}
        <ColorBadge color={session.colorOf(player.color)} />
      {/if}
      <span class="name">{player.name}{session.isMe(player.id) ? ' (you)' : ''}</span>
      {#if !player.playing}<span class="muted">Managing</span>{/if}
      {#if player.id === lobby.hostId}
        <span class="host" role="img" aria-label="Host"><Crown size={20} /></span>
      {:else if session.isHost}
        <button class="kick" aria-label="Remove {player.name}" disabled={!session.connected} onclick={() => session.kick(player.id)}>
          <UserX size={20} />
        </button>
      {/if}
    </li>
  {/each}
</ul>

<style>
  .host {
    display: flex;
    color: #fdd835;
  }

  .kick {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    margin-right: -0.75rem;
    border: 0;
    background: transparent;
    color: var(--muted);
  }
</style>
