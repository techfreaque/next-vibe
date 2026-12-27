#!/usr/bin/env bash
# Two modes, chosen by /etc/postfix-queue-monitor.conf:
# - mailcow host: MAILCOW_DIR set; reads the postfix-mailcow queue and sends
#   the alert through that Postfix.
# - host relay (S2's Microsoft relay): MAILCOW_DIR unset; reads the local
#   `postqueue -j` and sends the alert through ALERT_MAILER (the HA mailer,
#   SMTPS to mailcow, so a wedged relay cannot swallow its own alert).
# QUEUE_CHECK_ARGS adds postfix-queue.py limits (e.g. --max-total 30).
set -euo pipefail
lib="${HA_MONITORING_LIB:-/usr/local/lib/ha-monitoring}"

if [[ -n "${MAILCOW_DIR:-}" ]]; then
  cd "$MAILCOW_DIR"
  queue=(docker compose exec -T postfix-mailcow postqueue -j)
else
  queue=(postqueue -j)
fi
read -r -a check_args <<< "${QUEUE_CHECK_ARGS:-}"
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
  python3 "$lib"/postfix-over-quota.py \
    --sender "$QUOTA_EXPIRY_SENDER" --apply; then
  if [[ "$previous" == pending ]]; then
    save_status healthy
  fi
  exit 1
fi

if summary=$(python3 "$lib"/postfix-queue.py \
  "${check_args[@]}" -- "${queue[@]}"); then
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
    if [[ -n "${MAILCOW_DIR:-}" ]]; then
      message="$(printf '%s\n' "$summary" | "${ALERT_MAILER:-/usr/local/sbin/ha-mail}" --render postfix -)"
      {
        printf 'From: %s\nTo: %s, %s\n' \
          "${ALERT_FROM:?}" "${ALERT_TO_FIRST:?}" "${ALERT_TO_SECOND:?}"
        printf '%s\n' "$message"
      } | \
        docker compose exec -T postfix-mailcow sendmail -i -f "$ALERT_FROM" -- \
          "$ALERT_TO_FIRST" "$ALERT_TO_SECOND"
      printf 'Postfix accepted the deferred queue alert for delivery\n'
    else
      printf '%s\n%s\n' "${ALERT_LABEL:-$(hostname)}" "$summary" |
        "${ALERT_MAILER:?}" --event postfix -
      printf 'The HA mailer sent the relay queue alert\n'
    fi
    save_status notified
    ;;
  *) save_status pending ;;
esac
