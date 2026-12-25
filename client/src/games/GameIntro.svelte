<!-- Before the game: its rules, then where to put the phones, then 3, 2, 1 -->
<script lang="ts">
  import Smartphone from '@lucide/svelte/icons/smartphone'
  import { fade } from 'svelte/transition'
  import type { Lobby } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import PhoneRow from '../components/PhoneRow.svelte'
  import { slideMs } from '../lib/motion'
  import { session } from '../lib/session.svelte'
  import { socket } from '../lib/socket'
  import { Countdown } from './common/countdown.svelte'
  import GameLayout from './common/GameLayout.svelte'
  import { forgetStandings } from './common/Standings.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const countdown = new Countdown()
  forgetStandings()

  let game = $derived(gameInfo[lobby.gameType])
  let Icon = $derived(game.icon)
  // Where my phone goes in a row of them, for Wanted
  let me = $derived(session.contestants.findIndex((p) => session.isMe(p.id)))
</script>

<GameLayout>
  {#snippet header()}{/snippet}

  <div class="stages">
    {#key lobby.intro}
      <div class="stage" transition:fade={{ duration: slideMs() }}>
        {#if lobby.intro === 'rules'}
          <Icon size={64} />
          <h2>{game.name}</h2>
          {#each game.rules as rule (rule)}
            <p>{rule}</p>
          {/each}
        {:else if lobby.intro === 'place'}
          <div class="scattered" aria-hidden="true">
            <Smartphone size={56} />
            <Smartphone size={56} />
            <Smartphone size={56} />
          </div>
          {#if lobby.gameType === 'wanted'}
            <h2>Lay the phones side by side</h2>
            {#if me >= 0}
              <PhoneRow count={session.contestants.length} current={me} />
              <p>Yours is the filled one, counting from the left</p>
            {/if}
          {:else}
            <h2>Place the phones scattered on the table</h2>
          {/if}
          {#if me >= 0 && !lobby.placed.includes(session.me!.id)}
            <button class="btn primary ready" disabled={!session.connected} onclick={() => socket.emit('intro:ready')}>Ready</button>
          {:else}
            <p class="muted" role="status">Waiting for everyone… {lobby.placed.length}/{session.contestants.length} ready</p>
          {/if}
        {:else}
          <strong class="number" role="timer">{Math.min(3, countdown.seconds || 1)}</strong>
        {/if}
      </div>
    {/key}
  </div>
</GameLayout>

<style>
  /* The stages lie on top of each other, so one can fade into the next */
  .stages {
    display: grid;
    flex: 1;
    text-align: center;
  }

  .stage {
    grid-area: 1 / 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    padding: 1rem;
    font-size: 1.125rem;
    line-height: 1.45;
  }

  .ready {
    justify-content: center;
    width: min(100%, 18rem);
  }

  .scattered {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 1rem;
  }

  .scattered > :global(:nth-child(1)) {
    rotate: -24deg;
  }

  .scattered > :global(:nth-child(2)) {
    translate: 0 1.5rem;
    rotate: 12deg;
  }

  .scattered > :global(:nth-child(3)) {
    rotate: 38deg;
  }

  .number {
    font-family: var(--display);
    font-size: 9rem;
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .stage {
      justify-self: center;
      max-width: 48rem;
      gap: 1.5rem;
      font-size: 1.75rem;
    }

    .stage h2 {
      font-size: 3rem;
    }

    .number {
      font-size: 55vh;
    }
  }
</style>
