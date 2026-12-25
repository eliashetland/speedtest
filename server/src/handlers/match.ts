// Starting, tapping and ending, for whichever game the room is playing
import { finish } from '../games/board.ts'
import { passBomb } from '../games/bomb/bomb.ts'
import { reflexTap } from '../games/reflex/reflex.ts'
import { wantedTap } from '../games/wanted/wanted.ts'
import { penalize } from '../games/solo/solo.ts'
import { placed, startIntro } from '../games/intro.ts'
import { games } from '../games/index.ts'
import type { GameSocket } from '../io.ts'
import { broadcast, findRoom, isReady } from '../rooms.ts'
import { asHost } from './validate.ts'

export function matchHandlers(socket: GameSocket) {
  socket.on('game:start', (options, reply) => {
    if (typeof reply !== 'function') return
    const found = asHost(socket, reply, 'Only the host can start')
    if (!found) return
    const { room } = found
    // Also allowed from the results screen, to start over
    if (room.phase === 'playing' || room.phase === 'intro') return reply({ ok: false, error: 'Game has already started' })
    if (!isReady(room)) {
      return reply({ ok: false, error: 'Not everyone is ready' })
    }
    const game = games[room.gameType]
    const settings = options ?? {}
    const error = game.check(settings, room)
    if (error) return reply({ ok: false, error })

    reply({ ok: true })
    // Starting over from the results, everyone knows the rules and the phones are in place
    startIntro(room, settings, room.phase === 'finished' ? 'countdown' : 'rules')
  })

  socket.on('game:press', (slot, color, phoneMs) => {
    if (slot !== 0 && slot !== 1) return
    const found = findRoom(socket)
    if (!found || found.room.phase !== 'playing') return
    const { room, player } = found
    // Ignore taps on a slot that has changed since the player saw it
    if (player.slots[slot] !== color) return
    // Only Solo takes points for these
    if (color === null || color === 'mine') return penalize(room, player, slot)
    const owner = [...room.players.values()].find((p) => p.color === color)
    if (!owner) return

    // Use the phone's own timing, which leaves out the network. It can't be longer
    // than the time the server saw pass.
    const elapsed = Date.now() - (room.placedAt.get(color) ?? Date.now())
    const timed = typeof phoneMs === 'number' && phoneMs >= 0 && phoneMs <= elapsed
    const ms = timed ? Math.round(phoneMs) : elapsed

    owner.score++
    owner.fastest = Math.min(owner.fastest ?? ms, ms)
    games[room.gameType].tapped(room, { player, slot, color, owner, ms })
  })

  socket.on('bomb:pass', (pass, targetId) => {
    const found = findRoom(socket)
    if (found?.room.phase === 'playing') passBomb(found.room, found.player, pass, targetId)
  })

  socket.on('reflex:tap', (round, ms) => {
    const found = findRoom(socket)
    if (found?.room.phase === 'playing') reflexTap(found.room, found.player, round, ms)
  })

  socket.on('intro:ready', () => {
    const found = findRoom(socket)
    if (found) placed(found.room, found.player)
  })

  socket.on('wanted:tap', (seed, color) => {
    const found = findRoom(socket)
    if (found?.room.phase === 'playing') wantedTap(found.room, found.player, seed, color)
  })

  // Host only: back to the lobby
  socket.on('game:end', (reply) => {
    if (typeof reply !== 'function') return
    const found = asHost(socket, reply, 'Only the host can end the game')
    if (!found) return
    finish(found.room)
    found.room.intro = null
    found.room.phase = 'lobby'
    reply({ ok: true })
    broadcast(found.room)
  })
}
