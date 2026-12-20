<!-- Everyone in the room. In teams they are listed team by team, each under its color, and
     you can move to another team -->
<script lang="ts">
  import { backOut } from 'svelte/easing'
  import { scale } from 'svelte/transition'
  import type { Lobby } from '../../../shared/events.ts'
  import { slideMs } from '../lib/motion'
  import { session } from '../lib/session.svelte'
  import ColorBadge from './ColorBadge.svelte'
  import PlayerRows from './PlayerRows.svelte'

  let { lobby, picking = $bindable() }: { lobby: Lobby; picking: boolean } = $props()

  // How many more the chosen game needs
  let missing = $derived(Math.max(0, lobby.minPlayers - session.contestants.length))
  // Teams with fewer players than the biggest one have room for more, and an empty team
  // always does
  let teamSize = $derived(Math.max(1, ...lobby.teamColors.map((_, team) => lobby.players.filter((p) => p.team === team).length)))
  // A host who only manages is on no team
  let managers = $derived(lobby.players.filter((p) => !p.playing))
</script>

<section>
  <h3>Players</h3>
  {#if !lobby.teams}
    <PlayerRows {lobby} players={lobby.players} {missing} bind:picking />
  {:else}
    <div class="teams">
      {#if managers.length}
        <PlayerRows {lobby} players={managers} missing={0} bind:picking />
      {/if}
      {#each lobby.teamColors as color, team (team)}
        {const members = $derived(lobby.players.filter((p) => p.team === team))}
        {const mine = $derived(session.me?.team === team)}
        <div role="group" aria-label="Team {team + 1}">
          <div class="heading">
            {#key color}
              <span class="pop" in:scale={{ start: 0.2, duration: slideMs() * 1.5, easing: backOut }}>
                {#if mine}
                  <button
                    type="button"
                    class="recolor"
                    aria-label="Change your team's color"
                    aria-expanded={picking}
                    disabled={!color}
                    onclick={() => (picking = !picking)}
                  >
                    <ColorBadge color={session.colorOf(color)} />
                  </button>
                {:else}
                  <ColorBadge color={session.colorOf(color)} />
                {/if}
              </span>
            {/key}
            <h4>Team {team + 1}</h4>
            {#if mine}
              <span class="muted">Your team</span>
            {:else if session.me?.playing}
              <button type="button" class="join" disabled={!session.connected} onclick={() => session.joinTeam(team)}>Join</button>
            {/if}
          </div>
          <PlayerRows
            {lobby}
            players={members}
            missing={teamSize - members.length}
            vacancy={members.length ? 'Available spot' : undefined}
            onfill={!mine && session.me?.playing ? () => session.joinTeam(team) : undefined}
            bind:picking
          />
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  h3 {
    margin-bottom: 0.75rem; /* room for the label over the first row */
  }

  .teams {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .heading {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 2.75rem;
    margin-bottom: 0.25rem;
  }

  h4 {
    flex: 1;
    font-size: 1rem;
  }

  .pop {
    display: flex;
    flex: none;
  }

  /* Bigger to hit than the icon looks, without taking more room */
  .recolor {
    display: flex;
    margin: -0.5rem;
    padding: 0.5rem;
    border: 0;
    background: transparent;
  }

  .recolor:disabled {
    opacity: 1;
  }

  .heading .muted {
    font-size: 0.875rem;
  }

  .join {
    min-height: 2.75rem;
    padding: 0 0 0 1.5rem;
    border: 0;
    background: transparent;
    font-size: 0.875rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
</style>
