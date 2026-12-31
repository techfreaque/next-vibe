#!/usr/bin/env sh
# next-vibe visual installer bootstrap (macOS and Linux)
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/techfreaque/next-vibe/main/scripts/install/install.sh | sh
#
# Environment / flag overrides:
#   VIBE_INSTALL_DIR   Target checkout directory (default: "$HOME/next-vibe")
#   VIBE_REPO_URL      Git repository URL (default: https://github.com/techfreaque/next-vibe.git)
#   VIBE_REPO_BRANCH   Optional git branch to clone
#   VIBE_PORT          Preferred localhost port (default: 3000; auto-picks free port if busy)
#   VIBE_STATE_FILE    Path to installer state JSON
#   VIBE_NO_BROWSER    Set to 1 to skip opening the browser
#   VIBE_DETACH        Set to 1 to leave the local server running in background and exit
#   VIBE_BUN_VERSION   Bun version next-vibe runs on (default: 1.4.4, package.json packageManager)
#   VIBE_STEPS         Comma list of steps to run (git,bun,clone,dependencies,server,open; default: all)
#   VIBE_MACHINE       Set to 1 to print "@@vibe:state" after every state write (used by the desktop installer)

set -eu

# ---------------------------------------------------------------------------
# Defaults & argument parsing
# ---------------------------------------------------------------------------

INSTALL_DIR="${VIBE_INSTALL_DIR:-$HOME/next-vibe}"
REPO_URL="${VIBE_REPO_URL:-https://github.com/techfreaque/next-vibe.git}"
REPO_BRANCH="${VIBE_REPO_BRANCH:-}"
PREFERRED_PORT="${VIBE_PORT:-3000}"
NO_BROWSER="${VIBE_NO_BROWSER:-0}"
DETACH="${VIBE_DETACH:-0}"
STATE_BASE="${XDG_STATE_HOME:-$HOME/.local/state}/next-vibe"
STATE_FILE="${VIBE_STATE_FILE:-$STATE_BASE/installer-state.json}"
LOCALE="${VIBE_LOCALE:-en-US}"
STEPS="${VIBE_STEPS:-all}"
MACHINE="${VIBE_MACHINE:-0}"

print_usage() {
  cat <<'EOF'
next-vibe installer (macOS / Linux)

Options:
  --dir <path>         Directory to clone or reuse (default: ~/next-vibe)
  --repo <url>         Git repository URL
  --branch <name>      Git branch to clone
  --port <number>      Preferred localhost port (default: 3000)
  --state-file <path>  Path to resumable installer state file
  --no-browser         Do not open the browser automatically
  --detach             Start server in background and exit once ready
  --steps <list>       Only run these steps (git,bun,clone,dependencies,server,open)
  --machine            Print state-change markers for the desktop installer
  -h, --help           Show this help
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dir)
      [ "$#" -ge 2 ] || { echo "Missing value for --dir" >&2; exit 2; }
      INSTALL_DIR="$2"
      shift 2
      ;;
    --repo)
      [ "$#" -ge 2 ] || { echo "Missing value for --repo" >&2; exit 2; }
      REPO_URL="$2"
      shift 2
      ;;
    --branch)
      [ "$#" -ge 2 ] || { echo "Missing value for --branch" >&2; exit 2; }
      REPO_BRANCH="$2"
      shift 2
      ;;
    --port)
      [ "$#" -ge 2 ] || { echo "Missing value for --port" >&2; exit 2; }
      PREFERRED_PORT="$2"
      shift 2
      ;;
    --state-file)
      [ "$#" -ge 2 ] || { echo "Missing value for --state-file" >&2; exit 2; }
      STATE_FILE="$2"
      shift 2
      ;;
    --no-browser)
      NO_BROWSER=1
      shift
      ;;
    --detach)
      DETACH=1
      shift
      ;;
    --steps)
      [ "$#" -ge 2 ] || { echo "Missing value for --steps" >&2; exit 2; }
      STEPS="$2"
      shift 2
      ;;
    --machine)
      MACHINE=1
      shift
      ;;
    -h|--help)
      print_usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      print_usage >&2
      exit 2
      ;;
  esac
done

# ---------------------------------------------------------------------------
# Logging helpers
# ---------------------------------------------------------------------------

log_step() {
  printf '\n[%s] %s\n' "$1" "$2"
}

log_info() {
  printf '  %s\n' "$1"
}

log_ok() {
  printf '  OK: %s\n' "$1"
}

log_warn() {
  printf '  NOTE: %s\n' "$1" >&2
}

log_err() {
  printf '  ERROR: %s\n' "$1" >&2
}

# ---------------------------------------------------------------------------
# OS & state tracking
# ---------------------------------------------------------------------------

UNAME_S="$(uname -s 2>/dev/null || echo unknown)"
UNAME_M="$(uname -m 2>/dev/null || echo unknown)"
case "$UNAME_S" in
  Darwin*) OS_NAME="macos" ;;
  Linux*)  OS_NAME="linux" ;;
  *)       OS_NAME="unix" ;;
esac

STARTED_AT="$(date -u +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || echo "")"
STEP_GIT="pending"
STEP_BUN="pending"
STEP_CLONE="pending"
STEP_DEPS="pending"
STEP_GITHUB="pending"
STEP_SERVER="pending"
VER_GIT=""
VER_BUN=""
CHECKOUT_MODE=""
ACTUAL_PORT="$PREFERRED_PORT"
APP_URL=""
LAST_ERROR=""
LAST_HINT=""
REPO_READY=0

want_step() {
  case ",$STEPS," in
    *,all,*|*",$1,"*) return 0 ;;
  esac
  return 1
}

# Resume: when the state file belongs to the same folder, keep the status of
# steps this run does not execute (the desktop installer runs them in groups).
read_state_value() {
  sed -n "s/.*\"$1\": \"\([a-z_]*\)\".*/\1/p" "$STATE_FILE" 2>/dev/null | head -n 1
}

if [ -f "$STATE_FILE" ] && grep -F -q "\"installDir\": \"$INSTALL_DIR\"" "$STATE_FILE" 2>/dev/null; then
  PREV_STARTED="$(sed -n 's/.*"startedAt": "\([^"]*\)".*/\1/p' "$STATE_FILE" | head -n 1)"
  [ -n "$PREV_STARTED" ] && STARTED_AT="$PREV_STARTED"
  for prev_step in git bun clone dependencies github server; do
    prev_val="$(read_state_value "$prev_step")"
    [ -n "$prev_val" ] || continue
    case "$prev_step" in
      git) STEP_GIT="$prev_val" ;;
      bun) STEP_BUN="$prev_val" ;;
      clone) STEP_CLONE="$prev_val" ;;
      dependencies) STEP_DEPS="$prev_val" ;;
      github) STEP_GITHUB="$prev_val" ;;
      server) STEP_SERVER="$prev_val" ;;
    esac
  done
  PREV_MODE="$(sed -n 's/.*"checkoutMode": "\([a-z]*\)".*/\1/p' "$STATE_FILE" | head -n 1)"
  [ -n "$PREV_MODE" ] && CHECKOUT_MODE="$PREV_MODE"
  VER_GIT="$(sed -n 's/.*"git": "\(git version[^"]*\)".*/\1/p' "$STATE_FILE" | head -n 1)"
  VER_BUN="$(sed -n 's/.*"bun": "\([0-9][^"]*\)".*/\1/p' "$STATE_FILE" | head -n 1)"
fi

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/	/\\t/g' | tr '\n' ' '
}

write_state_to() {
  target="$1"
  parent_dir="$(dirname "$target")"
  mkdir -p "$parent_dir"
  tmp_file="${target}.tmp.$$"
  now_ts="$(date -u +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || echo "")"
  cat > "$tmp_file" <<EOF
{
  "version": 1,
  "startedAt": "$(json_escape "$STARTED_AT")",
  "updatedAt": "$(json_escape "$now_ts")",
  "os": "$(json_escape "$OS_NAME")",
  "arch": "$(json_escape "$UNAME_M")",
  "installDir": "$(json_escape "$INSTALL_DIR")",
  "repoUrl": "$(json_escape "$REPO_URL")",
  "checkoutMode": "$(json_escape "$CHECKOUT_MODE")",
  "port": ${ACTUAL_PORT},
  "url": "$(json_escape "$APP_URL")",
  "steps": {
    "git": "$(json_escape "$STEP_GIT")",
    "bun": "$(json_escape "$STEP_BUN")",
    "clone": "$(json_escape "$STEP_CLONE")",
    "dependencies": "$(json_escape "$STEP_DEPS")",
    "github": "$(json_escape "$STEP_GITHUB")",
    "server": "$(json_escape "$STEP_SERVER")"
  },
  "versions": {
    "git": "$(json_escape "$VER_GIT")",
    "bun": "$(json_escape "$VER_BUN")"
  },
  "github": {
    "status": "$(json_escape "$STEP_GITHUB")",
    "repoUrl": "",
    "skipped": false
  },
  "lastError": "$(json_escape "$LAST_ERROR")",
  "lastHint": "$(json_escape "$LAST_HINT")"
}
EOF
  mv "$tmp_file" "$target"
}

save_state() {
  write_state_to "$STATE_FILE"
  if [ "$REPO_READY" = "1" ] && [ -d "$INSTALL_DIR" ]; then
    write_state_to "$INSTALL_DIR/.tmp/installer-state.json"
  fi
  if [ "$MACHINE" = "1" ]; then
    printf '@@vibe:state\n'
  fi
}

fail_with_recovery() {
  LAST_ERROR="$1"
  LAST_HINT="${2:-}"
  save_state
  log_err "$1"
  if [ -n "${2:-}" ]; then
    printf '\nNext step:\n  %s\n\nThen re-run this installer command to resume where it stopped.\n' "$2" >&2
  fi
  exit 1
}

# Make sure common user-space bin dirs are on PATH in this session.
export BUN_INSTALL="${BUN_INSTALL:-$HOME/.bun}"
# next-vibe pins the Bun line of package.json "packageManager" (bun@1.4.4).
# A different Bun already on the machine stays untouched; the pinned one goes
# into next-vibe's own folder and wins on PATH for next-vibe commands.
REQUIRED_BUN="${VIBE_BUN_VERSION:-1.4.4}"
VIBE_BUN_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/next-vibe/bun"
PATH="$VIBE_BUN_DIR/bin:$BUN_INSTALL/bin:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export PATH

printf '\nnext-vibe installer (%s / %s)\n' "$OS_NAME" "$UNAME_M"
printf 'Target folder: %s\n' "$INSTALL_DIR"
save_state

# ---------------------------------------------------------------------------
# Step 1: Git (non-admin first)
# ---------------------------------------------------------------------------

REUSED_SERVER=0
SERVER_PID=""

if want_step git; then
log_step "1/6" "Checking git"
STEP_GIT="in_progress"
save_state

has_working_git() {
  if ! command -v git >/dev/null 2>&1; then
    return 1
  fi
  # On macOS, /usr/bin/git is a shim that exits non-zero when CLT is missing.
  git --version >/dev/null 2>&1
}

if ! has_working_git; then
  log_info "git not found. Trying a user-space install first."
  if [ "$OS_NAME" = "macos" ]; then
    if command -v brew >/dev/null 2>&1 && [ -w "$(brew --prefix 2>/dev/null || echo /nonexistent)" ]; then
      brew install git || true
    else
      log_info "Requesting Apple Command Line Tools (no sudo required)..."
      xcode-select --install >/dev/null 2>&1 || true
      STEP_GIT="error"
      fail_with_recovery \
        "git is not installed yet. Apple Command Line Tools installer was opened." \
        "Finish the Apple Command Line Tools dialog, then re-run this installer."
    fi
  else
    if command -v brew >/dev/null 2>&1; then
      brew install git || true
    elif command -v nix-env >/dev/null 2>&1; then
      nix-env -iA nixpkgs.git || true
    elif command -v micromamba >/dev/null 2>&1; then
      micromamba install -y -c conda-forge git || true
    fi
  fi
fi

if ! has_working_git; then
  STEP_GIT="error"
  hint="Install git for your system, then re-run this command."
  if command -v apt-get >/dev/null 2>&1; then
    hint="sudo apt-get update && sudo apt-get install -y git"
  elif command -v dnf >/dev/null 2>&1; then
    hint="sudo dnf install -y git"
  elif command -v pacman >/dev/null 2>&1; then
    hint="sudo pacman -Sy --noconfirm git"
  elif command -v zypper >/dev/null 2>&1; then
    hint="sudo zypper install -y git"
  elif command -v apk >/dev/null 2>&1; then
    hint="sudo apk add git"
  fi
  fail_with_recovery "git is required to clone next-vibe." "$hint"
fi

VER_GIT="$(git --version 2>/dev/null | head -n 1 || echo "git")"
STEP_GIT="done"
save_state
log_ok "$VER_GIT"
fi

# ---------------------------------------------------------------------------
# Step 2: Bun (user-space, zero admin rights)
# ---------------------------------------------------------------------------

if want_step bun; then
log_step "2/6" "Checking Bun"
STEP_BUN="in_progress"
save_state

has_working_bun() {
  command -v bun >/dev/null 2>&1 && bun --version >/dev/null 2>&1
}

# Same minor line as REQUIRED_BUN (1.4.x for 1.4.4).
has_compatible_bun() {
  has_working_bun || return 1
  case "$(bun --version 2>/dev/null)" in
    "${REQUIRED_BUN%.*}".*) return 0 ;;
  esac
  return 1
}

if has_working_bun && ! has_compatible_bun; then
  log_info "Found Bun $(bun --version 2>/dev/null). next-vibe runs on Bun $REQUIRED_BUN, installing it next to it into $VIBE_BUN_DIR."
  BUN_TARGET="$VIBE_BUN_DIR"
else
  BUN_TARGET="$BUN_INSTALL"
fi

if ! has_compatible_bun; then
  log_info "Installing Bun $REQUIRED_BUN into $BUN_TARGET (user-space, no admin needed)..."
  if ! command -v curl >/dev/null 2>&1; then
    STEP_BUN="error"
    fail_with_recovery "curl is required to download Bun." "Install curl and re-run this installer."
  fi
  if ! command -v unzip >/dev/null 2>&1; then
    STEP_BUN="error"
    fail_with_recovery "unzip is required by the Bun installer." "Install unzip (for example: sudo apt-get install -y unzip) and re-run."
  fi
  if command -v bash >/dev/null 2>&1; then
    curl -fsSL https://bun.sh/install | BUN_INSTALL="$BUN_TARGET" bash -s "bun-v$REQUIRED_BUN"
  else
    curl -fsSL https://bun.sh/install | BUN_INSTALL="$BUN_TARGET" sh -s "bun-v$REQUIRED_BUN"
  fi
  PATH="$BUN_TARGET/bin:$PATH"
  export PATH
fi

if ! has_compatible_bun; then
  STEP_BUN="error"
  fail_with_recovery \
    "Bun could not be verified after installation." \
    "Install Bun from https://bun.sh and re-run this installer."
fi

VER_BUN="$(bun --version 2>/dev/null | head -n 1 || echo "bun")"
STEP_BUN="done"
save_state
log_ok "bun $VER_BUN"
fi

# ---------------------------------------------------------------------------
# Step 3: Clone or detect existing checkout (never overwrite)
# ---------------------------------------------------------------------------

is_next_vibe_checkout() {
  dir="$1"
  if [ -f "$dir/src/vibe/platforms/cli/vibe-runtime.ts" ]; then
    return 0
  fi
  if [ -d "$dir/.git" ] && [ -f "$dir/package.json" ] && grep -q '"name"[[:space:]]*:[[:space:]]*"next-vibe"' "$dir/package.json" 2>/dev/null; then
    return 0
  fi
  return 1
}

is_dir_empty() {
  dir="$1"
  # Returns 0 if directory has no entries (ignoring . and ..).
  [ -z "$(ls -A "$dir" 2>/dev/null)" ]
}

clone_repo() {
  if [ -n "$REPO_BRANCH" ]; then
    set -- --branch "$REPO_BRANCH"
  else
    set --
  fi
  if ! git clone --progress "$@" "$REPO_URL" "$INSTALL_DIR"; then
    STEP_CLONE="error"
    fail_with_recovery \
      "git clone failed." \
      "Check your internet connection to $REPO_URL, then try again."
  fi
}

if want_step clone; then
log_step "3/6" "Preparing next-vibe checkout"
STEP_CLONE="in_progress"
save_state

if [ -d "$INSTALL_DIR" ]; then
  if is_next_vibe_checkout "$INSTALL_DIR"; then
    CHECKOUT_MODE="existing"
    log_ok "Found existing next-vibe checkout at $INSTALL_DIR (kept untouched)"
  elif is_dir_empty "$INSTALL_DIR"; then
    log_info "Cloning into empty folder $INSTALL_DIR..."
    clone_repo
    CHECKOUT_MODE="cloned"
    log_ok "Cloned into $INSTALL_DIR"
  else
    STEP_CLONE="error"
    fail_with_recovery \
      "Directory '$INSTALL_DIR' already exists and is not a next-vibe checkout. Refusing to overwrite it." \
      "Choose another folder: VIBE_INSTALL_DIR=\"\$HOME/next-vibe-app\" sh $0"
  fi
elif [ -e "$INSTALL_DIR" ]; then
  STEP_CLONE="error"
  fail_with_recovery \
    "Path '$INSTALL_DIR' exists as a file. Refusing to overwrite it." \
    "Choose another folder: VIBE_INSTALL_DIR=\"\$HOME/next-vibe-app\" sh $0"
else
  mkdir -p "$(dirname "$INSTALL_DIR")"
  log_info "Cloning $REPO_URL into $INSTALL_DIR..."
  clone_repo
  CHECKOUT_MODE="cloned"
  log_ok "Cloned into $INSTALL_DIR"
fi
fi

if [ -d "$INSTALL_DIR" ] && is_next_vibe_checkout "$INSTALL_DIR"; then
  # Resolve canonical path so state matches server process.cwd()
  INSTALL_DIR="$(cd "$INSTALL_DIR" && pwd -P)"
  REPO_READY=1
fi
if want_step clone; then
  STEP_CLONE="done"
  save_state
fi

# ---------------------------------------------------------------------------
# Step 4: Install dependencies (bun install -> runs vibe setup postinstall)
# ---------------------------------------------------------------------------

if want_step dependencies; then
log_step "4/6" "Installing dependencies with Bun"
STEP_DEPS="in_progress"
save_state

cd "$INSTALL_DIR"
if ! bun install; then
  STEP_DEPS="error"
  fail_with_recovery \
    "bun install failed in $INSTALL_DIR." \
    "cd \"$INSTALL_DIR\" && bun install"
fi

if [ ! -d "$INSTALL_DIR/node_modules" ]; then
  STEP_DEPS="error"
  fail_with_recovery \
    "node_modules is missing after bun install." \
    "cd \"$INSTALL_DIR\" && bun install"
fi

STEP_DEPS="done"
save_state
log_ok "Dependencies and vibe CLI ready"
fi

# ---------------------------------------------------------------------------
# Step 5: Pick available port & start local app server
# ---------------------------------------------------------------------------

if ! want_step server; then
  exit 0
fi

log_step "5/6" "Starting local next-vibe server"
cd "$INSTALL_DIR"
STEP_SERVER="in_progress"
save_state

START_PAGE=setup
ENTRY_PATH="src/vibe/env/installer/entry-path.ts"
if [ -f "$ENTRY_PATH" ]; then
  START_PAGE="$(bun "$ENTRY_PATH")" || {
    STEP_SERVER="error"
    fail_with_recovery "Could not read the app entry path." "Check the setup configuration in .env and re-run."
  }
fi

# Check whether an already-running server on PREFERRED_PORT belongs to this checkout
check_existing_server_for_dir() {
  check_port="$1"
  # Verify our own checkout PID file owns a live process on check_port
  pid_owner_ok=0
  for pf in "$INSTALL_DIR/.tmp/installer-dev.pid" "$INSTALL_DIR/.tmp/.atlas.pid"; do
    if [ -f "$pf" ]; then
      p_pid="$(head -n 1 "$pf" 2>/dev/null || echo "")"
      p_port="$(grep '^PORT:' "$pf" 2>/dev/null | head -n 1 | cut -d: -f2 || echo "")"
      if [ -n "$p_pid" ] && [ "$p_port" = "$check_port" ] && kill -0 "$p_pid" 2>/dev/null; then
        pid_owner_ok=1
        break
      fi
    fi
  done
  if [ "$pid_owner_ok" != "1" ]; then
    return 1
  fi
  bun -e '
    const url = process.argv[1];
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000), redirect: "manual" });
      process.exit(res.status >= 200 && res.status < 400 ? 0 : 1);
    } catch {
      process.exit(1);
    }
  ' "http://127.0.0.1:${check_port}/${LOCALE}/${START_PAGE}" >/dev/null 2>&1
}

find_free_port() {
  start_port="$1"
  bun -e '
    const net = await import("node:net");
    const start = Number(process.argv[1]) || 3000;
    const candidates = [start];
    for (let p = start + 1; p <= start + 99; p++) {
      candidates.push(p);
    }
    const isFree = (port) =>
      new Promise((resolve) => {
        const srv = net.createServer();
        srv.once("error", () => resolve(false));
        srv.once("listening", () => srv.close(() => resolve(true)));
        srv.listen(port, "127.0.0.1");
      });
    for (const p of candidates) {
      if (await isFree(p)) {
        process.stdout.write(String(p));
        process.exit(0);
      }
    }
    process.exit(1);
  ' "$start_port"
}

# Point a localhost NEXT_PUBLIC_APP_URL at the port actually used, so CLI
# commands in this copy (the account connect) reach this server, not
# whatever else listens on the default port. A custom domain is kept.
sync_app_url_port() {
  bun -e '
      const fs = await import("node:fs");
      const [envPath, url] = process.argv.slice(1);
      if (!fs.existsSync(envPath)) process.exit(0);
      const text = fs.readFileSync(envPath, "utf-8");
      const line = "NEXT_PUBLIC_APP_URL=\"" + url + "\"";
      const match = /^NEXT_PUBLIC_APP_URL=(.*)$/m.exec(text);
      let next;
      if (match) {
        const value = match[1].trim().replace(/^(["\x27`])(.*)\1$/, "$2");
        let host = "";
        try { host = new URL(value).hostname; } catch { host = "localhost"; }
        if (host !== "localhost" && host !== "127.0.0.1") process.exit(0);
        next = text.replace(match[0], () => line);
      } else {
        next = text + (text.endsWith("\n") || text === "" ? "" : "\n") + line + "\n";
      }
      if (next !== text) fs.writeFileSync(envPath, next);
    ' "$INSTALL_DIR/.env" "http://localhost:${ACTUAL_PORT}" || \
    log_warn "Could not update NEXT_PUBLIC_APP_URL in .env"
}

DEV_LOG="$INSTALL_DIR/.tmp/installer-dev.log"
mkdir -p "$INSTALL_DIR/.tmp"

# The port this copy's own server got last time (it may not be the preferred one).
RECORDED_PORT="$(grep '^PORT:' "$INSTALL_DIR/.tmp/installer-dev.pid" 2>/dev/null | head -n 1 | cut -d: -f2 || true)"

if check_existing_server_for_dir "$PREFERRED_PORT"; then
  ACTUAL_PORT="$PREFERRED_PORT"
  REUSED_SERVER=1
  log_ok "Reusing already-running server on http://localhost:$ACTUAL_PORT"
  sync_app_url_port
elif [ -n "$RECORDED_PORT" ] && [ "$RECORDED_PORT" != "$PREFERRED_PORT" ] && \
  check_existing_server_for_dir "$RECORDED_PORT"; then
  ACTUAL_PORT="$RECORDED_PORT"
  REUSED_SERVER=1
  log_ok "Reusing already-running server on http://localhost:$ACTUAL_PORT"
  sync_app_url_port
else
  ACTUAL_PORT="$(find_free_port "$PREFERRED_PORT")" || {
    STEP_SERVER="error"
    fail_with_recovery \
      "Could not find a free localhost port starting from $PREFERRED_PORT." \
      "Free a port or pass --port <number>."
  }
  if [ "$ACTUAL_PORT" != "$PREFERRED_PORT" ]; then
    log_warn "Port $PREFERRED_PORT is busy. Using port $ACTUAL_PORT instead."
  fi

  APP_URL="http://localhost:${ACTUAL_PORT}/${LOCALE}/${START_PAGE}"
  save_state

  sync_app_url_port

  RUNTIME_ENTRY="$INSTALL_DIR/src/vibe/platforms/cli/vibe-runtime.ts"
  if [ ! -f "$RUNTIME_ENTRY" ]; then
    STEP_SERVER="error"
    fail_with_recovery \
      "CLI runtime not found at $RUNTIME_ENTRY." \
      "Verify the checkout in $INSTALL_DIR is complete."
  fi

  log_info "Launching local server on port $ACTUAL_PORT (log: $DEV_LOG)..."
  VIBE_INSTALLER_STATE_FILE="$INSTALL_DIR/.tmp/installer-state.json" \
    nohup bun "$RUNTIME_ENTRY" dev --port="$ACTUAL_PORT" >"$DEV_LOG" 2>&1 </dev/null &
  SERVER_PID="$!"
  printf '%s\nPORT:%s\n' "$SERVER_PID" "$ACTUAL_PORT" > "$INSTALL_DIR/.tmp/installer-dev.pid"

  # Wait up to 120 seconds: first wait for TCP listen (zero SSR load), then verify HTTP 200
  tcp_ready=0
  attempt=0
  while [ "$attempt" -lt 90 ]; do
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      STEP_SERVER="error"
      log_err "Local server exited unexpectedly. Last log lines:"
      tail -n 30 "$DEV_LOG" >&2 || true
      fail_with_recovery \
        "Local server failed to start on port $ACTUAL_PORT." \
        "Check $DEV_LOG or run: cd \"$INSTALL_DIR\" && bun \"$RUNTIME_ENTRY\" dev --port=$ACTUAL_PORT"
    fi
    if bun -e '
      const net = await import("node:net");
      const port = Number(process.argv[1]);
      const sock = net.createConnection({ host: "127.0.0.1", port });
      sock.setTimeout(500);
      sock.once("connect", () => { sock.destroy(); process.exit(0); });
      sock.once("error", () => process.exit(1));
      sock.once("timeout", () => { sock.destroy(); process.exit(1); });
    ' "$ACTUAL_PORT" >/dev/null 2>&1; then
      tcp_ready=1
      break
    fi
    attempt=$((attempt + 1))
    sleep 1
  done

  ready=0
  http_attempt=0
  # The first start of a fresh checkout compiles everything once: give the
  # SSR runtime up to ~5 minutes to answer (503 while it warms up).
  while [ "$tcp_ready" = "1" ] && [ "$http_attempt" -lt 100 ]; do
    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
      break
    fi
    if bun -e '
      const url = process.argv[1];
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "manual" });
        process.exit(res.status >= 200 && res.status < 400 ? 0 : 1);
      } catch {
        process.exit(1);
      }
    ' "http://127.0.0.1:${ACTUAL_PORT}/${LOCALE}/${START_PAGE}" >/dev/null 2>&1; then
      ready=1
      break
    fi
    http_attempt=$((http_attempt + 1))
    sleep 2
  done

  if [ "$ready" != "1" ]; then
    STEP_SERVER="error"
    tail -n 25 "$DEV_LOG" >&2 || true
    fail_with_recovery \
      "Timed out waiting for http://localhost:${ACTUAL_PORT}/${LOCALE}/${START_PAGE}." \
      "Check $DEV_LOG and re-run."
  fi
fi

APP_URL="http://localhost:${ACTUAL_PORT}/${LOCALE}/${START_PAGE}"
STEP_SERVER="done"
LAST_ERROR=""
save_state
log_ok "Server ready at $APP_URL"

# The link with the one-time code for the first administrator. It is shown and
# opened, never saved in the state file.
OPEN_URL="$APP_URL"
if [ -f "$ENTRY_PATH" ]; then
  OPEN_PAGE="$(bun "$ENTRY_PATH" --code)" && OPEN_URL="http://localhost:${ACTUAL_PORT}/${LOCALE}/${OPEN_PAGE}"
fi

# ---------------------------------------------------------------------------
# Step 6: Open the local app in the browser
# ---------------------------------------------------------------------------

log_step "6/6" "Opening next-vibe in your browser"

open_browser() {
  target_url="$1"
  if [ "$NO_BROWSER" = "1" ]; then
    log_info "Browser auto-open disabled (--no-browser)."
    return 0
  fi
  if [ "$OS_NAME" = "macos" ] && command -v open >/dev/null 2>&1; then
    open "$target_url" >/dev/null 2>&1 || true
  elif command -v wslview >/dev/null 2>&1; then
    wslview "$target_url" >/dev/null 2>&1 || true
  elif command -v xdg-open >/dev/null 2>&1 && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
    nohup xdg-open "$target_url" >/dev/null 2>&1 </dev/null &
  else
    log_info "No desktop browser opener detected. Open the URL manually."
  fi
}

if want_step open; then
  open_browser "$OPEN_URL"
fi

printf '\n============================================================\n'
printf 'next-vibe is running.\n'
printf '  Open:      %s\n' "$OPEN_URL"
printf '  Folder:    %s\n' "$INSTALL_DIR"
printf '  State:     %s\n' "$INSTALL_DIR/.tmp/installer-state.json"
printf '============================================================\n\n'

if [ "$DETACH" = "1" ] || [ "$REUSED_SERVER" = "1" ] || [ -z "$SERVER_PID" ]; then
  log_info "Server continues running in the background."
  if [ -n "$SERVER_PID" ]; then
    log_info "PID: $SERVER_PID (stop with: kill $SERVER_PID)"
  fi
  exit 0
fi

log_info "Keep this window open while using next-vibe. Press Ctrl+C to stop."
log_info "Start again later with: cd \"$INSTALL_DIR\" && vibe dev"

cleanup_server() {
  if [ -n "$SERVER_PID" ] && kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  exit 0
}

trap cleanup_server INT TERM
wait "$SERVER_PID"
