# syntax=docker/dockerfile:1

# Base stage with Bun. Keep in step with the local dev Bun: 1.3.3 could not
# load any react-dom/server build of React 19.3 ("Expected CommonJS module to
# have a function wrapper"), which broke every email rendered by the task runner.
FROM oven/bun:1.4.4-alpine AS base
WORKDIR /app

# Install Node.js for `next build`, which runs on Node. The production server
# (`vibe start`) runs Next.js on Bun, whose own ICU carries every locale.
# `apk upgrade` pulls the latest security patches for the base packages too
# (e.g. CVE-2026-111497, Node2Shell, fixed in 22.23.4).
# icu-data-full: Alpine's nodejs links the system ICU, which ships English-only
# data (icu-data-en) by default. `next build` prerenders pages under Node, so
# without it every Intl.NumberFormat/DateTimeFormat call on de/pl/fr/it/es pages
# fell back to the root locale ("PLN 6.18", "1,048,576 Token", "Nov 17, 2026").
# ffmpeg (with ffprobe): the media muxing tools image_audio_to_video and
# concat_video run it on the server (src/vibe/agent/shared/ffmpeg.ts).
RUN apk upgrade --no-cache && apk add --no-cache nodejs icu-data-full python3 make g++ libxml2-utils ffmpeg

# BEGIN_GENERATED_ENV_ARGS
# Intentionally empty - see updateDockerfile in generator.ts for why.
# END_GENERATED_ENV_ARGS

ENV NEXT_TELEMETRY_DISABLED=1

# Copy lockfile + manifests first so the install layer is only invalidated when
# dependencies actually change, not on every source edit.
COPY package.json bun.lock ./
# bun applies patchedDependencies (package.json) during install - the patch
# files must exist before `bun install --frozen-lockfile` runs.
COPY patches ./patches

ENV NODE_ENV=production

# Opt-in production image. BuildKit skips this stage for the default image.
FROM base AS tanstack
# The Vite compiler needs build-time dependencies such as @vitejs/plugin-react.
RUN NODE_ENV=development bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN RAYON_NUM_THREADS=2 UV_THREADPOOL_SIZE=2 NODE_OPTIONS=--max-old-space-size=12288 VIBE_BUILD_PLACEHOLDER_ENV=true \
    bun src/vibe/platforms/cli/vibe-runtime.ts build --framework=tanstack --migrate=false --seed=false && \
    (test -s .dist-tanstack/server/index.mjs && test -d .dist-tanstack/public || \
      (echo "ERROR: TanStack production build is missing its Nitro server entry or public directory" >&2 && exit 1))

ARG VIBE_IMAGE_REVISION
RUN printf '%s\n' "$VIBE_IMAGE_REVISION" > .vibe-image-revision

EXPOSE 3000 4000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["bun", "src/vibe/platforms/cli/vibe-runtime.ts", "start", "--framework=tanstack"]

# Keep the final stage as the default for Docker and Compose builds.
FROM base AS next

# Install dependencies
# No cache mount: sharing=locked deadlocks on stale flock from killed builds; sharing=shared still causes
# low-throughput stalls (DNS was the real culprit — see --network=host on buildx). Plain install without any
# cache mount completes ~50s. Docker layer cache handles the real cost: if package.json/bun.lock
# haven't changed, this layer is cached and never re-runs.
# --ignore-scripts: postinstall runs "node bootstrap-vibe-runtime.mjs setup" which requires source files
# that don't exist yet (COPY . . runs after install). The script would exit-1 before VIBE_SKIP_SETUP is checked.
RUN bun install --frozen-lockfile --ignore-scripts

# Copy rest of the source after install so source-only changes skip the install layer
COPY . .

# Build
# DB unreachable at build time (docker network only); migrations run via docker compose run in install-docker.sh
# VIBE_BUILD_PLACEHOLDER_ENV: set only on this command's shell env (not a persisted
# image ENV) - bakes runtime-patch sentinels into every NEXT_PUBLIC_* value instead of
# real ones. Real public config + the secrets behind NEXT_PUBLIC_AGENT_* never need to
# reach the build; the container patches the compiled bundle with real values at start.
# See runtime-env-placeholders.ts / server/server/start/runtime-env-patch.ts.
# Bypass the Node compiler cache to reduce peak RSS. The client and edge
# compilers still use the cache mount.
ARG VIBE_DISABLE_NEXT_SERVER_WEBPACK_CACHE=1
ARG VIBE_IMAGE_REVISION
ENV NEXT_DEPLOYMENT_ID=$VIBE_IMAGE_REVISION
# Bound V8 old space and the native Tailwind/SWC worker pools separately;
# the heap limit does not cover them.
# Start with compact route-handler keys from the patched Next loader.
# The v2 cache retains past copies of the route table in its server index.
RUN --mount=type=cache,target=/app/.next-prod/cache,id=next-vibe-next-cache-v3,sharing=locked \
    RAYON_NUM_THREADS=2 UV_THREADPOOL_SIZE=2 NODE_OPTIONS=--max-old-space-size=16384 VIBE_BUILD_PLACEHOLDER_ENV=true bun src/vibe/platforms/cli/vibe-runtime.ts build --migrate=false --seed=false --db-setup=false --webpack=true && \
    test -f .next-prod/BUILD_ID || (echo "ERROR: .next-prod/BUILD_ID missing - Next.js build failed" && exit 1)

# Record the deployment ID used by Next and the edge asset stager.
RUN printf '%s\n' "$VIBE_IMAGE_REVISION" > .vibe-image-revision
RUN printf '%s\n' "$NEXT_DEPLOYMENT_ID" > .vibe-next-deployment-id


# Port 3000: HTTP + WebSocket (proxy mode, default).
# Port 4000: WebSocket sidecar (opt-in via VIBE_DISABLE_PROXY=true).
EXPOSE 3000 4000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the application using vibe CLI (skipPre=true by default: migrations ran at build time)
CMD ["bun", "src/vibe/platforms/cli/vibe-runtime.ts", "start"]
