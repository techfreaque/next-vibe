#!/usr/bin/env bash
# Run HTTP and browser sync replays against two app instances of the release export.
set -euo pipefail

if [[ "${VIBE_RELEASE_TESTS:-}" != 1 ]]; then
  echo "run-release.sh starts this. Use the shared Atlas and Hermes servers for local browser replays." >&2
  exit 2
fi

root=$(git rev-parse --show-toplevel)
cd "$root"

export VIBE_TEST_ATLAS_URL=http://localhost:3150
export VIBE_TEST_HERMES_URL=http://localhost:3160
export VIBE_FIXTURE_REPLAY_ONLY=1 VIBE_TEST_ALLOW_PAID=0
export NEXT_PUBLIC_VIBE_MODE=dev
# The browser aborts speech generation. A fixture key lets the app render the voice form.
export ELEVENLABS_API_KEY=local-replay-fixture
# The chat suites answer from recordings of these two providers. Without a key the
# app offers no model at all, so nothing can be sent.
export OPENROUTER_API_KEY=local-replay-fixture UNCENSORED_AI_API_KEY=local-replay-fixture

# run-release.sh already migrated and seeded the caller. Clone it for the peer
# before either server opens a pool.
HERMES_DATABASE_URL=$(bun -e '
  import { Client } from "pg";
  import { assertTestEnvironment } from "./src/vibe/tooling/testing/production-guard.mjs";
  assertTestEnvironment();
  const caller = new URL(process.env.DATABASE_URL ?? "");
  if (caller.pathname !== "/vibe_test") process.exit(1);
  const maintenance = new URL(caller);
  maintenance.pathname = "/postgres";
  const client = new Client({ connectionString: maintenance.href });
  await client.connect();
  try {
    await client.query("CREATE DATABASE vibe_test_peer TEMPLATE vibe_test");
  } finally {
    await client.end();
  }
  caller.pathname = "/vibe_test_peer";
  process.stdout.write(caller.href);
')
export HERMES_DATABASE_URL

mkdir -p .tmp
fixture_root=$(mktemp -d "$root/.tmp/ci-app-replays-XXXXXX")
atlas_root="$fixture_root/atlas"
hermes_root="$fixture_root/hermes"
test_tmp="$fixture_root/test-tmp"
atlas_pid=
hermes_pid=
atlas_redis=
hermes_redis=
cleanup() {
  for pid in "$atlas_pid" "$hermes_pid"; do
    if [[ -n "$pid" ]]; then kill -TERM "$pid" 2>/dev/null || true; fi
  done
  wait || true
  if [[ -d "$test_tmp" ]]; then find "$test_tmp" -depth -delete; fi
  for redis in "$atlas_redis" "$hermes_redis"; do
    if [[ -n "$redis" ]]; then docker stop "$redis" >/dev/null || true; fi
  done
}
trap cleanup EXIT
trap 'exit 143' TERM INT HUP

# API workers, the browser hub and the test CLI are separate processes. Give
# each app its own bus so its publications reach its hub over the normal path.
start_bus() {
  docker run --detach --rm --publish 127.0.0.1::6379 redis:7-alpine \
    redis-server --save "" --appendonly no
}
atlas_redis=$(start_bus)
hermes_redis=$(start_bus)
atlas_redis_url="redis://$(docker port "$atlas_redis" 6379/tcp)"
hermes_redis_url="redis://$(docker port "$hermes_redis" 6379/tcp)"
export WS_PUBSUB_TYPE=redis REDIS_URL="$atlas_redis_url"

for app_root in "$atlas_root" "$hermes_root"; do
  mkdir -p "$app_root"
  git archive HEAD | tar -xf - -C "$app_root"
  git init -q "$app_root"
  ln -s "$root/node_modules" "$app_root/node_modules"
  cp -a "$root/src/generated/." "$app_root/src/generated/"
  # Without it the app takes the .env of a folder above.
  : > "$app_root/.env"
done

start_app() {
  local app_root=$1 app_url=$2 port=$3 database=$4 instance=$5 redis_url=$6
  shift 6
  cd "$app_root"
  exec env DATABASE_URL="$database" VIBE_INSTANCE_ID="$instance" REDIS_URL="$redis_url" \
    NEXT_PUBLIC_APP_URL="$app_url" NEXT_PUBLIC_PROJECT_URL="$app_url" \
    bun src/vibe/platforms/cli/vibe-runtime.ts "$@" dev \
      --port="$port" --watch="${watch_sources:-false}" --skipTaskRunner=true --skipDbSetup=true
}
start_app "$atlas_root" "$VIBE_TEST_ATLAS_URL" 3150 "$DATABASE_URL" atlas "$atlas_redis_url" > "$fixture_root/atlas.log" 2>&1 &
atlas_pid=$!
start_app "$hermes_root" "$VIBE_TEST_HERMES_URL" 3160 "$HERMES_DATABASE_URL" hermes "$hermes_redis_url" --hermes > "$fixture_root/hermes.log" 2>&1 &
hermes_pid=$!

wait_for_app() { # <url> <pid> <log>
  until curl --fail --silent --max-time 10 "$1/robots.txt" > /dev/null; do
    if ! kill -0 "$2"; then
      tail -n 60 "$3"
      return 1
    fi
    sleep 1
  done
  # A static robots response precedes the renderer's first application load. The
  # proxy answers 502 to 504 until that is done; any other error is a real one.
  local status try
  for try in {1..15}; do
    status=$(curl --silent --output /dev/null --write-out '%{http_code}' "$1/en-GLOBAL/user/login") || true
    [[ "$status" == 50[234] ]] || break
    sleep 2
  done
  [[ "$status" == 200 ]] && return
  tail -n 60 "$3"
  echo "(fail) $1/en-GLOBAL/user/login answers $status after $try tries"
  return 1
}
wait_for_app "$VIBE_TEST_ATLAS_URL" "$atlas_pid" "$fixture_root/atlas.log" || exit 1
wait_for_app "$VIBE_TEST_HERMES_URL" "$hermes_pid" "$fixture_root/hermes.log" || exit 1
cp "$hermes_root/.tmp/.hermes-dev.pid" "$atlas_root/.tmp/.hermes-dev.pid"
cd "$atlas_root"
export NEXT_PUBLIC_APP_URL="$VIBE_TEST_ATLAS_URL"
export NEXT_PUBLIC_PROJECT_URL="$VIBE_TEST_ATLAS_URL"
export E2E_BASE_URL="$VIBE_TEST_ATLAS_URL" SEO_CONTRACT_ORIGIN="$VIBE_TEST_ATLAS_URL"

mkdir "$test_tmp"
export TMPDIR="$test_tmp"

# Runs one suite and leaves its output in $suite_log. A time limit says as much about
# the load as about the code, so such a suite runs once more. One that skips every
# test proves nothing and counts as red.
suite_log="$fixture_root/suite.log"
run_suite() { # <file>
  local try
  for try in first repeat; do
    if bun test --isolate --timeout=20000 "./$1" > "$suite_log" 2>&1; then
      grep -qE '^ *[1-9][0-9]* pass$' "$suite_log" && return
      echo "(fail) $1 ran no test" >> "$suite_log"
      return 1
    fi
    [[ "$try" == first ]] &&
      grep -qE 'Timeout [0-9]+ms exceeded|timed out after [0-9]+ms' "$suite_log" || return 1
    echo "REPEATING after a time limit: $1"
    sed 's/^(fail)/(time limit)/' "$suite_log"
  done
}

# The run folder goes away with the next run. What explains a red suite stays with the logs.
keep_evidence() { # <file> <first line of the app's log>
  local kept
  kept="$VIBE_RELEASE_LOGS/red-$(basename "$1" .e2e.test.ts)"
  mkdir -p "$kept"
  cp "$suite_log" "$kept/suite.log"
  tail -n "+$2" "$fixture_root/atlas.log" > "$kept/app.log"
  if [[ -d "$atlas_root/.tmp/e2e/artifacts" ]]; then cp -r "$atlas_root/.tmp/e2e/artifacts" "$kept/"; fi
  echo "KEPT $kept"
}

failed=0
for file in \
  src/user/public/login/login.e2e.test.ts \
  src/user/public/signup/signup.e2e.test.ts \
  src/vibe/agent/ai-stream/cancel/cancel.e2e.test.ts \
  src/vibe/agent/skills/favorites/sync-browser.test.ts \
  src/vibe/agent/cortex/cortex-sync.test.ts \
  src/vibe/agent/media/media-studio/history/history-return.e2e.test.ts \
  src/vibe/agent/media/media-studio/history/lost-response.e2e.test.ts; do
  app_line=$(($(wc -l < "$fixture_root/atlas.log") + 1))
  run_suite "$file" || { failed=1; keep_evidence "$file" "$app_line"; }
  cat "$suite_log"
done

# On trial: a red file is reported and does not stop the release. After three
# green runs in a row it moves up to the tests that do.
for file in \
  src/vibe/agent/ai-stream/stream/guest-chat.e2e.test.ts \
  src/vibe/agent/ai-stream/stream/stream.e2e.test.ts \
  src/_pages/story/story-pages.e2e.test.ts \
  src/_pages/seo-route-contract.e2e.test.ts; do
  started=$SECONDS state=green
  app_line=$(($(wc -l < "$fixture_root/atlas.log") + 1))
  run_suite "$file" || state=red
  echo "TRIAL $state $((SECONDS - started))s $file"
  if [[ "$state" == red ]]; then
    keep_evidence "$file" "$app_line"
    sed 's/^(fail)/(trial fail)/' "$suite_log"
    echo "==> what the app reported meanwhile"
    tail -n "+$app_line" "$fixture_root/atlas.log" | grep -aiE 'error|warn|fixture' | cut -c1-400 | tail -n 40 || true
  fi
done

# A generation after a merge rewrites hundreds of files at once. A dev server that
# watches its sources reloads once for all of them and keeps answering.
kill -TERM "$atlas_pid" "$hermes_pid" 2>/dev/null || true
wait "$atlas_pid" "$hermes_pid" 2>/dev/null || true
hermes_pid=
watch_log="$fixture_root/watch.log"
watch_sources=true start_app "$atlas_root" "$VIBE_TEST_ATLAS_URL" 3150 "$DATABASE_URL" atlas "$atlas_redis_url" > "$watch_log" 2>&1 &
atlas_pid=$!
state=red started=$SECONDS
if wait_for_app "$VIBE_TEST_ATLAS_URL" "$atlas_pid" "$watch_log"; then
  started=$SECONDS
  find "$atlas_root/src/generated/app-tanstack/routes" -type f -exec touch {} +
  until grep -q 'files changed at once, one reload for all' "$watch_log" || ((SECONDS - started > 60)); do sleep 1; done
  if grep -q 'files changed at once, one reload for all' "$watch_log" &&
    wait_for_app "$VIBE_TEST_ATLAS_URL" "$atlas_pid" "$watch_log"; then state=green; fi
fi
grep -a 'files changed at once' "$watch_log" || true
echo "TRIAL $state $((SECONDS - started))s all route files changed at once"
if [[ "$failed" == 1 ]]; then
  # The tail holds only the last test file. A sync test that waited for a change
  # in vain (favorites FSB8) needs what the pair's socket, bridge and sync
  # exchange did while it waited.
  for app in atlas hermes; do
    echo "==> $app: connection, bridge and sync lines"
    grep -nE 'WsConnection|RemoteEventBridge|ReverseUpdate|Sync provider|remote-event-bridge|/ws|[Ff]avorite' \
      "$fixture_root/$app.log" | cut -c1-300 | tail -n 200 || true
  done
  tail -n 60 "$fixture_root/atlas.log" "$fixture_root/hermes.log"
fi
exit "$failed"
