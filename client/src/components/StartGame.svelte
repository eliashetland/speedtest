<!-- The host's last step -->
<script lang="ts">
  import Play from '@lucide/svelte/icons/play'
  import type { Lobby } from '../../../shared/events.ts'
  import { session } from '../lib/session.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<button class="btn primary" disabled={!session.connected || !lobby.ready || session.needsTeamChoice} onclick={() => session.start()}>
  Start game <Play size={20} />
</button>
