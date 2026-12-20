<script lang="ts">
  import Heart from '@lucide/svelte/icons/heart'
  import Fish from '@lucide/svelte/icons/fish'
  import Star from '@lucide/svelte/icons/star'
  import Clover from '@lucide/svelte/icons/clover'
  import Ghost from '@lucide/svelte/icons/ghost'
  import Cat from '@lucide/svelte/icons/cat'
  import Flower from '@lucide/svelte/icons/flower-2'
  import Snowflake from '@lucide/svelte/icons/snowflake'
  import Bug from '@lucide/svelte/icons/bug'
  import Coffee from '@lucide/svelte/icons/coffee'
  import Cloud from '@lucide/svelte/icons/cloud'
  import Skull from '@lucide/svelte/icons/skull'
  import Anchor from '@lucide/svelte/icons/anchor'
  import Cherry from '@lucide/svelte/icons/cherry'
  import Turtle from '@lucide/svelte/icons/turtle'
  import Rocket from '@lucide/svelte/icons/rocket'
  import type { ColorId } from '../../../shared/events.ts'

  let { id, size = 24 }: { id: ColorId; size?: number | string } = $props()

  // A Record, so the type-check fails if a color has no icon
  const icons: Record<ColorId, typeof Heart> = {
    red: Heart,
    blue: Fish,
    yellow: Star,
    green: Clover,
    purple: Ghost,
    orange: Cat,
    pink: Flower,
    cyan: Snowflake,
    lime: Bug,
    brown: Coffee,
    white: Cloud,
    gray: Skull,
    navy: Anchor,
    maroon: Cherry,
    teal: Turtle,
    lavender: Rocket,
  }
  let Icon = $derived(icons[id])
</script>

<Icon {size} aria-hidden="true" />
