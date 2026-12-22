<script lang="ts">
  import type { Color } from '../../../shared/events.ts'
  import ColorIcon from './ColorIcon.svelte'
  import { ink } from '../lib/ink'

  // Without a color it shows as an empty, dashed circle
  let { color }: { color?: Color } = $props()
</script>

<span
  class={['badge', !color && 'empty']}
  role="img"
  aria-label={color?.name ?? 'No color'}
  style:background={color?.hex}
  style:color={color && ink(color.id)}
>
  {#if color}<ColorIcon id={color.id} size="70%" />{/if}
</span>

<style>
  .badge {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--badge-size, 1.75rem);
    height: var(--badge-size, 1.75rem);
    border-radius: 50%;
  }

  .empty {
    border: 2px dashed var(--muted);
  }
</style>
