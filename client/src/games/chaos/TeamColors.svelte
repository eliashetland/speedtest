<!-- How many of its color each team gets on the board -->
<script lang="ts">
  import type { Clickables } from '../../../../shared/events.ts'
  import { session } from '../../lib/session.svelte'

  let { clickables }: { clickables: Clickables } = $props()

  let value = $derived(session.perTeam ?? clickables.suggested)
  const choose = (next: number) => (session.teamChoice = { lineup: clickables.lineup, value: next })
</script>

<div>
  <h3>Colors per team</h3>
  <div class="stepper">
    <button class="btn secondary" aria-label="Fewer colors" disabled={value <= 1} onclick={() => choose(value - 1)}>−</button>
    <strong>{value}</strong>
    <button class="btn secondary" aria-label="More colors" disabled={value >= clickables.max} onclick={() => choose(value + 1)}>+</button>
  </div>
  {#if session.needsTeamChoice}
    <p class="muted">The teams are very uneven, so you decide.</p>
    <button class="btn secondary use" onclick={() => choose(value)}>Use {value}</button>
  {/if}
</div>

<style>
  .stepper {
    display: grid;
    grid-template-columns: 4rem 1fr 4rem;
    align-items: center;
    margin-block: 0.5rem;
    font-family: var(--display);
    font-size: 1.75rem;
    text-align: center;
  }

  .stepper .btn,
  .use {
    justify-content: center;
    padding: 0;
  }

  .use {
    margin-top: 0.5rem;
  }
</style>
