<!-- What the room is waiting for -->
<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'
  import ErrorMessage from './ErrorMessage.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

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
