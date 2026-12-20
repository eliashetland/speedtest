<!-- Everyone in the room. The host can remove the others, and switches their own role here.
     The host's row has a border. Tapping your own color opens the color picker, and your own name edits it -->
<script lang="ts">
  import Eye from '@lucide/svelte/icons/eye'
  import Gamepad from '@lucide/svelte/icons/gamepad-2'
  import UserX from '@lucide/svelte/icons/user-x'
  import { flushSync } from 'svelte'
  import type { Lobby, Player } from '../../../shared/events.ts'
  import { backOut } from 'svelte/easing'
  import { scale, slide } from 'svelte/transition'
  import { slideMs, swipeAway } from '../lib/motion'
  import { session } from '../lib/session.svelte'
  import ColorBadge from './ColorBadge.svelte'

  let { lobby, picking = $bindable() }: { lobby: Lobby; picking: boolean } = $props()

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

<section>
  <h3>Players</h3>
  <ul class="players">
    {#each lobby.players as player (player.id)}
      <li class={['card', player.id === lobby.hostId && 'host']} in:slide={{ duration: slideMs() }} out:swipeAway={{ gap: 8 }}>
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
          <span class="hidden">Host</span>
        {:else if session.isHost}
          <button class="kick" aria-label="Remove {player.name}" disabled={!session.connected} onclick={() => session.kick(player.id)}>
            <UserX size={20} />
          </button>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  h3 {
    margin-bottom: 0.5rem;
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

  /* Drawn inside the row, so it takes no room */
  .host {
    box-shadow: inset 0 0 0 2px #fdd835;
  }

  /* Says "Host" to screen readers, who can't see the border */
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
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
