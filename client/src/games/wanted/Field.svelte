<!-- This phone's part of the moving crowd -->
<script lang="ts">
  import type { Color, ColorId } from '../../../../shared/events.ts'
  import ColorIcon from '../../components/ColorIcon.svelte'
  import { ink } from '../../lib/ink'
  import { positionAt, type Walker } from './crowd'

  interface Props {
    crowd: Walker[]
    colors: Color[]
    /** When the icons started moving, by this phone's clock */
    start: number
    /** Which screen of the field this is, counted from 0 */
    phone: number
    phones: number
    onpick: (color: ColorId) => void
  }

  let { crowd, colors, start, phone, phones, onpick }: Props = $props()

  let width = $state(0)
  let height = $state(0)
  // Big enough to hit with a thumb: about 77px on an iPhone
  let size = $derived(Math.min(96, width * 0.21))
  const elements: HTMLElement[] = []

  // Moved by hand, which is much lighter than updating the component on every frame
  $effect(() => {
    let frame: number
    const draw = () => {
      const t = (performance.now() - start) / 1000
      crowd.forEach((walker, i) => {
        const { x, y } = positionAt(walker, t, phones)
        const element = elements[i]
        if (element) element.style.transform = `translate(${(x - phone) * width - size / 2}px, ${y * (height - size)}px)`
      })
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  })
</script>

<div class="field" bind:clientWidth={width} bind:clientHeight={height}>
  {#each crowd as walker, i (i)}
    {const color = $derived(colors.find((c) => c.id === walker.color))}
    {#if color}
      <button
        bind:this={elements[i]}
        aria-label={color.name}
        style:width="{size}px"
        style:height="{size}px"
        style:z-index={walker.z}
        style:background={color.hex}
        style:color={ink(color.id)}
        onpointerdown={() => onpick(color.id)}
      >
        <ColorIcon id={color.id} size="70%" />
      </button>
    {/if}
  {/each}
</div>

<style>
  .field {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    /* Keeps the icons' layers below what is shown over the field */
    isolation: isolate;
    touch-action: none;
  }

  button {
    position: absolute;
    top: 0;
    left: 0;
    display: grid;
    place-items: center;
    padding: 0;
    border: 2px solid var(--bg);
    border-radius: 50%;
    touch-action: none;
    will-change: transform;
  }
</style>
