<script lang="ts">
  import { MAX_DUELS } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  const change = (by: number) => (session.chosenDuels = session.duels + by)
</script>

<div>
  <h3>Duels per player</h3>
  <div class="stepper">
    <button class="btn secondary" aria-label="Fewer duels" disabled={session.duels <= session.duelStep} onclick={() => change(-session.duelStep)}>−</button>
    <strong>{session.duels}</strong>
    <button class="btn secondary" aria-label="More duels" disabled={session.duels >= MAX_DUELS} onclick={() => change(session.duelStep)}>+</button>
  </div>
  <p class="muted">{(session.contestants.length * session.duels) / 2} duels in total</p>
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

  .stepper .btn {
    justify-content: center;
    padding: 0;
    font-size: 1.5rem;
  }
</style>
