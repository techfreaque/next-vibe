#!/usr/bin/env bash
# Self-contained test for ha/edge-lb/install-routing.sh with a fake docker.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${SCRIPT_DIR}/install-routing.sh"
T="$(mktemp -d "${TMPDIR:-/tmp}/test-install-routing.XXXXXX")"
trap 'find "$T" -delete 2>/dev/null || true' EXIT

mkdir -p "$T/data/ha-routing" "$T/lib" "$T/new"
cat > "$T/docker" <<EOF
#!/usr/bin/env bash
# docker exec [-i] <container> <cmd...>; /data maps to $T/data.
set -euo pipefail
shift
[ "\$1" = "-i" ] && shift
shift
echo "\$*" >> "$T/calls"
case "\$1" in
  test) [ -f "$T\${3}" ] ;;
  cat) cat "$T\${2}" ;;
  rm) rm -f "$T\${3}" ;;
  sh)
    if [ "\$3" = 'cat > "\$1"' ] && [ -f "$T/fail-write" ] && [ "\$5" = /data/ha-routing/b.caddy ]; then
      : > "$T\$5"
      mv "$T/fail-write" "$T/fail-write.used"
      exit 125
    fi
    if [ "\$3" != 'cat > "\$1"' ] && [ -f "$T/fail-snapshot" ]; then exit 125; fi
    bash -c "\$3" sh "$T\$5"
    ;;
  caddy)
    if flock -n "$T/lock" true; then echo unlocked >> "$T/lockstate"; else echo locked >> "$T/lockstate"; fi
    if [ "\$2" = validate ] && grep -q BROKEN "$T"/data/ha-routing/*.caddy; then exit 1; fi
    ;;
esac
EOF
chmod +x "$T/docker"
echo 'print("Running configuration matches disk")' > "$T/lib/host-evidence.py"
run() {
  HA_DOCKER_BIN="$T/docker" HA_LIB_DIR="$T/lib" HA_ROUTING_INSTALL_LOCK="$T/lock" TMPDIR="$T" \
    bash "$TARGET" "$@"
}

# 1. Install writes the files, validates and reloads under the lock, then checks drift.
echo old > "$T/data/ha-routing/a.caddy"
echo new-a > "$T/new/a.caddy"
echo new-b > "$T/new/b.caddy"
out="$(run s2 "$T/new/a.caddy" "$T/new/b.caddy")"
[ "$(cat "$T/data/ha-routing/a.caddy")" = new-a ] || { echo "FAIL: a not installed" >&2; exit 1; }
[ "$(cat "$T/data/ha-routing/b.caddy")" = new-b ] || { echo "FAIL: b not installed" >&2; exit 1; }
grep -q "caddy validate --config /config/caddy/Caddyfile.autosave --adapter caddyfile" "$T/calls"
grep -q "caddy reload --config /config/caddy/Caddyfile.autosave --adapter caddyfile" "$T/calls"
[ "$(sort -u "$T/lockstate")" = locked ] || { echo "FAIL: validate/reload ran without the lock" >&2; exit 1; }
grep -q "Running configuration matches disk" <<< "$out"
flock -n "$T/lock" true || { echo "FAIL: lock still held after install" >&2; exit 1; }

# 2. A failed validation restores the previous files and never reloads.
: > "$T/calls"
echo BROKEN > "$T/new/a.caddy"
echo new-c > "$T/new/c.caddy"
if run s1 "$T/new/a.caddy" "$T/new/c.caddy" 2> "$T/err"; then
  echo "FAIL: broken install succeeded" >&2
  exit 1
fi
[ "$(cat "$T/data/ha-routing/a.caddy")" = new-a ] || { echo "FAIL: a not restored" >&2; exit 1; }
[ ! -e "$T/data/ha-routing/c.caddy" ] || { echo "FAIL: new c not removed" >&2; exit 1; }
grep -q "caddy validate --config /etc/caddy/Caddyfile" "$T/calls"
if grep -q "caddy reload" "$T/calls"; then
  echo "FAIL: reload after failed validation" >&2
  exit 1
fi
grep -q "previous files restored" "$T/err"

# 3. A daemon error while taking a snapshot is distinct from an absent file.
echo before-snapshot > "$T/new/a.caddy"
touch "$T/fail-snapshot"
if run s1 "$T/new/a.caddy" 2> "$T/err"; then
  echo "FAIL: missing snapshot accepted" >&2
  exit 1
fi
mv "$T/fail-snapshot" "$T/fail-snapshot.used"
grep -q "cannot snapshot a.caddy" "$T/err"
[ "$(cat "$T/data/ha-routing/a.caddy")" = new-a ]

# 4. A partial write failure restores the entire written set before exit.
echo newer-a > "$T/new/a.caddy"
echo newer-b > "$T/new/b.caddy"
touch "$T/fail-write"
if run s2 "$T/new/a.caddy" "$T/new/b.caddy" 2> "$T/err"; then
  echo "FAIL: incomplete routing set accepted" >&2
  exit 1
fi
grep -q "could not write b.caddy" "$T/err"
[ "$(cat "$T/data/ha-routing/a.caddy")" = new-a ]
[ "$(cat "$T/data/ha-routing/b.caddy")" = new-b ]

# 5. A reload that cannot pass drift verification restores and reloads the previous set.
: > "$T/calls"
echo 'raise SystemExit(1)' > "$T/lib/host-evidence.py"
if run s2 "$T/new/a.caddy" "$T/new/b.caddy" 2> "$T/err"; then
  echo "FAIL: failed routing readback accepted" >&2
  exit 1
fi
grep -q "configuration readback failed; previous files restored" "$T/err"
[ "$(grep -c 'caddy reload' "$T/calls")" = 2 ]
[ "$(cat "$T/data/ha-routing/a.caddy")" = new-a ]
[ "$(cat "$T/data/ha-routing/b.caddy")" = new-b ]

# 6. Only .caddy snippets are accepted.
echo x > "$T/new/other.txt"
if run s1 "$T/new/other.txt" 2> /dev/null; then
  echo "FAIL: non-snippet accepted" >&2
  exit 1
fi

echo "PASS: install-routing"
