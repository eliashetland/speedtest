<!-- The QR code and room code for letting others in. Stays at the top while scrolling,
     shrinking as you go further down the page. It starts out small, with the page already
     scrolled, so swiping down or tapping the code brings up the big one -->
<script lang="ts">
  import { toDataURL } from 'qrcode'
  import { tick, type Snippet } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { roomLink } from '../lib/room-link'

  interface Props {
    code: string
    /** These sit in the top corners, and stay with the rest */
    left?: Snippet
    right?: Snippet
    /** Set here: how far down the page is scrolled when this is at its smallest.
        The page has to be that much taller than the screen */
    collapse?: number
  }

  let { code, left, right, collapse = $bindable(0) }: Props = $props()

  // In px: the QR code, the "Room code" label and the code's line, at the top and further down.
  // `PAD` is extra room above the big code, which goes away along with the rest
  const SMALL = { qr: 64, label: 0, code: 24 }
  const PAD = 24
  const LABEL = 20
  const CODE = 48

  let scrollY = $state(0)
  let innerWidth = $state(0)

  let full = $derived(Math.min(innerWidth * 0.6, 240))
  let range = $derived(Math.max(0, full - SMALL.qr) + (LABEL - SMALL.label) + (CODE - SMALL.code) + PAD)
  // The whole box loses one pixel for each one scrolled
  let shrink = $derived(Math.min(Math.max(0, scrollY), range))
  // From 0 at full size to 1 at the smallest
  let small = $derived(range ? shrink / range : 0)
  const between = (from: number, to: number) => from + (to - from) * small

  let qr = $derived(between(full, SMALL.qr))
  let line = $derived(between(CODE, SMALL.code))
  let pad = $derived(between(PAD, 0))

  // Back to the top of the page, where the code is at its biggest
  const expand = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion.current ? 'auto' : 'smooth' })

  let started = false
  $effect(() => {
    if (!innerWidth) return
    collapse = range
    if (started) return
    started = true
    const to = collapse
    tick().then(() => window.scrollTo(0, to)) // once the page has grown
  })
  // The label is gone well before the rest is done, so it isn't left half there
  let labelSize = $derived(Math.max(0, 1 - small * 3))
  let label = $derived(SMALL.label + (LABEL - SMALL.label) * labelSize)
  // What the box really is shorter by
  let lost = $derived(full - qr + (LABEL - label) + (CODE - line) + (PAD - pad))
</script>

<svelte:window bind:scrollY bind:innerWidth />

<!-- The margin makes up for the height the box has lost, so the page below doesn't move -->
<div class="invite" style:--pad="{pad}px" style:margin-bottom="{lost}px">
  <div class="corner left">{@render left?.()}</div>
  <div class="corner right">{@render right?.()}</div>
  {#await toDataURL(roomLink(code), { width: 480, margin: 2 }) then src}
    <button type="button" class="qr" aria-label="Enlarge the QR code" onclick={expand}>
      <img {src} alt="QR code for joining this room" style:width="{qr}px" style:height="{qr}px" style:border-radius="{qr * 0.12}px" />
    </button>
  {/await}
  <div>
    <!-- Scaled along with its height, so the text is never cut off -->
    <p class="muted" style:height="{label}px" style:opacity={labelSize} style:scale={labelSize}>Room code</p>
    <h2 class="code" style:font-size="{line / 1.2}px" style:line-height="{line}px">{code}</h2>
  </div>
</div>

<style>
  /* First on the page and stuck to its top, so the corners never move */
  .invite {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    margin-inline: -1.25rem;
    padding: calc(max(0.5rem, env(safe-area-inset-top)) + var(--pad)) 1.25rem 0.5rem;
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

  .qr {
    display: flex;
    border: 0;
    background: transparent;
  }

  p {
    line-height: 20px;
    transform-origin: top;
  }
</style>
