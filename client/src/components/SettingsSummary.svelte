<!-- What the host has picked, for those who can't change it -->
<script lang="ts">
  import { bombModes } from '../lib/options'
  import type { Lobby } from '../../../shared/events.ts'

  let { lobby }: { lobby: Lobby } = $props()

  // Label and value, for the settings the chosen game has
  let rows = $derived.by(() => {
    const { settings, gameType } = lobby
    if (gameType === 'bomb') return [['Passing', bombModes[lobby.bombMode].name]]
    if (!settings) return []
    const { duration, duels, rounds, mines } = settings
    return {
      chaos: [['Teams', lobby.teams ? lobby.teamColors.length : 'Off'], ['Game length', `${duration}s`]],
      duel: [['Duels per player', duels]],
      solo: [['Mines', mines ? 'On' : 'Off'], ['Time per player', `${duration}s`]],
      reflex: [['Rounds', rounds]],
      'last-standing': [],
    }[gameType]
  })
</script>

{#if rows.length}
  <dl>
    {#each rows as [label, value] (label)}
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    {/each}
  </dl>
{/if}

<style>
  dl {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }

  dt {
    color: var(--muted);
  }

  dd {
    font-weight: 700;
  }
</style>
