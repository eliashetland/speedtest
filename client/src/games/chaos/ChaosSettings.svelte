<script lang="ts">
  import { durations } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend>Game length</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>
