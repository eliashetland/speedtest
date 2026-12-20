import basicSsl from '@vitejs/plugin-basic-ssl'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { networkInterfaces } from 'node:os'
import { defineConfig } from 'vite'

// This computer's address on the local network
const lanHost = Object.values(networkInterfaces())
  .flatMap((list) => list ?? [])
  .find((a) => a.family === 'IPv4' && !a.internal)?.address

// https://vite.dev/config/
// The "lan" mode (npm run dev:lan) serves HTTPS, which phones require for camera access
export default defineConfig(({ mode }) => ({
  plugins: [svelte(), mode === 'lan' && basicSsl()],
  // Relative asset paths, so the build also works under a subpath such as GitHub Pages
  base: './',
  define: { __LAN_HOST__: JSON.stringify(mode === 'lan' ? (lanHost ?? '') : '') },
  // An HTTPS page can't connect to a plain HTTP server, so Vite forwards the game connection
  server: mode === 'lan' ? { proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } } } : {},
}))
