<script lang="ts">
  import type { Color } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'

  let { color, name, score }: { color?: Color; name: string; score: number } = $props()
</script>

<span class="chip">
  <ColorBadge {color} />
  {name}: {score}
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
