<script lang="ts">
  import { optionIcons } from '../../lib/option-icons'
  import NumberPicker from '../../components/NumberPicker.svelte'
  import type { Lobby } from '../../../../shared/events.ts'
  import { durations, MAX_TEAMS } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  // One number for both settings: a single team means teams are off
  function setTeams(count: number) {
    if (count < 2) return session.setTeams(false)
    if (!lobby.teams) session.setTeams(true)
    session.setTeamCount(count)
  }
</script>

<div>
  <h3><optionIcons.teams size={16} />Teams</h3>
  <NumberPicker
    label="Number of teams"
    noun="teams"
    value={lobby.teams ? lobby.teamColors.length : 1}
    min={1}
    max={MAX_TEAMS}
    show={(count) => (count < 2 ? 'Off' : count)}
    onchange={setTeams}
  />
</div>

<fieldset class="segmented">
  <legend><optionIcons.length size={16} />Game length</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>
