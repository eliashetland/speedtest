<!-- The chosen game. The host swipes through cards with a picture of each, or opens
     them all with a longer description. Everyone else gets the chosen game's card -->
<script lang="ts">
  import LayoutGrid from '@lucide/svelte/icons/layout-grid'
  import type { GameType, Lobby } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import { session } from '../lib/session.svelte'
  import GameBrowser from './GameBrowser.svelte'
  import GameCard from './GameCard.svelte'
  import SettingsSummary from './SettingsSummary.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  const games = Object.entries(gameInfo) as [GameType, (typeof gameInfo)[GameType]][]

  let row = $state<HTMLElement>()
  let browser = $state<GameBrowser>()

  // Keeps the chosen card in view, also when it was picked from the full list. It glides there,
  // except on arrival
  let shown = false
  $effect(() => {
    const card = row?.querySelector<HTMLElement>(`[data-game="${lobby.gameType}"]`)
    if (!row || !card) return
    const glide = shown && !matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollTo({ left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2, behavior: glide ? 'smooth' : 'instant' })
    shown = true
  })

  function choose(id: GameType) {
    session.changeGame(id)
  }
</script>

<div class="heading">
  <h3>Game</h3>
  {#if session.isHost}
    <button type="button" class="toggle" onclick={() => browser?.open()}><LayoutGrid size={18} /> See all</button>
  {/if}
</div>

<!-- The host's options, on the card of the picked game for those who can't change them -->
{#snippet options()}
  <SettingsSummary {lobby} />
{/snippet}

{#if session.isHost}
  <div class="row" bind:this={row}>
    {#each games as [id, option] (id)}
      <button type="button" class="tile" data-game={id} aria-pressed={lobby.gameType === id} onclick={() => choose(id)}>
        <img src={option.shot} alt="" />
        <span class="label">
          <option.icon size={22} />
          <span class="title">{option.name}</span>
        </span>
      </button>
    {/each}
  </div>

  <GameBrowser bind:this={browser} title="Choose a game" selected={lobby.gameType} onpick={choose} />
{:else}
  <GameCard id={lobby.gameType} selected children={options} />
{/if}

<style>
  .heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: -0.5rem;
  }

  .toggle {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 2.75rem;
    margin-block: -0.75rem;
    border: 0;
    background: transparent;
    font-size: 0.875rem;
    font-weight: 600;
  }

  /* Reaches the edges of the screen, so it's clear there is more to swipe to */
  .row {
    position: relative;
    display: flex;
    flex-shrink: 0;
    gap: 0.75rem;
    margin: 0 -1.25rem;
    padding: 0.4rem 1.25rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-padding-inline: 1.25rem;
    scrollbar-width: none;
  }

  .tile {
    position: relative;
    flex: none;
    width: 7.5rem;
    border: 0;
    background: transparent;
  }

  img {
    display: block;
    width: 100%;
    /* The shape of the screenshots, so nothing is cut off */
    aspect-ratio: 39 / 64;
    object-fit: cover;
    border: 2px solid var(--line);
    border-radius: 1rem;
    background: var(--bg);
  }

  /* Over the foot of the picture, dark enough to read on any color */
  .label {
    position: absolute;
    inset: auto 2px 2px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 2.5rem 0.35rem 0.4rem;
    border-radius: 0 0 0.875rem 0.875rem;
    background: linear-gradient(#0000, #000d 45%, #000);
    color: var(--muted);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.2;
  }

  /* Always room for two lines, so the icons line up however long the name is */
  .title {
    display: grid;
    place-items: center;
    height: 2.4em;
    text-align: center;
  }

  .tile[aria-pressed='true'] .label {
    color: var(--text);
  }

  .tile[aria-pressed='true'] img {
    border-color: #fff;
    outline: 2px solid #fff;
  }
</style>
