<!-- How the bomb is passed. The host picks, everyone else sees the choice -->
<script lang="ts">
  import type { BombMode, Lobby } from '../../../../shared/events.ts'
  import { bombModes } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let chosen = $derived(bombModes[lobby.bombMode])
</script>

{#if session.isHost}
  <fieldset class="segmented">
    <legend>How the bomb is passed</legend>
    {#each Object.entries(bombModes) as [id, mode] (id)}
      <label>
        <input type="radio" name="bomb-mode" checked={lobby.bombMode === id} onchange={() => session.setBombMode(id as BombMode)} />
        {mode.name}
      </label>
    {/each}
  </fieldset>
  <p class="muted">{chosen.summary}</p>
{:else}
  <div>
    <h3>How the bomb is passed</h3>
    <p><strong>{chosen.name}</strong></p>
    <p class="muted summary">{chosen.summary}</p>
  </div>
{/if}

<style>
  .summary {
    text-align: left;
  }
</style>
