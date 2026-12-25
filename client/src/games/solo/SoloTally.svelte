<!-- Solo: how many right taps, misses and mines -->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import X from '@lucide/svelte/icons/x'
  import type { Tally } from '../../../../shared/events.ts'
  import { optionIcons } from '../../lib/option-icons'

  /** `mines` is whether the game has them */
  let { tally, mines }: { tally: Tally; mines: boolean } = $props()

  let counts = $derived([
    { label: 'Correct', icon: Check, count: tally.hits },
    { label: 'Misses', icon: X, count: tally.misses },
    ...(mines ? [{ label: 'Bombs', icon: optionIcons.mines, count: tally.mines }] : []),
  ])
</script>

<span class="tally">
  {#each counts as { label, icon: Icon, count } (label)}
    <span aria-label="{label}: {count}" role="img"><Icon size={16} />{count}</span>
  {/each}
</span>

<style>
  .tally {
    display: inline-flex;
    gap: 0.75rem;
  }

  .tally > span {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
  }
</style>
