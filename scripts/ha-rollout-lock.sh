#!/bin/bash
# One rollout per node. The workstation passes this script over SSH
# (src/vibe/tooling/image-push/rollout-lock.ts); nothing is installed.
#
#   hold <token> <owner> <tag> <started> new|takeover|rejoin
#       Holds the lock while stdin stays open; each line is a heartbeat. A dead
#       client closes stdin, so the kernel releases the lock. Prints `locked`,
#       or `refused <reason> <holder>` and exits 75.
#   run <token> <command>
#       Runs one node step. Refuses once another rollout owns the node. A step
#       that outlives its client keeps the node busy until it ends.
#
# takeover: only for a holder silent for 120 s with no step running here. Its
# later steps fail on the token, so a partitioned client cannot act again.
#
# Only the lock's own files are private. Steps keep the login umask: they write
# release assets and config that other users on the node must read.
set -u
dir="${HA_ROLLOUT_LOCK_DIR:-/run/ha-rollout}"
silent_after=120
(umask 077; mkdir -p "$dir" && : >>"$dir/rollout.lock" && : >>"$dir/steps.lock") || exit 1
dir=$(cd "$dir" && pwd -P) || exit 1
command -v flock >/dev/null || { echo "flock is missing on this node" >&2; exit 1; }

field() { sed -n "s/^$1=//p" "$dir/holder" 2>/dev/null | head -n1; }
silence() { echo $(($(date +%s) - $(stat -c %Y "$dir/heartbeat" 2>/dev/null || echo 0))); }
refuse() {
  printf 'refused\t%s\towner=%s tag=%s started=%s heartbeat=%ss ago\n' \
    "$1" "$(field owner)" "$(field tag)" "$(field started)" "$(silence)"
  exit 75
}
step_running() { ! flock -n "$dir/steps.lock" true; }

verb="${1:?verb}" token="${2:?token}"
case "$verb" in
run)
  exec 8>>"$dir/steps.lock"
  flock -s 8
  if [ "$(field token)" != "$token" ] || flock -s -n "$dir/rollout.lock" true; then
    echo "This rollout no longer holds the node; step refused" >&2
    exit 75
  fi
  exec bash -c "${3:?command}"
  ;;
hold)
  owner="${3:?owner}" tag="${4:?tag}" started="${5:?started}" mode="${6:?mode}"
  exec 9>>"$dir/rollout.lock"
  if ! flock -n 9; then
    [ "$mode" = takeover ] || refuse held
    pid=$(field pid)
    [ "$(silence)" -ge "$silent_after" ] || refuse alive
    ! step_running || refuse step
    [ "$(readlink "/proc/$pid/fd/9")" = "$dir/rollout.lock" ] || refuse held
    kill "$pid"
    flock -w 10 9 || refuse held
  fi
  if [ "$mode" = rejoin ]; then
    # The connection dropped. Continue only if nobody rolled in between.
    [ "$(field token)" = "$token" ] || refuse lost
  else
    ! step_running || refuse step
  fi
  previous=$(field token)
  (
    umask 077
    printf 'token=%s\npid=%s\nowner=%s\ntag=%s\nstarted=%s\n' \
      "$token" "$$" "$owner" "$tag" "$started" > "$dir/holder.next"
    mv "$dir/holder.next" "$dir/holder"
    touch "$dir/heartbeat"
  )
  # A step of the previous rollout may have started before the token changed.
  if [ "$previous" != "$token" ] && step_running; then refuse step; fi
  echo locked
  while IFS= read -r _; do touch "$dir/heartbeat" 9>&-; done
  ;;
*) exit 2 ;;
esac
