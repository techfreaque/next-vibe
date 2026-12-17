#!/usr/bin/env bash
set -euo pipefail

cd "${MAILCOW_DIR:?}"
state_file="${STATE_DIRECTORY:?}/status"
previous=healthy
if [[ -f "$state_file" ]]; then
  read -r previous < "$state_file"
fi

save_status() {
  printf '%s\n' "$1" > "$state_file.new"
  mv -f "$state_file.new" "$state_file"
}

if [[ -n "${QUOTA_EXPIRY_SENDER:-}" ]] && ! \
  python3 /usr/local/lib/ha-monitoring/postfix-over-quota.py \
    --sender "$QUOTA_EXPIRY_SENDER" --apply; then
  if [[ "$previous" == pending ]]; then
    save_status healthy
  fi
  exit 1
fi

if summary=$(python3 /usr/local/lib/ha-monitoring/postfix-queue.py -- \
  docker compose exec -T postfix-mailcow postqueue -j); then
  printf '%s\n' "$summary"
  save_status healthy
  exit 0
else
  result=$?
fi

if [[ "$result" != 2 ]]; then
  # A failed sample breaks the streak, but only recovery ends a notified incident.
  if [[ "$previous" == pending ]]; then
    save_status healthy
  fi
  exit "$result"
fi

printf '%s\n' "$summary"
case "$previous" in
  notified) exit 0 ;;
  pending)
    printf 'From: %s\nTo: %s, %s\nSubject: Postfix deferred queue alert\n\n%s\n' \
      "${ALERT_FROM:?}" "${ALERT_TO_FIRST:?}" "${ALERT_TO_SECOND:?}" "$summary" |
      docker compose exec -T postfix-mailcow sendmail -i -f "$ALERT_FROM" -- \
        "$ALERT_TO_FIRST" "$ALERT_TO_SECOND"
    save_status notified
    printf 'Postfix accepted the deferred queue alert for delivery\n'
    ;;
  *) save_status pending ;;
esac
