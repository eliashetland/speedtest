// A burst of confetti from the middle of an element, for the big screen
import confetti from 'canvas-confetti'

export function burst(element: Element, colors: string[]) {
  const box = element.getBoundingClientRect()
  confetti({
    origin: { x: (box.left + box.width / 2) / window.innerWidth, y: (box.top + box.height / 2) / window.innerHeight },
    particleCount: 90,
    spread: 360,
    startVelocity: 32,
    ticks: 70,
    colors,
    disableForReducedMotion: true,
  })
}
