<!-- The host's choices: which game, and whether to play in it -->
<script lang="ts">
  import type { GameType, Lobby } from '../../../shared/events.ts'
  import { gameTypes } from '../lib/options'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<fieldset class="segmented games">
  <legend>Game type</legend>
  {#each Object.entries(gameTypes) as [id, label] (id)}
    <label>
      <input type="radio" name="room-game" checked={lobby.gameType === id} onchange={() => session.changeGame(id as GameType)} />
      {label}
    </label>
  {/each}
</fieldset>

{#if session.me}
  <fieldset class="segmented">
    <legend>Your role</legend>
    <label>
      <input type="radio" name="role" checked={session.me.playing} onchange={() => session.setPlaying(true)} />
      Play
    </label>
    <label>
      <input type="radio" name="role" checked={!session.me.playing} onchange={() => session.setPlaying(false)} />
      Only manage
    </label>
  </fieldset>
{/if}
