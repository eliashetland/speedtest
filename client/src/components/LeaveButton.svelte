<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out'
  import { session } from '../lib/session.svelte'
</script>

<button class="btn danger" onclick={() => session.leave()}>Leave room <LogOut size={20} /></button>
