<!-- Duel for a managing host: the two face each other, and the winner gets a moment -->
<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown'
  import type { Duel, Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'
  import { playoffTitle } from '../../lib/rank'
  import { session } from '../../lib/session.svelte'
  import { burst } from '../common/burst'

  let { lobby, duel }: { lobby: Lobby; duel: Duel } = $props()

  let fighters = $derived(duel.playerIds.map((id) => lobby.players.find((p) => p.id === id)))
  let arena: HTMLElement
  let hidden = $derived(duel.secret && duel.stage !== 'won')

  $effect(() => {
    if (duel.stage !== 'won') return
    const side = duel.playerIds.indexOf(duel.winnerId ?? '')
    const element = arena.querySelectorAll('.fighter')[side]
    const hex = session.colorOf(fighters[side]?.color ?? null)?.hex
    if (element && hex) burst(element, [hex, '#ffffff', '#fdd835'])
  })
</script>

<div class="arena" role="status" bind:this={arena}>
  {#if duel.place}
    <strong class="playoff">{playoffTitle(duel.place)}</strong>
  {/if}

  {#key duel.number}
    {#each fighters as player, i (i)}
      {#if player}
        {const color = $derived(hidden ? undefined : session.colorOf(player.color))}
        {const result = $derived(duel.stage !== 'won' ? '' : duel.winnerId === player.id ? 'winner' : 'loser')}
        <div class={['fighter', i === 0 ? 'first' : 'second', result]} style:--color={color?.hex}>
          {#if result === 'winner'}<span class="crown"><Crown size={40} /></span>{/if}
          <span class="badge-big"><ColorBadge {color} /></span>
          <strong class="who">{hidden ? '?' : player.name}</strong>
          <strong class="score">{#if hidden}?{:else}<RollingNumber value={player.score} />{/if}</strong>
        </div>
      {/if}
    {/each}
  {/key}

  <div class="between">
    {#if duel.stage === 'ready'}
      <strong class="versus">VS</strong>
    {:else if duel.stage === 'live'}
      <strong class="go">TAP!</strong>
    {:else if duel.winnerMs !== null}
      <strong class="time-won">{(duel.winnerMs / 1000).toFixed(2)}s</strong>
    {/if}
  </div>
</div>

<style>
  .arena {
    display: grid;
    flex: none;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 0.5rem;
    /* Room for the winner to grow without being cut off */
    padding: 2rem 1.25rem;
  }

  .playoff {
    grid-area: 2 / 1 / 3 / -1;
    margin-top: 1.5rem;
    color: #fdd835;
    font-family: var(--display);
    font-size: 1.5rem;
    text-align: center;
  }

  .fighter {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 1.5rem 0.5rem;
    border: 3px solid var(--color, var(--line));
    border-radius: 1.5rem;
    background: var(--surface);
    font-family: var(--display);
    transition:
      scale 0.3s cubic-bezier(0.3, 1.8, 0.5, 1),
      opacity 0.3s;
  }

  .first {
    grid-area: 1 / 1;
    animation: from-left 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
  }

  .second {
    grid-area: 1 / 3;
    animation: from-right 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
  }

  .between {
    grid-area: 1 / 2;
    min-width: 4rem;
    font-family: var(--display);
    font-size: 2rem;
    text-align: center;
  }

  .badge-big {
    scale: 2.5;
    margin: 1.5rem;
  }

  .who {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 1.25rem;
  }

  .score {
    font-size: 2.5rem;
  }

  .winner {
    scale: 1.08;
    box-shadow: 0 0 0 0.5rem var(--color);
  }

  .loser {
    scale: 0.9;
    opacity: 0.35;
  }

  .crown {
    position: absolute;
    top: -1.75rem;
    color: #fdd835;
    animation: drop 0.4s cubic-bezier(0.3, 1.8, 0.5, 1);
  }

  .versus {
    display: block;
    animation: slam 0.5s ease-in;
  }

  .go {
    display: block;
    color: #2ee66b;
    animation: throb 0.3s ease-in-out infinite alternate;
  }

  .time-won {
    display: block;
    font-size: 1.25rem;
    animation: slam 0.3s ease-in;
  }

  @keyframes from-left {
    from {
      translate: -120% 0;
    }
  }

  @keyframes from-right {
    from {
      translate: 120% 0;
    }
  }

  @keyframes slam {
    from {
      scale: 4;
      opacity: 0;
    }
  }

  @keyframes throb {
    to {
      scale: 1.3;
    }
  }

  @keyframes drop {
    from {
      translate: 0 -3rem;
      opacity: 0;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .arena {
      align-self: center;
      width: 100%;
      gap: 1.5rem;
    }

    .between {
      font-size: 3.5rem;
    }

    .who {
      font-size: 2rem;
    }

    .score {
      font-size: 5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fighter,
    .crown,
    .versus,
    .go,
    .time-won {
      animation: none;
    }
  }
</style>
