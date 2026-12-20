// A TV, a computer or a tablet on its side. Phones are too low on their side to count.
// The same query is repeated in the CSS that only applies there
import { MediaQuery } from 'svelte/reactivity'

export const bigScreen = new MediaQuery('(orientation: landscape) and (min-width: 900px) and (min-height: 500px)')
