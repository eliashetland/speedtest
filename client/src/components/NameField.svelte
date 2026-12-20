<script lang="ts">
  import { session } from '../lib/session.svelte'

  /** Puts the cursor in the field as soon as it shows */
  let { focus = false }: { focus?: boolean } = $props()
</script>

<label class="field">
  Your name
  <input
    bind:value={session.name}
    maxlength="20"
    autocomplete="nickname"
    required
    {@attach (input) => {
      if (focus) input.focus()
    }}
  />
</label>
