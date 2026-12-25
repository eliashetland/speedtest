<!-- What the host has picked, for those who can't change it -->
<script lang="ts">
  import { optionIcons } from '../lib/option-icons'
  import { bombModes } from '../lib/options'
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
    const { duration, duels, rounds, mines, mineColored, secret } = settings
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
