<script lang="ts">
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import Board from '../common/Board.svelte'
  import GameLayout from '../common/GameLayout.svelte'
  import Standings from '../common/Standings.svelte'
  import { Taps } from '../common/taps.svelte'
  import RoundCard from '../common/RoundCard.svelte'
  import SurvivalArena from './SurvivalArena.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const taps = new Taps(() => session.me?.slots ?? [null, null])

  let alive = $derived(lobby.players.filter((p) => lobby.survival?.aliveIds.includes(p.id)))
  let isOut = $derived(session.me?.playing && !lobby.survival?.aliveIds.includes(session.me.id))

  // Before a new round, once there is something to show
  let standings = $derived(lobby.survival?.stage === 'ready' && session.contestants.some((p) => p.score > 0))
</script>

<GameLayout>
  <!-- Who is still in. A managing host sees that on the tiles -->
  {#snippet header()}
    <strong class="time">{alive.length}</strong>
    {#each session.me?.playing ? alive : [] as player (player.id)}
      <ColorBadge color={session.colorOf(player.color)} />
    {/each}
    {#if isOut}<span class="muted">You're out</span>{/if}
  {/snippet}

  <!-- A managing host has the arena, except while the standings are up -->
  {#if lobby.survival && (session.me?.playing ? lobby.survival.stage !== 'live' : standings)}
    <div class={['announce', !standings && 'floating']}>
      <RoundCard {lobby} survival={lobby.survival} />
    </div>
  {/if}

  {#if standings}
    <Standings />
  {:else if session.me?.playing}
    <Board {taps} colors={lobby.colors} />
  {:else if lobby.survival}
    <SurvivalArena {lobby} survival={lobby.survival} />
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
