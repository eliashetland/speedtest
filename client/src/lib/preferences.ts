// What this phone remembers about its player: their name and favorite color
import type { ColorId } from '../../../shared/events.ts'

const NAME = 'speedtest:name'
const COLOR = 'speedtest:color'

// Storage can be blocked, for example in private browsing. Then nothing is kept
function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {}
}

export const loadName = () => read(NAME)?.trim() ?? ''

export function saveName(name: string) {
  if (name.trim()) write(NAME, name.trim())
}

/** The server checks that it is a color it knows */
export const loadColor = () => read(COLOR) as ColorId | null

export const saveColor = (color: ColorId | null) => write(COLOR, color)
