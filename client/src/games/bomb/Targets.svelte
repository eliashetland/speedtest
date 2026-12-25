<!-- Targeted mode: tap a color to send the bomb to its player. The bomb button blows up in
     your hands -->
<script lang="ts">
  import BombIcon from '@lucide/svelte/icons/bomb'
  import { untrack } from 'svelte'
  import type { Player } from '../../../../shared/events.ts'
  import ColorIcon from '../../components/ColorIcon.svelte'
  import { ink } from '../../lib/ink'
  import { session } from '../../lib/session.svelte'

  let {
    players,
    passes,
    holding,
    locked,
    cooldownMs,
    onpick,
  }: {
    players: Player[]
    /** The buttons are scrambled anew on each handover */
    passes: number
    holding: boolean
    /** Cooling down after an early tap */
    locked: boolean
    cooldownMs: number
    /** Null is the bomb button */
    onpick: (playerId: string | null) => void
  } = $props()

  // Only a handover or a change in who is in moves the buttons, not every update from the server
  let ids = $derived(players.map((p) => p.id).join())
  let order = $derived.by(() => {
    passes
    const keys: (string | null)[] = [...(ids ? ids.split(',') : []), null]
    return untrack(() => {
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[keys[i], keys[j]] = [keys[j]!, keys[i]!]
      }
      return keys
    })
  })
  let many = $derived(order.length > 4)
</script>

<div class="wrap">
  <div class={['targets', many && 'many', !holding && 'waiting', locked && 'locked']}>
    {#each order as id (id)}
      {const player = $derived(players.find((p) => p.id === id))}
      {const color = $derived(player && session.colorOf(player.color))}
      {#if id === null}
        <button class="trap" aria-label="Bomb, don't press" onpointerdown={() => onpick(null)}>
          <BombIcon size={many ? 40 : 64} />
        </button>
      {:else if player && color}
        <button style:background={color.hex} style:color={ink(color.id)} onpointerdown={() => onpick(player.id)}>
          <ColorIcon id={color.id} size={many ? 28 : 48} />
          <span>{player.name}</span>
        </button>
      {/if}
    {/each}
  </div>

  {#if locked}
    <!-- Says why the buttons are off, with a bar running out until they are back -->
    <div class="notice" role="alert">
      <strong>Too fast!</strong>
      <span>You need the bomb before you can pass it on</span>
      <div class="timer" style:animation-duration="{cooldownMs}ms"></div>
    </div>
  {/if}
</div>

<style>
  .wrap {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  .targets {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(auto-fit, minmax(40%, 1fr));
    grid-auto-rows: 1fr;
    gap: 0.5rem;
    min-height: 0;
    overflow-y: auto;
  }

  .many {
    grid-template-columns: repeat(3, 1fr);
  }

  button {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-width: 0;
    min-height: 3.5rem;
    border: 0;
    border-radius: 1rem;
    font-weight: 700;
    touch-action: none;
  }

  button:active {
    scale: 0.94;
  }

  .trap {
    border: 4px solid #ff453a;
    background: #1c1c1e;
    color: #ff453a;
  }

  /* Faded until the bomb is yours */
  .waiting {
    opacity: 0.5;
  }

  .locked {
    opacity: 0.15;
    filter: grayscale(1);
  }

  .notice {
    position: absolute;
    top: 50%;
    left: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: min(20rem, 90%);
    padding: 1rem;
    border: 3px solid #ff453a;
    border-radius: 1.25rem;
    background: var(--bg);
    text-align: center;
    translate: -50% -50%;
    pointer-events: none;
    animation: shake 0.3s ease-in-out;
  }

  .notice strong {
    color: #ff453a;
    font-family: var(--display);
    font-size: 2rem;
  }

  .timer {
    width: 100%;
    height: 0.6rem;
    border-radius: 1rem;
    background: #ff453a;
    transform-origin: left;
    animation: drain linear forwards;
  }

  @keyframes drain {
    to {
      transform: scaleX(0);
    }
  }

  @keyframes shake {
    25% {
      margin-left: -0.6rem;
    }
    75% {
      margin-left: 0.6rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .notice {
      animation: none;
    }
  }

  button span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 0.25rem;
  }
</style>
