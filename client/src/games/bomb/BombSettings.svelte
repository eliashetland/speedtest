<!-- How the bomb is passed, for the host to pick -->
<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import type { BombMode, BombPhones, Lobby } from '../../../../shared/events.ts'
  import { bombModes, bombPhones } from '../../lib/options'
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
  <legend><optionIcons.phones size={16} />Where the bomb shows up</legend>
  {#each Object.entries(bombPhones) as [id, name] (id)}
    <label>
      <input type="radio" name="bomb-phones" checked={lobby.bombPhones === id} onchange={() => session.setBombPhones(id as BombPhones)} />
      {name}
    </label>
  {/each}
</fieldset>
