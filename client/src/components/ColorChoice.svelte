<!-- Picking my color, or my team's. Open until I have one, and again when asked for -->
<script lang="ts">
  import { slide } from 'svelte/transition'
  import type { ColorId, Lobby } from '../../../shared/events.ts'
  import { slideMs } from '../lib/motion'
  import { session } from '../lib/session.svelte'
  import ColorPicker from './ColorPicker.svelte'

  let { lobby, picking = $bindable() }: { lobby: Lobby; picking: boolean } = $props()

  let show = $derived(session.me?.playing && (picking || !session.me.color))

  // A color belongs to one player, or in teams to one team
  const taken = (id: ColorId) =>
    lobby.teams
      ? lobby.teamColors.some((color, team) => color === id && team !== session.me?.team)
      : lobby.players.some((p) => p.color === id && !session.isMe(p.id))

  function pick(id: ColorId) {
    session.pickColor(id)
    picking = false
  }
</script>

{#if show}
  <div class="choice" transition:slide={{ duration: slideMs() }}>
    <ColorPicker
      title={lobby.teams ? 'Pick your team’s color' : 'Pick your color'}
      colors={lobby.colors}
      selected={session.me?.color}
      {taken}
      onpick={pick}
    />
  </div>
{/if}

<style>
  /* As wide as the screen, so the row of colors isn't clipped while sliding */
  .choice {
    margin: 0 -1.25rem;
    padding: 1rem 1.25rem 0;
  }
</style>
