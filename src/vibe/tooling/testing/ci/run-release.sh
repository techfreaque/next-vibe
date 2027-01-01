#!/usr/bin/env bash
# run-release.sh <log folder> [browsers <commit>]: every test a release needs, for the commit in the
# current folder. With `browsers`, the browser tests that no release runs.
# The deploy gate starts it in the exported commit. It uses disposable databases and an empty
# home folder, never the .env or the servers of the project around it.
# Prints one line "FAILED <job>: <test>" per failure. The full logs are in the log folder.
set -uo pipefail

logs=${1:?log folder} commit=${3:-}
root=$(pwd -P)
gate_env="$root/.env"
gate_env_identity() {
  [[ -f "$gate_env" && ! -L "$gate_env" ]] || return 1
  stat -c '%d:%i:%h' -- "$gate_env"
}
if [[ "${root%/*}" != */.tmp/image-build || ! -d "$root/.git" || -L "$root/.git" ||
      $(git rev-parse --show-toplevel) != "$root" || -s "$gate_env" ]] ||
   ! tracked_env=$(git ls-files -- .env) || [[ -n "$tracked_env" ]] ||
   ! gate_env_initial=$(gate_env_identity) || [[ "$gate_env_initial" != *:1 ]]; then
  echo "This runs in the release export with an empty .env. The deploy gate starts it." >&2
  exit 2
fi
mkdir -p "$logs" "$root/.tmp"
scratch=$(mktemp -d "$root/.tmp/release-tests-XXXXXX")
# Outside the project as a real one, and on its disk: tests move folders between the two.
mkdir -p "$HOME/.cache"
home=$(mktemp -d "$HOME/.cache/vibe-release-home-XXXXXX")
containers=()
jobs_running=()
cleanup() {
  for pid in "${jobs_running[@]}"; do kill -TERM "$pid" 2>/dev/null || true; done
  wait
  for id in "${containers[@]}"; do docker rm -f "$id" >/dev/null 2>&1 || true; done
  find "$scratch" "$home" -depth -delete 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 143' TERM INT HUP

# Type checks and editor diagnostics use tsrs only. Two texts may name the old tools: the rule
# for agents that forbids them, and the comment on the file name the editor extension requires.
old_compiler='(^|[^[:alnum:]_.-])[t]sgo([^[:alnum:]_-]|$)|[@]typescript/native-preview'
found=$(git grep -nEI -e "$old_compiler" \
  --and --not -e '^[[:space:]]*\*[[:space:]]' \
  --and --not -e 'Never start (\\)?`[t]sgo(\\)?`, (\\)?`tsc(\\)?` or (\\)?`eslint(\\)?` directly[[:space:]]+\|$' \
  --and --not -e '^[[:space:]]*("  )?// The native-preview extension requires the ts[g]o filename supplied by tsrs\.(\\n\$&",)?$' \
  -- . ':!src/generated' | cut -c1-200)
if [[ -n "$found" ]]; then
  echo "FAILED sources: use tsrs for type checking and editor diagnostics: $found"
  exit 1
fi

clean=(
  env -i "PATH=$PATH" "HOME=$home" "USER=${USER:-}" LANG=C.UTF-8 CI=true
  "PLAYWRIGHT_BROWSERS_PATH=${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"
  WS_PUBSUB_TYPE=local
  # Invented, so that the payment tests run. They open no provider account.
  WHOP_ENVIRONMENT=sandbox WHOP_SANDBOX_API_KEY=ci-only WHOP_SANDBOX_WEBHOOK_SECRET=ci-only
  WHOP_SANDBOX_COMPANY_ID=biz_ci
  VIBE_ADMIN_USER_EMAIL=ci-admin@example.com VIBE_ADMIN_USER_PASSWORD=ci-admin-local-only
)

# Seconds instead of minutes: an import the image build cannot resolve ends the run here.
bundle_tests=(
  ./src/vibe/core/route/next-server-bundle.test.ts
  ./src/vibe/tooling/builder/repository/package-bundles.test.ts
)
if ! "${clean[@]}" bun test --isolate "${bundle_tests[@]}" > "$logs/bundle.log" 2>&1; then
  tail -n 40 "$logs/bundle.log"
  echo "FAILED bundle: ${bundle_tests[*]}"
  exit 1
fi
echo "PASSED bundle"

image=vibe-test-postgres
docker build --quiet --network host --tag "$image" - < Dockerfile.postgres > "$logs/postgres.log" 2>&1 || {
  tail -n 20 "$logs/postgres.log"
  echo "FAILED setup: the test database image does not build"
  exit 1
}
database_urls=()
# The browser tests run for hours beside somebody's work.
limits=()
if [[ "${2:-}" == browsers ]]; then limits=(--cpus 2); fi
start_database() {
  local id address
  id=$(docker run --detach --tmpfs /var/lib/postgresql/data --memory 3g --shm-size 256m "${limits[@]}" \
    --publish 127.0.0.1::5432 \
    --env POSTGRES_USER=vibe_test --env POSTGRES_PASSWORD=ci-only --env POSTGRES_DB=vibe_test \
    "$image" -c fsync=off -c full_page_writes=off -c max_connections=200) || return 1
  containers+=("$id")
  until docker exec "$id" pg_isready -h 127.0.0.1 -U vibe_test -d vibe_test > /dev/null; do
    [[ $(docker inspect --format '{{.State.Running}}' "$id") == true ]] || return 1
    sleep 1
  done
  address=$(docker port "$id" 5432/tcp)
  database_urls+=("postgres://vibe_test:ci-only@$address/vibe_test")
}

names=(shard-1 shard-2 shard-3 shard-4 gateway app)
if [[ "${2:-}" == browsers ]]; then names=(browsers); fi
for _ in "${names[@]}"; do # one each
  start_database || { echo "FAILED setup: a test database did not start"; exit 1; }
done
# One database is migrated and seeded, the others are copies of it.
"${clean[@]}" DATABASE_URL="${database_urls[0]}" \
  EMAIL_HOST=127.0.0.1 EMAIL_USER=ci-system EMAIL_PASS=ci-only EMAIL_FROM_EMAIL=ci-mail@example.com \
  bun src/vibe/tooling/testing/ci/setup-database.ts > "$logs/setup.log" 2>&1 || {
  tail -n 40 "$logs/setup.log"
  echo "FAILED setup: migrating and seeding the test database"
  exit 1
}
docker exec "${containers[0]}" pg_dump -Fc -U vibe_test vibe_test > "$scratch/seeded.dump"
for id in "${containers[@]:1}"; do
  docker exec -i "$id" pg_restore --exit-on-error --clean --if-exists -U vibe_test -d vibe_test \
    < "$scratch/seeded.dump" >> "$logs/setup.log" 2>&1 || {
    tail -n 20 "$logs/setup.log"
    echo "FAILED setup: copying the seeded test database"
    exit 1
  }
done

run_job() { # <index> <command...>
  local index=$1 name=${names[$1]} database=${database_urls[$1]:-}
  shift
  echo "START $name"
  "${clean[@]}" ${database:+"DATABASE_URL=$database"} "$@" > "$logs/$name.log" 2>&1 &
  jobs_running[index]=$!
}
# Somebody works on a machine with a dev server: leave it a third of the workers.
workers=3
if pgrep -x vibe-dev > /dev/null; then workers=2; fi
for shard in 1 2 3 4; do
  [[ "${names[$((shard - 1))]:-}" == "shard-$shard" ]] || continue
  run_job $((shard - 1)) "VIBE_TEST_WORKERS=$workers" bun src/vibe/tooling/testing/ci/run.ts "--shard=$shard/4"
done

# What a new user does first: install a fresh clone. Each set of packages is tried once.
packages=$(cat package.json bun.lock bunfig.toml patches/* | sha256sum | cut -c1-16)
installed="$(dirname "$logs")/install-$packages.passed"
if [[ "${names[0]}" != browsers && ! -e "$installed" ]]; then
  names+=(install)
  run_job 6 env -u CI "BUN_INSTALL_CACHE_DIR=$(bun pm cache)" bash -euo pipefail -c '
    mkdir "$1"
    command -p git archive --format=tar HEAD | tar -x -C "$1"
    cd "$1"
    git init -q
    : > .env # without it the setup takes the .env of a folder above
    bun install --frozen-lockfile
    # The postinstall step hides its exit code, so look at what it writes.
    [[ -f .mcp.json ]] || { echo "(fail) the install did not finish its setup"; exit 1; }
  ' install "$scratch/install"
fi

# The replays run real servers with time limits, so each has the machine to itself.
start_replay() { # <index>
  case "${names[$1]}" in
    gateway)
      run_job "$1" VIBE_FIXTURE_REPLAY_ONLY=1 VIBE_TEST_ALLOW_PAID=0 \
        bun test --isolate --timeout=60000 \
        ./src/vibe/agent/ai-stream/providers/native-agent/tests/gateway-callback-replay.test.ts
      ;;
    app | browsers)
      # Earlier jobs can persist generated fixture keys into the gate's empty
      # sentinel. Reset it only after those jobs have been joined.
      if [[ $(gate_env_identity) != "$gate_env_initial" ]] || ! : > "$gate_env"; then
        echo "FAILED ${names[$1]}: the gate-owned .env could not be reset safely"
        return 1
      fi
      run_job "$1" VIBE_RELEASE_TESTS=1 "VIBE_RELEASE_LOGS=$(realpath "$logs")" \
        "VIBE_RELEASE_COMMIT=$commit" "VIBE_BROWSER_WINDOW_START=${VIBE_BROWSER_WINDOW_START:-}" \
        bash src/vibe/tooling/testing/ci/run-app-replays.sh "${names[$1]}"
      ;;
  esac
}

failed=0
for index in 0 1 2 3 6 4 5; do
  [[ -n "${names[$index]:-}" ]] || continue # the install job is not always there
  if ! start_replay "$index"; then
    failed=1
    continue
  fi
  name=${names[$index]} passed=1
  wait "${jobs_running[$index]}" || passed=0
  grep -aE '^(TRIAL |\[ci tests\] REPEATED )' "$logs/$name.log" || true
  if [[ "$passed" == 1 ]]; then
    echo "PASSED $name"
    if [[ "$name" == install ]]; then : > "$installed"; fi
    continue
  fi
  failed=1
  # run.ts ends with its failures by file. The other jobs only have Bun's own lines.
  listed=$(awk '
    /^\[ci tests\] [0-9]+ failing files:/ { list = 1; next }
    /^\[ci tests\]/ { list = 0 }
    list && /^  [^ ]/ { file = $1 }
    list && /^    / { sub(/^ +(\(fail\) )?/, ""); print file " > " $0 }
  ' "$logs/$name.log")
  [[ -n "$listed" ]] || listed=$(sed -n 's/^(fail) //p' "$logs/$name.log" | sort -u)
  if [[ -z "$listed" ]]; then
    tail -n 30 "$logs/$name.log"
    listed="the job ended without naming a test"
  fi
  while IFS= read -r line; do echo "FAILED $name: $line"; done <<< "$listed"
done
jobs_running=()
exit "$failed"
