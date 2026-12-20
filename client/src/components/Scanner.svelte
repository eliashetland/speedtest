<script lang="ts">
  import QrScanner from 'qr-scanner'
  import { roomFromLink } from '../lib/room-link'

  let { onscan }: { onscan: (code: string) => void } = $props()
  let failed = $state(false)

  function scan(video: HTMLVideoElement) {
    const scanner = new QrScanner(
      video,
      (result) => {
        const code = roomFromLink(result.data)
        if (code) onscan(code)
      },
      { preferredCamera: 'environment', returnDetailedScanResult: true },
    )
    scanner.start().catch(() => (failed = true))
    return () => scanner.destroy()
  }
</script>

{#if failed}
  <p class="muted">Can't open the camera here. Enter the room code, or scan the QR code with your phone's camera app.</p>
{:else}
  <!-- svelte-ignore a11y_media_has_caption -->
  <video {@attach scan} playsinline></video>
  <p class="muted">Scan the host's QR code, or enter the room code below</p>
{/if}

<style>
  video {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 1.5rem;
    background: var(--surface);
  }
</style>
