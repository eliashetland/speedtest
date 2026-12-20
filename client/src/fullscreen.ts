// Browsers only allow this in response to a tap. iPhone Safari has no support,
// so iPhone players get fullscreen by adding the game to their home screen.
export function goFullscreen() {
  const isTouch = matchMedia('(pointer: coarse)').matches
  if (!isTouch || !document.fullscreenEnabled || document.fullscreenElement) return
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
}
