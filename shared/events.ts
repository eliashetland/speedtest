export interface Player {
  id: string
  name: string
}

export interface Lobby {
  code: string
  players: Player[]
}

export type JoinResult = { ok: true } | { ok: false; error: string }

export interface ClientToServerEvents {
  'lobby:join': (name: string, code: string, reply: (result: JoinResult) => void) => void
  'lobby:leave': () => void
}

export interface ServerToClientEvents {
  'lobby:update': (lobby: Lobby) => void
}
