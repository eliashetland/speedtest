// Stops the screen from dimming and locking while it is in use.
// Only works over https (or localhost), and the browser may refuse, e.g. on low battery.
export function keepAwake() {
  if (!('wakeLock' in navigator)) return

  let lock: WakeLockSentinel | null = null
  let pending = false
  let done = false

  async function acquire() {
    if (pending || done || document.visibilityState !== 'visible') return
    if (lock && !lock.released) return
    pending = true
    try {
      lock = await navigator.wakeLock.request('screen')
      // Stopped while the request was on its way
      if (done) await lock.release()
    } catch {
      // Refused: the next touch tries again
    }
    pending = false
  }

  // The browser drops the lock when the page is hidden, and some only grant it after a touch
  document.addEventListener('visibilitychange', acquire)
  document.addEventListener('pointerdown', acquire)
  void acquire()

  return () => {
    done = true
    document.removeEventListener('visibilitychange', acquire)
    document.removeEventListener('pointerdown', acquire)
    void lock?.release()
  }
}
