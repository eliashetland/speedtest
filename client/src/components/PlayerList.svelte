<!-- Everyone in the room. The host can remove the others, and switches their own role here.
     The host's row is outlined and labelled, and dashed rows stand for the players still needed. Tapping your own color opens the color picker, and your own name edits it -->
<script lang="ts">
  import Eye from '@lucide/svelte/icons/eye'
  import Gamepad from '@lucide/svelte/icons/gamepad-2'
  import UserX from '@lucide/svelte/icons/user-x'
  import { flushSync } from 'svelte'
  import { flip } from 'svelte/animate'
  import type { Lobby, Player } from '../../../shared/events.ts'
  import { backOut } from 'svelte/easing'
  import { fade, scale, slide } from 'svelte/transition'
  import { slideMs, swipeAway } from '../lib/motion'
  import { session } from '../lib/session.svelte'
  import ColorBadge from './ColorBadge.svelte'

  let { lobby, picking = $bindable() }: { lobby: Lobby; picking: boolean } = $props()

  // How many more the chosen game needs
  let missing = $derived(Math.max(0, lobby.minPlayers - session.contestants.length))

  // One row per player, then one per player still needed. A row is placed by its number, so
  // that someone joining or leaving covers or uncovers the empty row lying in the same place
  let seats = $derived([
    ...lobby.players.map((player) => ({ key: player.id, player })),
    ...Array.from({ length: missing }, (_, i) => ({ key: `empty-${lobby.players.length + i}`, player: null })),
  ])

  // Players fade in and swipe out. An empty row fades away as it is covered, and is there
  // at once when uncovered
  const arrive = (node: Element, { player }: { player: Player | null }) =>
    fade(node, { duration: player ? slideMs() : 0 })
  const depart = (node: Element, { player }: { player: Player | null }) =>
    player ? swipeAway(node) : fade(node, { duration: slideMs() })

  // The list's height follows its rows smoothly, waiting for a row to leave before closing up
  let height = $state(0)
  let wait = $state(0)

  function resize(next: number | undefined) {
    wait = next! < height ? slideMs() : 0
    height = next!
  }

  let editing = $state(false)
  let draft = $state('')

  function edit(name: string) {
    draft = name
    editing = true
    // Shows the field while still inside the tap, which phones require to open the keyboard
    flushSync()
  }

  // Leaving the field saves. An empty name changes nothing
  function save(current: string) {
    if (!editing) return
    editing = false
    const name = draft.trim()
    if (name && name !== current) session.rename(name)
  }
</script>

<!-- A newly picked color pops in -->
{#snippet badge(player: Player)}
  {#key player.color}
    <span class="pop" in:scale={{ start: 0.2, duration: slideMs() * 1.5, easing: backOut }}>
      <ColorBadge color={session.colorOf(player.color)} />
    </span>
  {/key}
{/snippet}

{#snippet row(player: Player)}
  {#if player.playing}
    <span class="badge" transition:slide={{ axis: 'x', duration: slideMs() }}>
      {#if session.isMe(player.id)}
        <button
          class="recolor"
          aria-label="Change your color"
          aria-expanded={picking}
          disabled={!player.color}
          onclick={() => (picking = !picking)}
        >
          {@render badge(player)}
        </button>
      {:else}
        {@render badge(player)}
      {/if}
    </span>
  {/if}
  {#if !session.isMe(player.id)}
    <span class="name">{player.name}</span>
  {:else if editing}
    <input
      class="name"
      aria-label="Your name"
      maxlength="20"
      autocomplete="nickname"
      enterkeyhint="done"
      bind:value={draft}
      onblur={() => save(player.name)}
      onkeydown={(e) => {
        if (e.key === 'Escape') editing = false
        else if (e.key === 'Enter') save(player.name)
      }}
      {@attach (input) => {
        input.focus()
        input.select()
      }}
    />
  {:else}
    <button class="name mine" aria-label="Edit your name" disabled={!session.connected} onclick={() => edit(player.name)}>
      {player.name} (you)
    </button>
  {/if}
  {#if session.isHost && session.isMe(player.id)}
    <!-- Both choices in view, with a highlight that slides to the chosen one -->
    <button
      class={['role', !player.playing && 'managing']}
      role="switch"
      aria-checked={!player.playing}
      aria-label="Only manage"
      disabled={!session.connected}
      onclick={() => session.setPlaying(!player.playing)}
    >
      <span><Gamepad size={20} /></span>
      <span><Eye size={20} /></span>
    </button>
  {/if}
  {#if player.id === lobby.hostId}
    <span class="label">Host</span>
  {:else if session.isHost}
    <button class="kick" aria-label="Remove {player.name}" disabled={!session.connected} onclick={() => session.kick(player.id)}>
      <UserX size={20} />
    </button>
  {/if}
{/snippet}

<section>
  <h3>Players</h3>
  <div class="seats" style:height={height ? `${height}px` : null} style:transition-duration="{slideMs()}ms" style:transition-delay="{wait}ms">
    <ul class="players" bind:offsetHeight={null, resize}>
      {#each seats as seat, i (seat.key)}
        <li
          class={['card', !seat.player && 'missing', seat.player?.id === lobby.hostId && 'host']}
          style:grid-row={i + 1}
          animate:flip={{ duration: slideMs(), delay: slideMs() }}
          in:arrive={seat}
          out:depart={seat}
        >
          {#if seat.player}
            {@render row(seat.player)}
          {:else}
            <span class="seat"></span>
            <span class="name">Waiting for player</span>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
</section>

<style>
  h3 {
    margin-bottom: 0.75rem; /* room for the label over the first row */
  }

  /* As wide as the screen, so rows are clipped at its edges while sliding */
  .seats {
    margin: 0 -1.25rem;
    padding: 0 1.25rem;
    overflow-x: clip;
    transition-property: height;
  }

  .players {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  li {
    grid-column: 1;
  }

  /* A player covers the empty row underneath */
  li:not(.missing) {
    position: relative;
    z-index: 1;
  }

  .badge,
  .pop {
    display: flex;
    flex: none;
  }

  .role {
    position: relative;
    display: grid;
    flex: none;
    grid-template-columns: repeat(2, 3rem);
    height: 2.75rem;
    /* The row is 3.25rem tall with 1rem corners: sit 0.25rem inside it, on the right too */
    margin-right: -0.75rem;
    padding: 0.2rem;
    border: 0;
    border-radius: 0.75rem;
    background: var(--line);
  }

  /* The highlight behind the chosen half */
  .role::before {
    content: '';
    position: absolute;
    inset: 0.2rem auto 0.2rem 0.2rem;
    width: 3rem;
    border-radius: 0.55rem;
    background: #fff;
    transition: translate 0.25s;
  }

  .role.managing::before {
    translate: 100% 0;
  }

  .role span {
    position: relative;
    display: grid;
    place-items: center;
    transition: color 0.25s;
  }

  .role:not(.managing) span:first-child,
  .role.managing span:last-child {
    color: var(--bg);
  }

  @media (prefers-reduced-motion: reduce) {
    .role::before,
    .role span {
      transition: none;
    }
  }

  /* Bigger to hit than the icon looks, without taking more room */
  .recolor {
    display: flex;
    margin: -0.5rem;
    padding: 0.5rem;
    border: 0;
    background: transparent;
  }

  /* Without a color the picker is already open, and the circle shouldn't look faded */
  .recolor:disabled {
    opacity: 1;
  }

  .mine {
    min-width: 0;
    min-height: 2.75rem;
    border: 0;
    background: transparent;
    text-align: left;
  }

  input.name {
    width: 100%;
    min-width: 0;
    min-height: 2.5rem;
    padding: 0 0.5rem;
    border: 2px solid #fff;
    border-radius: 0.5rem;
    background: var(--bg);
  }

  /* Outlined, with the label set into the top edge like on a fieldset. The outline is
     drawn inside the row, so it takes no room */
  .host {
    background: #2b2642;
    box-shadow: inset 0 0 0 2px #8577c9;
  }

  /* Breaks the line: the page behind it above, the row below */
  .label {
    position: absolute;
    top: -0.5rem;
    left: 0.75rem;
    padding: 0 0.375rem;
    background: linear-gradient(var(--bg) 50%, #2b2642 50%);
    color: #b9adf5;
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1rem;
  }

  .missing {
    border: 2px dashed var(--line);
    background: transparent;
    color: var(--muted);
  }

  .seat {
    flex: none;
    width: 1.75rem;
    height: 1.75rem;
    border: 2px dashed var(--line);
    border-radius: 50%;
  }

  .kick {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    margin-right: -0.75rem;
    border: 0;
    background: transparent;
    color: var(--muted);
  }
</style>
