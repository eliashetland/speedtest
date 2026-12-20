<script lang="ts">
  import { session } from '../lib/session.svelte'
</script>

<label class="field">
  Your name
  <input bind:value={session.name} maxlength="20" autocomplete="nickname" required />
</label>
