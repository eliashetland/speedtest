<!-- What the host has picked, for those who can't change it -->
<script lang="ts">
  import { optionIcons } from '../lib/option-icons'
  import { bombModes, wantedGoals, wantedLevels, wantedModes } from '../lib/options'
  import type { Lobby } from '../../../shared/events.ts'

  let { lobby }: { lobby: Lobby } = $props()

  // Icon, label and value, for the settings the chosen game has
  let rows = $derived.by(() => {
    const { settings, gameType } = lobby
    if (gameType === 'bomb') return [
        [optionIcons.passing, 'Passing', bombModes[lobby.bombMode]],
        [optionIcons.lives, 'Lives', settings?.lives ?? 1],
      ] as const
    if (!settings) return []
    const { duration, duels, rounds, mines, mineColored, secret, wantedMode, wantedLevel, wantedGoal, wantedRounds } = settings
    return {
      chaos: [
        [optionIcons.teams, 'Teams', lobby.teams ? lobby.teamColors.length : 'Off'],
        [optionIcons.length, 'Game length', `${duration}s`],
      ] as const,
      duel: [
        [optionIcons.duels, 'Duels per player', duels],
        [optionIcons.secret, 'Duellists', secret ? 'Secret' : 'Announced'],
      ] as const,
      solo: [
        [optionIcons.mines, 'Bombs', mines || 'Off'] as const,
        ...(mines ? [[optionIcons.color, 'Bomb color', mineColored ? "Player's" : 'Red'] as const] : []),
        [optionIcons.turn, 'Time per player', `${duration}s`] as const,
      ],
      reflex: [[optionIcons.rounds, 'Rounds', rounds]] as const,
      wanted: [
        [optionIcons.board, 'Board', wantedModes[wantedMode]] as const,
        [optionIcons.goal, 'What counts', wantedGoals[wantedGoal]] as const,
        [optionIcons.level, 'Difficulty', wantedLevels[wantedLevel]] as const,
        [optionIcons.turn, wantedGoal === 'time' ? 'Time limit' : wantedMode === 'turns' ? 'Time per player' : 'Game length', `${duration}s`] as const,
        [optionIcons.rounds, 'Rounds per player', wantedRounds] as const,
      ],
      'last-standing': [],
    }[gameType]
  })
</script>

{#if rows.length}
  <dl>
    {#each rows as [Icon, label, value] (label)}
      <div>
        <dt><Icon size={18} />{label}</dt>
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
