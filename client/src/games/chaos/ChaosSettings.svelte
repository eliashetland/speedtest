<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import { durations } from '../../lib/options'
  import { session } from '../../lib/session.svelte'
  import TeamColors from './TeamColors.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<fieldset class="segmented">
  <legend>Teams</legend>
  <label><input type="radio" name="teams" checked={!lobby.teams} onchange={() => session.setTeams(false)} /> Off</label>
  <label><input type="radio" name="teams" checked={lobby.teams} onchange={() => session.setTeams(true)} /> On</label>
</fieldset>

<fieldset class="segmented">
  <legend>Game length</legend>
  {#each durations as seconds (seconds)}
    <label><input type="radio" bind:group={session.duration} value={seconds} /> {seconds}s</label>
  {/each}
</fieldset>

{#if lobby.clickables}
  <TeamColors clickables={lobby.clickables} />
{/if}
