<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import Board from '../common/Board.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import Scoreboard from '../common/Scoreboard.svelte'
  import { Taps } from '../common/taps.svelte'
  import RoundCard from '../common/RoundCard.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])

  let alive = $derived(lobby.players.filter((p) => lobby.survival?.aliveIds.includes(p.id)))
  let isOut = $derived(session.me?.playing && !lobby.survival?.aliveIds.includes(session.me.id))
</script>

<GameLayout>
  <!-- Who is still in -->
  {#snippet header()}
    <strong class="time">{alive.length}</strong>
    {#each alive as player (player.id)}
      <ColorBadge color={session.colorOf(player.color)} />
    {/each}
    {#if isOut}<span class="muted">You're out</span>{/if}
  {/snippet}

  {#if lobby.survival && (lobby.survival.stage !== 'live' || !session.me?.playing)}
    <div class={['announce', session.me?.playing && 'floating']}>
      <RoundCard {lobby} survival={lobby.survival} />
    </div>
  {/if}

  {#if session.me?.playing}
    <Board {taps} colors={lobby.colors} />
  {:else}
    <Scoreboard />
  {/if}
</GameLayout>

<style>
  .floating {
    position: absolute;
    inset: 50% 1.5rem auto;
    z-index: 1;
    translate: 0 -50%;
    pointer-events: none;
  }
</style>
