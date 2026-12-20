<script lang="ts">
  import { flushSync } from 'svelte'
  import { slideMs } from '../../lib/motion'
  import { MAX_DUELS } from '../../lib/options'
  import { session } from '../../lib/session.svelte'

  const change = (by: number) => (session.chosenDuels = session.duels + by)

  // Tapping the number makes it a field to type in
  let editing = $state(false)
  let draft = $state('')

  function edit() {
    draft = String(session.duels)
    editing = true
    // Shows the field while still inside the tap, which phones require to open the keyboard
    flushSync()
  }

  // Leaving the field saves. Anything but a number changes nothing, and one that is too big,
  // too small or doesn't add up becomes the nearest that does
  function save() {
    if (!editing) return
    editing = false
    const typed = Number.parseInt(draft, 10)
    if (!Number.isNaN(typed)) session.chosenDuels = Math.max(1, typed)
  }

  // Which way the number last went, noted before the page shows the new one
  let last = session.duels
  let up = 1
  $effect.pre(() => {
    if (session.duels === last) return
    up = session.duels > last ? 1 : -1
    last = session.duels
  })

  // Like a scoreboard: going up, the old number leaves at the top and the new one comes
  // from underneath. Going down, the other way around
  const roll = (side: number) => ({ duration: slideMs() && 90, css: (_: number, u: number) => `translate: 0 ${u * side * 100}%;` })
  const rollIn = (_: Element) => roll(up)
  const rollOut = (_: Element) => roll(-up)
</script>

<div>
  <h3>Duels per player</h3>
  <div class="stepper">
    <button class="btn secondary" aria-label="Fewer duels" disabled={session.duels <= session.duelStep} onclick={() => change(-session.duelStep)}>−</button>
    {#if editing}
      <input
        aria-label="Duels per player"
        inputmode="numeric"
        maxlength="2"
        enterkeyhint="done"
        bind:value={draft}
        onblur={save}
        onkeydown={(e) => {
          if (e.key === 'Escape') editing = false
          else if (e.key === 'Enter') save()
        }}
        {@attach (input) => {
          input.focus()
          input.select()
        }}
      />
    {:else}
      <button type="button" class="count" aria-label="{session.duels} duels per player, type another number" onclick={edit}>
        {#key session.duels}
          <span in:rollIn out:rollOut>{session.duels}</span>
        {/key}
      </button>
    {/if}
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

  /* The old and new number share one spot, and are cut off outside it */
  .count,
  input {
    border: 0;
    background: transparent;
    font: inherit;
    font-weight: 700;
    text-align: center;
  }

  input {
    width: 100%;
    min-width: 0;
    border: 2px solid #fff;
    border-radius: 0.5rem;
  }

  .count {
    display: grid;
    overflow: hidden;
    line-height: 1.5;
  }

  .count span {
    grid-area: 1 / 1;
  }

  .stepper .btn {
    justify-content: center;
    padding: 0;
    font-size: 1.5rem;
  }
</style>
