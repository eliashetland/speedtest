<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import NumberPicker from '../../components/NumberPicker.svelte'
  import { durations } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
</script>

<fieldset class="segmented">
  <legend><optionIcons.turn size={16} />Time per player</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>

<div>
  <h3><optionIcons.mines size={16} />Bombs (−2 points)</h3>
  <NumberPicker
    label="Bombs"
    noun="bombs"
    value={session.mines}
    min={0}
    max={session.maxMines}
    show={(mines) => mines || 'Off'}
    onchange={(mines) => (session.chosenMines = mines)}
  />
</div>

{#if session.mines}
  <fieldset class="segmented">
    <legend><optionIcons.color size={16} />Bomb color</legend>
    <label><input type="radio" bind:group={session.mineColored} value={false} /> Red</label>
    <label><input type="radio" bind:group={session.mineColored} value={true} /> Player's color</label>
  </fieldset>
{/if}
