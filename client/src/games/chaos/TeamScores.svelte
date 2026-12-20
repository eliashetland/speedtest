<!-- Every team, its players and its points -->
<script lang="ts">
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import type { Team } from '../../lib/teams'

  let { teams }: { teams: Team[] } = $props()
</script>

<div class="teams">
  {#each teams as team (team.color.id)}
    <div class={['team', session.me?.color === team.color.id && 'mine']}>
      <ColorBadge color={team.color} />
      <strong>{team.score}</strong>
      <span class="members">{team.members.map((p) => p.name).join(', ')}</span>
    </div>
  {/each}
</div>

<style>
  .teams {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(5.5rem, 1fr));
    gap: 0.5rem;
    width: 100%;
    min-height: 0;
    overflow-y: auto;
  }

  .team {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    min-width: 0;
    padding: 0.5rem;
    border: 2px solid transparent;
    border-radius: 1rem;
    background: var(--surface);
  }

  .mine {
    border-color: #fff;
    font-weight: 800;
  }

  strong {
    font-family: var(--display);
    font-size: 1.5rem;
  }

  .members {
    max-width: 100%;
    overflow: hidden;
    font-size: 0.875rem;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
