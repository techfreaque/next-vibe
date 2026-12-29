#!/bin/bash
# One rollout per node. The workstation passes this script over SSH
# (src/vibe/tooling/image-push/rollout-lock.ts). The recovery service uses the
# same locks to reconcile persistent drain markers after the holder is gone.
#
#   hold <token> <owner> <tag> <started> new|takeover|rejoin
#       Holds the lock while stdin stays open; each line is a heartbeat. A dead
#       client closes stdin, so the kernel releases the lock. Prints `locked`,
#       or `refused <reason> <holder>` and exits 75.
#   run <token> <command>
#       Runs one node step. Refuses once another rollout owns the node. A step
#       that outlives its client keeps the node busy until it ends.
#   stop <token>
#       Ends the running step if it only waits: ha-node-drain.sh sees that its
#       HA_ROLLOUT_STEP file is gone, puts the node back and fails. A step that
#       changes the node finishes. Later steps run, so the rollout can recover.
#   recover <program> [args...]
#       Stops abandoned waits and runs recovery only when no holder or step
#       can change the node concurrently.
#
# takeover: only for a holder silent for 120 s. It stops the step the holder
# left behind and refuses while that one still runs. The holder's later steps
# fail on the token, so a partitioned client cannot act again.
#
# Only the lock's own files are private. Steps keep the login umask: they write
# release assets and config that other users on the node must read.
set -u
dir="${HA_ROLLOUT_LOCK_DIR:-/run/ha-rollout}"
silent_after=120
stop_wait="${HA_ROLLOUT_STOP_WAIT:-60}"
(umask 077; mkdir -p "$dir" && : >>"$dir/rollout.lock" && : >>"$dir/steps.lock") || exit 1
dir=$(cd "$dir" && pwd -P) || exit 1
command -v flock >/dev/null || { echo "flock is missing on this node" >&2; exit 1; }

field() { sed -n "s/^$1=//p" "$dir/holder" 2>/dev/null | head -n1; }
silence() { echo $(($(date +%s) - $(stat -c %Y "$dir/heartbeat" 2>/dev/null || echo 0))); }
refuse() {
  printf 'refused\t%s\towner=%s tag=%s started=%s heartbeat=%ss ago%s\n' \
    "$1" "$(field owner)" "$(field tag)" "$(field started)" "$(silence)" \
    "$(step_running && cat "$dir"/step.* 2>/dev/null | sed 's/^/ step=/' | tr -d '\n')"
  exit 75
}
step_running() { ! flock -n "$dir/steps.lock" true; }
# True once no step runs any more.
stop_steps() {
  local deadline=$(($(date +%s) + stop_wait))
  rm -f "$dir"/step.*
  while step_running; do
    [ "$(date +%s)" -lt "$deadline" ] || return 1
    sleep 1
  done
}

verb="${1:?verb}"
if [ "$verb" = recover ]; then
  shift
  exec 9>>"$dir/rollout.lock"
  flock -n 9 || exit 0
  exec 8>>"$dir/steps.lock"
  if ! flock -n 8; then
    rm -f "$dir/holder" "$dir"/step.*
    exit 0
  fi
  export HA_ROLLOUT_RECOVERY_DIR="$dir"
  exec "$@"
fi

token="${2:?token}"
case "$verb" in
run)
  exec 8>>"$dir/steps.lock"
  flock -s 8
  pid=$(field pid)
  if [ "$(field token)" != "$token" ] ||
     [ "$(readlink "/proc/$pid/fd/9")" != "$dir/rollout.lock" ] ||
     flock -s -n "$dir/rollout.lock" true; then
    echo "This rollout no longer holds the node; step refused" >&2
    exit 75
  fi
  # What a later rollout names when this step outlives its client.
  name=$(grep -oE '[a-z-]+\.sh( [a-z][a-z0-9-]*)*' <<<"${3:?command}" | tail -n1)
  export HA_ROLLOUT_STEP="$dir/step.$$" HA_ROLLOUT_TOKEN="$token"
  (umask 077; printf '%s since %s\n' "${name:-command}" "$(date -u +%FT%TZ)" > "$HA_ROLLOUT_STEP")
  exec bash -c "$3"
  ;;
stop)
  [ "$(field token)" = "$token" ] || exit 75
  rm -f "$dir"/step.*
  ;;
hold)
  owner="${3:?owner}" tag="${4:?tag}" started="${5:?started}" mode="${6:?mode}"
  exec 9>>"$dir/rollout.lock"
  if ! flock -n 9; then
    [ "$mode" = takeover ] || refuse held
    pid=$(field pid)
    [ "$(silence)" -ge "$silent_after" ] || refuse alive
    stop_steps || refuse step
    [ "$(readlink "/proc/$pid/fd/9")" = "$dir/rollout.lock" ] || refuse held
    kill "$pid"
    flock -w 10 9 || refuse held
  fi
  if [ "$mode" = rejoin ]; then
    # The connection dropped. Continue only if nobody rolled in between.
    [ "$(field token)" = "$token" ] || refuse lost
  elif [ "$mode" = takeover ] && [ -n "$(field token)" ]; then
    stop_steps || refuse step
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
  # Names of steps that ended. The lock keeps a starting step's own name.
  flock -n "$dir/steps.lock" find "$dir" -maxdepth 1 -name 'step.*' -delete
  echo locked
  # A broken TCP session can outlive its client on the node.
  while IFS= read -r -t "$silent_after" _; do touch "$dir/heartbeat" 9>&-; done
  ;;
*) exit 2 ;;
esac
