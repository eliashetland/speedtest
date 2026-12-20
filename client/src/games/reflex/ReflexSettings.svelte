<script lang="ts">
  import { reflexRounds } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend>Rounds</legend>
  {#each reflexRounds as rounds (rounds)}
    <label><input type="radio" bind:group={session.rounds} value={rounds} /> {rounds}</label>
  {/each}
</fieldset>
