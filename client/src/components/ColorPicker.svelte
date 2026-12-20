<!-- One row of colors to swipe through, or all of them in a grid. Always in the same order -->
<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down'
  import ChevronUp from '@lucide/svelte/icons/chevron-up'
  import type { Color, ColorId } from '../../../shared/events.ts'
  import { ink } from '../lib/ink'
  import { session } from '../lib/session.svelte'
  import ColorIcon from './ColorIcon.svelte'

  interface Props {
    title: string
    colors: Color[]
    /** My color */
    selected: ColorId | null | undefined
    /** Colors that can't be picked */
    taken?: (id: ColorId) => boolean
    onpick: (id: ColorId) => void
  }

  let { title, colors, selected, taken = () => false, onpick }: Props = $props()

  let expanded = $state(false)
</script>

<div class="heading">
  <h3>{title}</h3>
  <button type="button" class="toggle" aria-expanded={expanded} onclick={() => (expanded = !expanded)}>
    {expanded ? 'Show less' : 'Show all'}
    {#if expanded}<ChevronUp size={18} />{:else}<ChevronDown size={18} />{/if}
  </button>
</div>
<div class={['colors', expanded && 'grid']}>
  {#each colors as color (color.id)}
    <button
      type="button"
      class="color"
      style:background={color.hex}
      style:color={ink(color.id)}
      aria-label={color.name}
      aria-pressed={selected === color.id}
      disabled={!session.connected || taken(color.id)}
      onclick={() => onpick(color.id)}
    >
      <ColorIcon id={color.id} size={32} />
    </button>
  {/each}
</div>

<style>
  .heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }

  /* Tall enough to hit, without pushing the colors down */
  .toggle {
    display: flex;
    flex: none;
    align-items: center;
    gap: 0.25rem;
    min-height: 2.75rem;
    margin-block: -0.75rem;
    border: 0;
    background: transparent;
    font-size: 0.875rem;
    font-weight: 600;
  }

  /* Reaches the edges of the screen, so it's clear there is more to swipe to.
     The padding leaves room for the outline around my color */
  .colors {
    position: relative;
    display: flex;
    flex-shrink: 0;
    gap: 0.75rem;
    --edge: 1.25rem; /* the screen's side padding */
    margin: 0 calc(-1 * var(--edge));
    padding: 0.4rem var(--edge);
    container-type: inline-size;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-padding-inline: var(--edge);
    scrollbar-width: none;
  }

  .colors.grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    overflow: visible;
  }

  /* Wider than tall in the grid, so it takes less height */
  .grid .color {
    width: auto;
    height: 3.75rem;
    aspect-ratio: auto;
  }

  .color {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
    /* Square. Sized so that about four and a half fit, within limits */
    width: clamp(3.75rem, calc((100cqw + var(--edge) - 4 * 0.75rem) / 4.5), 5rem);
    aspect-ratio: 1;
    border: 0;
    border-radius: 1rem;
  }

  .color:active:not(:disabled) {
    transform: scale(0.97);
  }

  .color[aria-pressed='true'] {
    outline: 3px solid #fff;
    outline-offset: 2px;
  }
</style>
