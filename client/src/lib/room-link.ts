// Set in vite.config.ts
declare const __LAN_HOST__: string

// The QR code holds a link to this page, so a phone's camera app can open it too
export function roomLink(code: string) {
  const url = new URL(location.href)
  // Other phones can't reach "localhost", so use the network address in "lan" mode
  if (url.hostname === 'localhost' && __LAN_HOST__) url.hostname = __LAN_HOST__
  return `${url.origin}${url.pathname}?room=${encodeURIComponent(code)}`
}

export function roomFromLink(link: string) {
  try {
    return new URL(link).searchParams.get('room') ?? ''
  } catch {
    return ''
  }
}
