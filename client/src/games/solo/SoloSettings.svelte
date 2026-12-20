<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import { durations } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend><optionIcons.turn size={16} />Time per player</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>

<fieldset class="segmented">
  <legend><optionIcons.mines size={16} />Mines (−2 points)</legend>
  <label><input type="radio" bind:group={session.mines} value={false} /> Off</label>
  <label><input type="radio" bind:group={session.mines} value={true} /> On</label>
</fieldset>
