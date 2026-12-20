import type { ColorId } from '../../../shared/events.ts'

// Dark icons on light colors, white icons on the rest
const light: ColorId[] = ['yellow', 'orange', 'pink', 'cyan', 'lime', 'white', 'lavender']
export const ink = (id: ColorId) => (light.includes(id) ? '#0d0d14' : '#ffffff')
