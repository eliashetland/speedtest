<!-- The QR code and room code for letting others in. Stays at the top while scrolling,
     shrinking as you go further down the page -->
<script lang="ts">
  import { toDataURL } from 'qrcode'
  import type { Snippet } from 'svelte'
  import { roomLink } from '../lib/room-link'

  /** `left` and `right` sit in the top corners, and stay with the rest */
  let { code, left, right }: { code: string; left?: Snippet; right?: Snippet } = $props()

  // In px: the QR code, the "Room code" label and the code's line, at the top and further down
  const SMALL = { qr: 64, label: 0, code: 24 }
  const LABEL = 20
  const CODE = 48

  let scrollY = $state(0)
  let innerWidth = $state(0)
  let marker = $state<HTMLElement>()

  let full = $derived(Math.min(innerWidth * 0.6, 240))
  let range = $derived(Math.max(0, full - SMALL.qr) + (LABEL - SMALL.label) + (CODE - SMALL.code))
  // The whole box loses one pixel for each one scrolled past where it sticks
  let shrink = $derived(Math.min(Math.max(0, scrollY - (marker?.offsetTop ?? 0)), range))
  // From 0 at full size to 1 at the smallest
  let small = $derived(range ? shrink / range : 0)
  const between = (from: number, to: number) => from + (to - from) * small

  let qr = $derived(between(full, SMALL.qr))
  let line = $derived(between(CODE, SMALL.code))
</script>

<svelte:window bind:scrollY bind:innerWidth />

<!-- Marks where the sticky box starts out, since its own position moves once stuck -->
<div class="marker" bind:this={marker}></div>

<!-- The margin makes up for the height the box has lost, so the page below doesn't move -->
<div class="invite" style:margin-bottom="{shrink}px">
  <div class="corner left">{@render left?.()}</div>
  <div class="corner right">{@render right?.()}</div>
  {#await toDataURL(roomLink(code), { width: 480, margin: 2 }) then src}
    <img {src} alt="QR code for joining this room" style:width="{qr}px" style:height="{qr}px" />
  {/await}
  <div>
    <p class="muted" style:height="{between(LABEL, SMALL.label)}px" style:opacity={1 - small}>Room code</p>
    <h2 class="code" style:font-size="{line / 1.2}px" style:line-height="{line}px">{code}</h2>
  </div>
</div>

<style>
  .marker {
    margin-bottom: -1.25rem; /* takes back the gap after it */
  }

  .invite {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    margin-inline: -1.25rem;
    padding: max(0.5rem, env(safe-area-inset-top)) 1.25rem 0.5rem;
    background: var(--bg);
  }

  .corner {
    position: absolute;
    top: max(0.5rem, env(safe-area-inset-top));
  }

  .left {
    left: 0.75rem;
  }

  .right {
    right: 0.75rem;
  }

  img {
    border-radius: 12%;
  }

  p {
    overflow: hidden;
    line-height: 20px;
  }
</style>
