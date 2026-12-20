<!-- The chosen game and its rules. The host picks it from a list, everyone else gets a title -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import ChevronDown from '@lucide/svelte/icons/chevron-down'
  import type { GameType, Lobby } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let open = $state(false)

  let game = $derived(gameInfo[lobby.gameType])
  let Icon = $derived(game.icon)

  function choose(id: GameType) {
    open = false
    session.changeGame(id)
  }
</script>

{#if session.isHost}
  <div class="picker">
    <button class="chosen" aria-expanded={open} onclick={() => (open = !open)}>
      <Icon size={24} />
      <span>{game.name}</span>
      <ChevronDown size={20} />
    </button>

    {#if open}
      <ul>
        {#each Object.entries(gameInfo) as [id, option] (id)}
          <li>
            <button aria-pressed={lobby.gameType === id} onclick={() => choose(id as GameType)}>
              <option.icon size={22} />
              <span>{option.name}</span>
              {#if lobby.gameType === id}<Check size={20} />{/if}
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}

<div class="about">
  {#if !session.isHost}
    <h4><Icon size={24} /> {game.name}</h4>
  {/if}
  {#each game.rules as rule (rule)}
    <p>{rule}</p>
  {/each}
</div>

<style>
  .picker,
  ul {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  ul {
    list-style: none;
    padding: 0.5rem;
    border-radius: 1rem;
    background: var(--surface);
  }

  .chosen,
  li button {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.5rem;
    padding: 0 1rem;
    border: 2px solid var(--line);
    border-radius: 1rem;
    background: transparent;
    font-weight: 700;
    text-align: left;
  }

  li button {
    width: 100%;
    min-height: 3rem;
    border-color: transparent;
  }

  li button[aria-pressed='true'] {
    background: #fff;
    color: var(--bg);
  }

  span {
    flex: 1;
  }

  .about {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 0.75rem; /* sets the settings below apart from the text */
    line-height: 1.45;
  }

  .about p {
    color: var(--muted);
  }

  h4 {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-family: var(--display);
    font-size: 1.25rem;
  }
</style>
