# speedtest

Realtime lobby game. `client/` and `server/` are standalone projects (Node 22.18+). `shared/` holds types for development only.

## Run locally

In two terminals:

```sh
cd server && npm install && npm run dev   # :3000
cd client && npm install && npm run dev   # http://localhost:5173
```

## Deploy

**Server** (any host that runs Node and supports WebSockets):

```sh
npm ci --omit=dev
CLIENT_ORIGIN=https://you.github.io PORT=3000 npm start
```

`CLIENT_ORIGIN` is scheme and host only, without a path.

**Client** (any static host):

```sh
VITE_SERVER_URL=https://your-game-server.example.com npm run build
```

Upload `client/dist/`. GitHub Pages uses HTTPS, so the server URL must be HTTPS too.

## Events

`shared/events.ts` types the Socket.IO events for both sides. Only import it with `import type`, so that neither app needs it at runtime. Put no runtime code there.
