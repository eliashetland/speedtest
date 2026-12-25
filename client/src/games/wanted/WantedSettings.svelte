<!-- How Wanted is played and for how long, for the host to pick -->
<script lang="ts">
  import LayoutGrid from '@lucide/svelte/icons/layout-grid'
  import Smartphone from '@lucide/svelte/icons/smartphone'
  import NumberPicker from '../../components/NumberPicker.svelte'
  import { optionIcons } from '../../lib/option-icons'
  import { durations, MAX_WANTED_ROUNDS, wantedGoals, wantedLevels, wantedModes } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
  import type { WantedGoal, WantedLevel, WantedMode } from '../../../../shared/events.ts'

  const boardIcons = { race: Smartphone, turns: LayoutGrid }
</script>

<fieldset class="segmented">
  <legend><optionIcons.board size={16} />Board</legend>
  {#each Object.entries(wantedModes) as [id, name] (id)}
    {const Icon = $derived(boardIcons[id as WantedMode])}
    <label><input type="radio" bind:group={session.wantedMode} value={id as WantedMode} /> <Icon size={18} /> {name}</label>
  {/each}
</fieldset>
<p class="muted">
  {session.wantedMode === 'race' ? 'Everyone searches on their own phone, at the same time' : 'The phones make one big board, one player at a time'}
</p>

<fieldset class="segmented">
  <legend><optionIcons.goal size={16} />What counts</legend>
  {#each Object.entries(wantedGoals) as [id, name] (id)}
    <label><input type="radio" bind:group={session.wantedGoal} value={id as WantedGoal} /> {name}</label>
  {/each}
</fieldset>
<p class="muted">{session.wantedGoal === 'points' ? 'Find as many as you can before time is up' : 'Be the fastest to find it, within the time limit'}</p>

<fieldset class="segmented">
  <legend><optionIcons.level size={16} />Difficulty</legend>
  {#each Object.entries(wantedLevels) as [id, name] (id)}
    <label><input type="radio" bind:group={session.wantedLevel} value={id as WantedLevel} /> {name}</label>
  {/each}
</fieldset>

<fieldset class="segmented">
  <legend><optionIcons.turn size={16} />{session.wantedGoal === 'time' ? 'Time limit per find' : session.wantedMode === 'turns' ? 'Time per player' : 'Game length'}</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>

<div>
  <h3><optionIcons.rounds size={16} />Rounds per player</h3>
  <NumberPicker
    label="Rounds per player"
    noun="rounds"
    value={session.wantedRounds}
    min={1}
    max={MAX_WANTED_ROUNDS}
    onchange={(rounds) => (session.wantedRounds = rounds)}
  />
</div>

<style>
  label :global(.lucide) {
    flex: none;
    margin-right: 0.25rem;
    vertical-align: middle;
  }
</style>
