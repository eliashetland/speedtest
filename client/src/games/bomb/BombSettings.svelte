<!-- How the bomb is passed and how many lives there are, for the host to pick -->
<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import type { BombMode, Lobby } from '../../../../shared/events.ts'
  import { bombLives, bombModes } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<fieldset class="segmented">
  <legend><optionIcons.passing size={16} />How the bomb is passed</legend>
  {#each Object.entries(bombModes) as [id, name] (id)}
    <label>
      <input type="radio" name="bomb-mode" checked={lobby.bombMode === id} onchange={() => session.setBombMode(id as BombMode)} />
      {name}
    </label>
  {/each}
</fieldset>

<fieldset class="segmented">
  <legend><optionIcons.lives size={16} />Lives</legend>
  {#each bombLives as lives (lives)}
    <label><input type="radio" bind:group={session.lives} value={lives} /> {lives}</label>
  {/each}
</fieldset>
