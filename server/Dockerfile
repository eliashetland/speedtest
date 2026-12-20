# The game server. Build from this folder: docker build -t speedtest-server .
# Only types come from ../shared, and Node drops those imports, so nothing outside is needed.
# Kept small as in https://www.linkedin.com/pulse/optimizing-nodejs-docker-image-file-size-benjamin-killingberg-uwfrf/
# (the server runs its TypeScript directly, so there is nothing to build first)

# Installs the dependencies with npm, which the final image then does without
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
# Type definitions, source maps and docs are never read while running
RUN find node_modules -type f \( -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' -o -name '*.map' -o -iname '*.md' \) ! -iname 'license*' -delete

# Plain Alpine with only Node, which must be 22.18 or newer to run TypeScript
FROM alpine:3.23
# tini passes on the stop signal, which Node ignores when it is the first process
RUN apk add --no-cache nodejs tini

WORKDIR /app
ENV NODE_ENV=production PORT=3000

COPY package.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src

USER nobody
EXPOSE 3000
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/index.ts"]
