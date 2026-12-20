<!-- The chosen game. The host can change it, and has its rules behind the "?".
     Everyone else gets it as a title with the rules written out -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import ChevronDown from '@lucide/svelte/icons/chevron-down'
  import Help from '@lucide/svelte/icons/circle-question-mark'
  import type { GameType, Lobby } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()

  let open = $state(false)
  let rules = $state<HTMLDialogElement>()

  let game = $derived(gameInfo[lobby.gameType])
  let Icon = $derived(game.icon)

  function choose(id: GameType) {
    open = false
    session.changeGame(id)
  }
</script>

{#if session.isHost}
  <div class="picker">
    <div class="row">
      <button class="chosen" aria-expanded={open} onclick={() => (open = !open)}>
        <Icon size={24} />
        <span>{game.name}</span>
        <ChevronDown size={20} />
      </button>
      <button class="help" aria-label="Rules for {game.name}" onclick={() => rules?.showModal()}><Help /></button>
    </div>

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

  <!-- A tap outside the box, on the dialog itself, closes it too -->
  <dialog bind:this={rules} onclick={(e) => e.target === rules && rules.close()}>
    <div class="box">
      <h2><Icon size={28} /> {game.name}</h2>
      {@render description()}
      <button class="btn primary" onclick={() => rules?.close()}>Got it <Check size={20} /></button>
    </div>
  </dialog>
{:else}
  <div class="about">
    <h4><Icon size={24} /> {game.name}</h4>
    {@render description()}
  </div>
{/if}

{#snippet description()}
  {#each game.rules as rule (rule)}
    <p>{rule}</p>
  {/each}
{/snippet}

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

  .row {
    display: flex;
    gap: 0.5rem;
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

  .chosen {
    flex: 1;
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

  .help {
    display: grid;
    place-items: center;
    width: 3.5rem;
    border: 2px solid var(--line);
    border-radius: 1rem;
    background: transparent;
  }

  .about {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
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

  dialog {
    width: min(100% - 2.5rem, 24rem);
    margin: auto;
    border: 0;
    border-radius: 1.5rem;
    background: var(--surface);
    color: var(--text);
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 0.7);
  }

  .box {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
    line-height: 1.45;
  }

  h2 {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }
</style>
