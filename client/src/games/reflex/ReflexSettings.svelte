<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import { reflexRounds } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend><optionIcons.rounds size={16} />Rounds</legend>
  {#each reflexRounds as rounds (rounds)}
    <label><input type="radio" bind:group={session.rounds} value={rounds} /> {rounds}</label>
  {/each}
</fieldset>
