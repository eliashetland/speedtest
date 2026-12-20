<!-- How the bomb is passed, for the host to pick -->
<script lang="ts">
  import type { BombMode, Lobby } from '../../../../shared/events.ts'
  import { bombModes } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let chosen = $derived(bombModes[lobby.bombMode])
</script>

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
