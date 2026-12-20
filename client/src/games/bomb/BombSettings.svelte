<script lang="ts">
  import { bombModes } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend>How the bomb is passed</legend>
  {#each Object.entries(bombModes) as [id, label] (id)}
    <label><input type="radio" bind:group={session.bombMode} value={id} /> {label}</label>
  {/each}
</fieldset>
