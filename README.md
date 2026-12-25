# speedtest

Realtime lobby game. `client/` and `server/` are standalone projects (Node 22.18+). `shared/` holds types for development only.

## Where things are

```
server/src/
  index.ts          starts the server
  handlers/         one function per message from a phone: lobby.ts, match.ts
  games/chaos/      Chaos rules
  games/duel/       Duel rules, and who meets whom
  games/last-standing/  Last Man Standing rules
  games/bomb/       Bomb rules
  games/wanted/     Wanted rules
  games/reflex/     Reflex rules
  games/solo/       Solo rules: turns and mines
  games/board.ts    the colored slots on the screens
  rooms.ts          what a room holds
  open-rooms.ts     the list of rooms shown on the join screen
  membership.ts     creating, entering and leaving rooms
  config.ts         colors and player limits

client/src/
  App.svelte        picks which screen to show
  screens/          one file per screen
  components/       pieces used by the screens
  games/chaos/      Chaos screen and settings
  games/duel/       Duel screen and settings
  games/last-standing/  Last Man Standing screen
  games/bomb/       Bomb screen and settings
  games/wanted/     Wanted screen, moving crowd and settings
  games/reflex/     Reflex screen and settings
  games/solo/       Solo screen and settings
  games/common/     what the games share: the tap slots, shatter effect, scoreboard
  lib/session.svelte.ts   the app's state and everything it sends to the server

shared/events.ts    the messages between phone and server
```

A tap travels: `games/common/taps.svelte.ts` → `handlers/match.ts` → the game's `tapped` → `lib/session.svelte.ts`.

## Add a game

1. Add its name to `GameType` in `shared/events.ts`.
2. Server: create `games/<name>/` with an object matching `games/types.ts`, and list it in `games/index.ts` and `GAME_TYPES` in `config.ts`.
3. Client: create its screen in `games/<name>/`, then add it to `games/GameScreen.svelte`, `components/GameSettings.svelte` and `lib/game-info.ts` (name, icon and rules).

A game with its own settings or state also needs them in `StartOptions` and `Room`.

## Run locally

In two terminals:

```sh
cd server && npm install && npm run dev   # :3000
cd client && npm install && npm run dev   # http://localhost:5173
```

To play on phones on the same network:

```sh
cd server && npm run dev
cd client && npm run dev:lan
```

Open the `https://192.168.…` "Network" address that the client prints, on every device including this computer. The certificate is self-signed, so accept the browser's warning the first time.

## Deploy

**Server** (any host that runs Node and supports WebSockets):

```sh
npm ci --omit=dev
CLIENT_ORIGIN=https://you.github.io PORT=3000 npm start
```

`CLIENT_ORIGIN` is scheme and host only, without a path.

Or with Docker:

```sh
docker run -d --restart unless-stopped -p 3000:3000 -e CLIENT_ORIGIN=https://you.github.io ghcr.io/eliashetland/speedtest-server
```

`.github/workflows/pages.yml` pushes that image on every change on `main`. To build it yourself: `docker build -t speedtest-server server`.

The container speaks plain HTTP, so put HTTPS in front of it, such as your host's own or a reverse proxy. Run only one: rooms are kept in memory.

**Client** (any static host):

```sh
VITE_SERVER_URL=https://your-game-server.example.com npm run build
```

Upload `client/dist/`. GitHub Pages uses HTTPS, so the server URL must be HTTPS too.

For GitHub Pages, `.github/workflows/pages.yml` does this on every push to `main`. Set it up once: under Settings → Pages choose "GitHub Actions" as the source, and add a repository variable `VITE_SERVER_URL` under Settings → Secrets and variables → Actions.

## Events

Only import `shared/events.ts` with `import type`, so neither app needs it when running. Put no code there that runs.
