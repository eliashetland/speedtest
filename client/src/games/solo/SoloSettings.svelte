<script lang="ts">
  import { durations } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<p class="muted">Tapping an empty space costs 1 point.</p>

<fieldset class="segmented">
  <legend>Time per player</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>

<fieldset class="segmented">
  <legend>Mines (−2 points)</legend>
  <label><input type="radio" bind:group={session.mines} value={false} /> Off</label>
  <label><input type="radio" bind:group={session.mines} value={true} /> On</label>
</fieldset>
