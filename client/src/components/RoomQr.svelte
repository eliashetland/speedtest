<script lang="ts">
  import { toDataURL } from 'qrcode'
  import { roomLink } from '../lib/room-link'

  let { code }: { code: string } = $props()
</script>

{#await toDataURL(roomLink(code), { width: 480, margin: 2 }) then src}
  <img {src} alt="QR code for joining this room" />
{/await}

<style>
  img {
    align-self: center;
    width: min(60vw, 15rem);
    border-radius: 1rem;
  }
</style>
