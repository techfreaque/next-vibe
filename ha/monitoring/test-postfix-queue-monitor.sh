#!/usr/bin/env bash
# Self-contained test for the host-relay mode of postfix-queue-monitor.sh:
# stub postqueue and HA mailer, real postfix-queue.py.
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
T="$(mktemp -d "${TMPDIR:-/tmp}/test-postfix-queue-monitor.XXXXXX")"
trap 'find "$T" -delete 2>/dev/null || true' EXIT
mkdir -p "$T/bin" "$T/state"

cat > "$T/bin/postqueue" <<EOF
#!/usr/bin/env bash
cat "$T/queue.jsonl"
EOF
cat > "$T/bin/ha-mail" <<EOF
#!/usr/bin/env bash
{ echo "SUBJECT \$1"; cat; } >> "$T/mail"
EOF
chmod +x "$T/bin/postqueue" "$T/bin/ha-mail"

sample() {
  env -u MAILCOW_DIR PATH="$T/bin:$PATH" STATE_DIRECTORY="$T/state" \
    HA_MONITORING_LIB="$DIR" ALERT_MAILER="$T/bin/ha-mail" ALERT_LABEL=relay-test \
    QUEUE_CHECK_ARGS="--max-total 30 --max-deferred-age-minutes 60" \
    bash "$DIR/postfix-queue-monitor.sh"
}
now=$(date +%s)

# 1. Greylisting-length deferral: healthy, no mail.
echo "{\"queue_name\":\"deferred\",\"queue_id\":\"G\",\"arrival_time\":$((now - 300))}" > "$T/queue.jsonl"
sample > /dev/null
[ "$(cat "$T/state/status")" = healthy ] || { echo "FAIL: greylisting not healthy" >&2; exit 1; }
[ ! -e "$T/mail" ] || { echo "FAIL: mail on healthy sample" >&2; exit 1; }

# 2. A stuck deferral: first sample pending, second sends one alert, third stays quiet.
echo "{\"queue_name\":\"deferred\",\"queue_id\":\"S\",\"arrival_time\":$((now - 4000))}" > "$T/queue.jsonl"
sample > /dev/null || true
[ "$(cat "$T/state/status")" = pending ] || { echo "FAIL: first critical not pending" >&2; exit 1; }
[ ! -e "$T/mail" ] || { echo "FAIL: mail after one sample" >&2; exit 1; }
sample > /dev/null
[ "$(cat "$T/state/status")" = notified ] || { echo "FAIL: second critical not notified" >&2; exit 1; }
grep -q "SUBJECT Postfix relay queue alert (relay-test)" "$T/mail"
grep -q "oldest deferred 66 min" "$T/mail"
sample > /dev/null
[ "$(grep -c SUBJECT "$T/mail")" = 1 ] || { echo "FAIL: repeated alert" >&2; exit 1; }

# 3. Recovery clears the incident.
: > "$T/queue.jsonl"
sample > /dev/null
[ "$(cat "$T/state/status")" = healthy ] || { echo "FAIL: no recovery" >&2; exit 1; }

echo "PASS: postfix-queue-monitor relay mode"
