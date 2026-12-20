<!-- A number between − and +, which can also be tapped and typed -->
<script lang="ts">
  import { flushSync } from 'svelte'
  import { slideMs } from '../lib/motion'

  interface Props {
    /** Names the field, like "Duels per player" */
    label: string
    /** What is counted, for the buttons: "duels" */
    noun: string
    value: number
    min: number
    max: number
    step?: number
    /** How the number is shown, where it needs a word instead */
    show?: (value: number) => string | number
    onchange: (value: number) => void
  }

  let { label, noun, value, min, max, step = 1, show = (n) => n, onchange }: Props = $props()

  // Tapping the number makes it a field to type in
  let editing = $state(false)
  let draft = $state('')

  function edit() {
    draft = String(value)
    editing = true
    // Shows the field while still inside the tap, which phones require to open the keyboard
    flushSync()
  }

  // Leaving the field saves. Anything but a number changes nothing, and one that is
  // too big or too small becomes the nearest that isn't
  function save() {
    if (!editing) return
    editing = false
    const typed = Number.parseInt(draft, 10)
    if (!Number.isNaN(typed)) onchange(Math.min(max, Math.max(min, typed)))
  }

  // Which way the number last went, noted before the page shows the new one
  // svelte-ignore state_referenced_locally
  let last = value
  let up = 1
  $effect.pre(() => {
    if (value === last) return
    up = value > last ? 1 : -1
    last = value
  })

  // Like a scoreboard: going up, the old number leaves at the top and the new one comes
  // from underneath. Going down, the other way around
  const roll = (side: number) => ({ duration: slideMs() && 90, css: (_: number, u: number) => `translate: 0 ${u * side * 100}%;` })
  const rollIn = (_: Element) => roll(up)
  const rollOut = (_: Element) => roll(-up)
</script>

<div class="stepper">
  <button type="button" class="btn secondary" aria-label="Fewer {noun}" disabled={value <= min} onclick={() => onchange(value - step)}>−</button>
  {#if editing}
    <input
      aria-label={label}
      inputmode="numeric"
      maxlength={String(max).length}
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
    <button type="button" class="count" aria-label="{show(value)} {noun}, type another number" onclick={edit}>
      {#key value}
        <span in:rollIn out:rollOut>{show(value)}</span>
      {/key}
    </button>
  {/if}
  <button type="button" class="btn secondary" aria-label="More {noun}" disabled={value >= max} onclick={() => onchange(value + step)}>+</button>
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

  /* The old and new number share one spot, and are cut off outside it */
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
