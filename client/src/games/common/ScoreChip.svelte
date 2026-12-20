<script lang="ts">
  import type { Color } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import RollingNumber from '../../components/RollingNumber.svelte'

  /** `rolling` animates each change of the score */
  let { color, name, score, rolling = false }: { color?: Color; name: string; score: number; rolling?: boolean } = $props()
</script>

<span class="chip">
  <ColorBadge {color} />
  {name}:
  {#if rolling}<RollingNumber value={score} />{:else}{score}{/if}
</span>

<style>
  .chip {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.3rem 0.6rem;
    border-radius: 2rem;
    background: var(--surface);
    font-size: 0.875rem;
  }
</style>
