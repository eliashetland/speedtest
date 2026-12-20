<!-- A number that rolls like a scoreboard: going up, the old one leaves at the top and the new
     one comes from underneath. Going down, the other way around -->
<script lang="ts">
  import { slideMs } from '../lib/motion'

  let { value, shown = value }: { value: number; shown?: string | number } = $props()

  // Which way it last went, noted before the page shows the new one
  // svelte-ignore state_referenced_locally
  let last = value
  let up = 1
  $effect.pre(() => {
    if (value === last) return
    up = value > last ? 1 : -1
    last = value
  })

  const roll = (side: number) => ({ duration: slideMs() && 90, css: (_: number, u: number) => `translate: 0 ${u * side * 100}%;` })
  const rollIn = (_: Element) => roll(up)
  const rollOut = (_: Element) => roll(-up)
</script>

<span class="rolling">
  {#key value}
    <span in:rollIn out:rollOut>{shown}</span>
  {/key}
</span>

<style>
  /* The old and new number share one spot, and are cut off outside it */
  .rolling {
    display: inline-grid;
    overflow: hidden;
    line-height: 1.5;
    vertical-align: bottom;
  }

  .rolling > span {
    grid-area: 1 / 1;
  }
</style>
