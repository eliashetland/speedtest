<script lang="ts">
  import { session } from '../lib/session.svelte'

  /** Called by the keyboard's Enter key, instead of submitting the form */
  let { onenter }: { onenter?: () => void } = $props()
</script>

<label class="field">
  Your name
  <input
    bind:value={session.name}
    maxlength="20"
    autocomplete="nickname"
    required
    {@attach (input) => input.focus()}
    onkeydown={(e) => {
      if (e.key !== 'Enter' || !onenter) return
      e.preventDefault()
      onenter()
    }}
  />
</label>
