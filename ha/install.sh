#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'HELP'
Usage: bash ha/install.sh <install|check|uninstall> [monitoring|edge-smoke|path-evidence|evidence|edge|failover|rollout-recovery]
                          [--dry-run] [--no-dns-follow]
       bash ha/install.sh routing <s1|s2> [--stock | <file.caddy>...]
       bash ha/install.sh dns <s1|s2> [--dry-run]
       bash ha/install.sh dns-watcher <check|install> [script]
       bash ha/install.sh test

The default monitoring set installs browser smoke and network path evidence.
Use the evidence set for the host collector and edge failure reporter.
The edge set holds readiness, load shedding, the edge tools and the CPU weight
of the Docker services. Installing it restarts readiness, so drain the node first.
The failover set holds the controller, its watcher, the mailer and the peer command.
The node role comes from /etc/ha-failover/ha.env. Uninstall preserves state.
Set STAGE_ROOT to exercise managed file operations without systemd or Docker.
HELP
}

die() {
  echo "ha install: $*" >&2
  exit 1
}

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
action="${1:-}"
case "$action" in
  -h|--help) usage; exit 0 ;;
  routing)
    node="${2:?specify s1 or s2}"
    shift 2
    if [ "$#" -eq 0 ] || { [ "$#" -eq 1 ] && [ "$1" = --stock ]; }; then
      edge="$here/edge-lb"
      options="$edge/caddy-http-only/cleartext-options.caddy"
      if [ "$#" -eq 1 ]; then
        options="$edge/routing/cleartext-options.caddy"
      fi
      files=("$options")
      for file in "$edge/routing/"*.caddy; do
        if [ "${file##*/}" != cleartext-options.caddy ]; then
          files+=("$file")
        fi
      done
      set -- "${files[@]}"
    fi
    exec bash "$here/edge-lb/install-routing.sh" "$node" "$@"
    ;;
  dns) shift; exec bash "$here/edge-dns/edge-up.sh" "$@" ;;
  dns-watcher)
    set +x
    shift
    . "${STAGE_ROOT:-}/etc/ha-failover/ha.env"
    case "${HA_NODE:-}" in s1|s2) ;; *) die "HA_NODE must be s1 or s2" ;; esac
    export HA_DOMAIN NODE_PUBLIC_IP="${HA_SELF_PUBLIC:?}" NODE_WG_IP="${HA_SELF_WG:?}" EDGE_SELF_NODE="$HA_NODE"
    if [ "${1:-}" = install ] && [ "$#" -eq 1 ]; then
      set -- install "$here/edge-dns/health/ha-dns-health.sh"
    fi
    exec python3 -I "$here/edge-dns/health/install-watcher.py" "$@"
    ;;
  test)
    [ "$#" -eq 1 ] || die "test takes no arguments"
    python3 -B "$here/edge-smoke/test-edge-smoke.py"
    python3 -B "$here/failover/test-switchover.py"
    bash "$here/edge-lb/test-install-routing.sh"
    sh "$here/edge-dns/health/test-ha-dns-health.sh"
    python3 -B "$here/../scripts/test-ha-rollout-recovery.py"
    python3 -B "$here/edge-lb/test-host-evidence.py"
    python3 -B "$here/edge-lb/test-host-evidence-journal.py"
    exit 0
    ;;
  install|check|uninstall) shift ;;
  *) usage >&2; exit 2 ;;
esac
group=monitoring
case "${1:-}" in
  monitoring|edge-smoke|path-evidence|evidence|edge|failover|rollout-recovery) group="$1"; shift ;;
esac
smoke=0
path_evidence=0
evidence=0
edge_tools=0
failover=0
rollout_recovery=0
case "$group" in
  monitoring) smoke=1; path_evidence=1 ;;
  edge-smoke) smoke=1 ;;
  path-evidence) path_evidence=1 ;;
  evidence) evidence=1 ;;
  edge) edge_tools=1 ;;
  failover) failover=1 ;;
  rollout-recovery) rollout_recovery=1 ;;
esac
dry_run=0
dns_follow=1
for option in "$@"; do
  case "$option" in
    --dry-run) dry_run=1 ;;
    --no-dns-follow) dns_follow=0 ;;
    *) die "unknown option: $option" ;;
  esac
done

run() {
  if [ "$dry_run" = 1 ]; then
    printf '+'
    printf ' %q' "$@"
    printf '\n'
  else
    "$@"
  fi
}

stage="${STAGE_ROOT:-}"
if [ -n "$stage" ]; then
  stage="$(realpath -e -- "$stage")"
  [ "$stage" != / ] || die "STAGE_ROOT must be a separate directory"
elif [ "$action" != check ] && [ "$dry_run" = 0 ] && [ "$(id -u)" -ne 0 ]; then
  die "run on the node as root"
fi
if [ -z "$stage" ] && [ "$action" != check ] && [ "$dry_run" = 0 ]; then
  exec 9>/run/lock/next-vibe-ha-install.lock
  flock -n 9 || die "another HA installer is running"
fi
ha_env="$stage/etc/ha-failover/ha.env"
[ -r "$ha_env" ] || die "missing $ha_env"
# Node-owned file shared with the smoke runner and failover service.
. "$ha_env"
case "${HA_NODE:-}" in
  s1) calendar='*:04/15:40' ;;
  s2) calendar='*:11/15:40' ;;
  *) die "HA_NODE must be s1 or s2 in $ha_env" ;;
esac

files=()
sources=()
modes=()
units=()
stop_units=()
live_units=()
add() {
  sources+=("$1")
  files+=("$stage$2")
  modes+=("$3")
}
unit() {
  add "$1/$2" "/etc/systemd/system/$2" 644
}
lib_dir="${HA_LIB_DIR:-/usr/local/lib/next-vibe-ha}"
smoke_lib="$lib_dir/edge-smoke"
smoke_state="$stage/var/lib/ha-edge-smoke"

# Render and verify against one file map. Never enumerate or remove unmanaged files.
if (( smoke )); then
  smoke_dir="$here/edge-smoke"
  add "$smoke_dir/ha-edge-smoke.sh" /usr/local/sbin/ha-edge-smoke 755
  add "$smoke_dir/edge-smoke-state.py" "$smoke_lib/edge-smoke-state.py" 755
  for source in edge-smoke.mjs package.json package-lock.json; do
    add "$smoke_dir/$source" "$smoke_lib/$source" 644
  done
  unit "$smoke_dir" ha-edge-smoke.service
  unit "$smoke_dir" ha-edge-smoke.timer
  units+=(ha-edge-smoke.timer)
  stop_units+=(ha-edge-smoke.service)
fi
if (( path_evidence )); then
  path_dir="$here/path-evidence"
  add "$path_dir/ha-path-trace.sh" /usr/local/sbin/ha-path-trace 755
  add "$path_dir/ha-icmp-capture.sh" /usr/local/sbin/ha-icmp-capture 755
  for name in ha-path-trace-dns.service ha-icmp-capture.service ha-icmp-prune.service ha-icmp-prune.timer; do
    unit "$path_dir" "$name"
  done
  units+=(ha-icmp-capture.service ha-icmp-prune.timer)
  stop_units+=(ha-icmp-prune.service)
  if [ "$action" = uninstall ] || [ "$dns_follow" = 1 ]; then
    units+=(ha-path-trace-dns.service)
  fi
fi

if (( evidence )); then
  edge="$here/edge-lb"
  for source in "$edge/edge-503-report.py" "$edge"/host-evidence-*.py "$edge/host-evidence.py"; do
    add "$source" "$lib_dir/${source##*/}" 644
  done
  unit "$edge" ha-evidence-failure@.service
  for service in ha-host-evidence ha-edge-503-report; do
    unit "$edge" "$service.service"
    unit "$edge" "$service.timer"
    units+=("$service.timer")
    stop_units+=("$service.service")
  done
fi
if (( edge_tools )); then
  edge="$here/edge-lb"
  for source in drill-db-path.sh install-routing.sh prewarm-s2.py switchover-gate.py; do
    add "$edge/$source" "$lib_dir/$source" 755
  done
  add "$here/failover/witness.py" "$lib_dir/witness.py" 755
  add "$edge/readiness.cjs" "$lib_dir/readiness.cjs" 644
  add "$edge/steal-shed.py" "$lib_dir/steal-shed.py" 644
  unit "$edge" ha-app-readiness@.service
  unit "$edge" ha-steal-shed.service
  # Takes effect with the daemon-reload below, without a restart.
  for daemon in docker containerd; do
    add "$edge/docker-weight.conf" "/etc/systemd/system/$daemon.service.d/50-ha-weight.conf" 644
  done
  units+=("ha-app-readiness@${HA_APP_CONTAINER:?set HA_APP_CONTAINER in $ha_env}.service" ha-steal-shed.service)
fi
if (( failover )); then
  failover_dir="$here/failover"
  add "$failover_dir/ha-mail.py" /usr/local/sbin/ha-mail 755
  add "$failover_dir/ha-peer-cmd.sh" /usr/local/sbin/ha-peer-cmd 755
  add "$failover_dir/ha-failover.sh" /usr/local/sbin/ha-failover 755
  unit "$failover_dir" ha-failover-watch.service
  units+=(ha-failover-watch.service)
  # Watches until the files of the new version are in place, then changes over at once.
  live_units+=(ha-failover-watch.service)
fi
if (( rollout_recovery )); then
  for source in ha-rollout-lock.sh ha-node-drain.sh; do
    add "$here/../scripts/$source" "$lib_dir/$source" 644
  done
  unit "$here/scripts" ha-rollout-recover.service
  unit "$here/scripts" ha-rollout-recover.timer
  units+=(ha-rollout-recover.timer)
  stop_units+=(ha-rollout-recover.service)
fi

content() {
  if [ "${1##*/}" = ha-edge-smoke.timer ]; then
    sed "s|^OnCalendar=.*|OnCalendar=$calendar|" "$1"
  elif [[ "${1##*/}" =~ ^(ha-host-evidence|ha-edge-503-report|ha-rollout-recover|ha-app-readiness@|ha-steal-shed)\.service$ ]]; then
    HA_LIB_DIR="$lib_dir" python3 "$here/render-config.py" "$1"
  else
    cat -- "$1"
  fi
}

check_files() {
  local problem=0 i
  for i in "${!files[@]}"; do
    if ! content "${sources[i]}" | cmp - "${files[i]}"; then
      echo "missing or different: ${files[i]}" >&2
      problem=1
    elif [ "$(stat -c %a -- "${files[i]}")" != "${modes[i]}" ]; then
      echo "wrong file mode: ${files[i]} (expected ${modes[i]})" >&2
      problem=1
    fi
  done
  return "$problem"
}

# The watchdog of r0101c and older fails when a stop meets it inside a round, so its
# stop waits for the start of a pause. Delete this once no rollback goes back that far.
await_watchdog_pause() {
  local pid expected status waited
  grep -qs "trap 'stopping=1' TERM" "$snapshot"/* || return 0
  pid="$(systemctl show -p MainPID --value ha-failover-watch.service)"
  for expected in 1 0; do
    for ((waited=0; waited<1200; waited++)); do
      status=0
      pgrep -P "$pid" -fx 'sleep [0-9]{2,}' >/dev/null || status=$?
      [ "$status" -ne "$expected" ] || break
      sleep 0.1
    done
  done
}

check_units() {
  local name
  for name in "${units[@]}"; do
    run systemctl is-enabled "$name"
    run systemctl is-active "$name"
  done
}

if [ "$action" = check ]; then
  check_files
  if [ -z "$stage" ]; then
    check_units
  fi
  echo "Verified $group on $HA_NODE"
  exit 0
fi
if [ "$action" = uninstall ]; then
  if [ -z "$stage" ]; then
    run systemctl disable --now "${units[@]}"
    run systemctl stop "${stop_units[@]}"
  fi
  for destination in "${files[@]}"; do
    if [ -e "$destination" ] || [ -L "$destination" ]; then
      run unlink -- "$destination"
    fi
  done
  if (( smoke )) && [ -d "$stage$smoke_lib/node_modules" ]; then
    run find "$stage$smoke_lib/node_modules" -delete
  fi
  if [ -z "$stage" ]; then
    run systemctl daemon-reload
  fi
  exit 0
fi

for source in "${sources[@]}"; do
  [ -r "$source" ] || die "missing source: $source"
  # A script that does not parse would only fail once its service is stopped.
  case "$source" in
    *.sh) bash -n "$source" || die "syntax error in $source" ;;
    *.py) python3 -I -c 'import sys; compile(open(sys.argv[1], "rb").read(), sys.argv[1], "exec")' "$source" \
      || die "syntax error in $source" ;;
  esac
done
if (( smoke || evidence )); then
  [ -x "$stage/usr/local/sbin/ha-mail" ] || die "install the failover set first"
fi
if (( smoke )); then
  export HA_MAIL_ALLOWED_TO
  python3 "$smoke_dir/edge-smoke-state.py" validate-recipients \
    --secrets-file "$stage/etc/ha-failover/secrets.env"
  if [ -z "$stage" ]; then
    smoke_image="$(sed -nE 's#^DEFAULT_IMAGE="([^"]+)"$#\1#p' "$smoke_dir/ha-edge-smoke.sh")"
    [ -n "$smoke_image" ] || die "could not read pinned smoke image"
    docker image inspect "$smoke_image" >/dev/null 2>&1 || run docker pull "$smoke_image"
  fi
fi
if (( path_evidence )) && [ -z "$stage" ]; then
  if [ "$dns_follow" = 1 ]; then
    if [ "$dry_run" = 1 ]; then
      run docker inspect --type container "${HA_DNS_HEALTH_CONTAINER:-ha-edge-dns-health}"
    else
      docker inspect --type container "${HA_DNS_HEALTH_CONTAINER:-ha-edge-dns-health}" >/dev/null
    fi
  fi
  missing=()
  command -v mtr >/dev/null || missing+=(mtr-tiny)
  command -v traceroute >/dev/null || missing+=(traceroute)
  command -v tcpdump >/dev/null || missing+=(tcpdump)
  if [ "${#missing[@]}" -ne 0 ]; then
    run env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "${missing[@]}"
  fi
fi

if [ "$dry_run" = 0 ]; then
  for destination in "${files[@]}"; do
    if [ -e "$destination" ] && [ ! -f "$destination" ]; then
      die "expected a file at $destination"
    fi
  done
  snapshot_parent="${TMPDIR:-/tmp}"
  if (( smoke )) && [ -z "$stage" ]; then
    install -d "$smoke_lib"
    snapshot_parent="$smoke_lib"
  fi
  snapshot="$(mktemp -d "$snapshot_parent/.ha-install.XXXXXX")"
  dependencies_replaced=0
  dependencies_current=0
  if (( smoke )) && [ -d "$smoke_lib/node_modules" ] &&
    cmp -s "$smoke_dir/package.json" "$stage$smoke_lib/package.json" &&
    cmp -s "$smoke_dir/package-lock.json" "$stage$smoke_lib/package-lock.json"; then
    dependencies_current=1
  fi
  written=()
  activated=0
  newly_enabled=()
  newly_started=()
  paused=()
  restore() {
    local status="$?" failed=0 index i name
    trap - EXIT
    if [ "$status" -ne 0 ]; then
      for name in "${newly_enabled[@]}"; do
        systemctl disable "$name" || failed=1
      done
      for name in "${newly_started[@]}"; do
        systemctl stop "$name" || failed=1
      done
      for ((index=${#written[@]}-1; index>=0; index--)); do
        i="${written[index]}"
        if [ -e "$snapshot/$i" ] || [ -L "$snapshot/$i" ]; then
          cp -a -- "$snapshot/$i" "${files[i]}" || failed=1
        elif [ -e "${files[i]}" ] || [ -L "${files[i]}" ]; then
          unlink -- "${files[i]}" || failed=1
        fi
      done
      if [ "$dependencies_replaced" = 1 ]; then
        if [ -d "$smoke_lib/node_modules" ]; then
          find "$smoke_lib/node_modules" -delete || failed=1
        fi
        if [ -e "$snapshot/previous-dependencies" ]; then
          mv -T -- "$snapshot/previous-dependencies" "$smoke_lib/node_modules" || failed=1
        fi
      fi
      if [ "$activated" = 1 ]; then
        systemctl daemon-reload || failed=1
      fi
      for name in "${paused[@]}"; do
        # Not "start": a unit that already came up runs the new files.
        systemctl restart "$name" || failed=1
      done
      if [ "$failed" = 1 ]; then
        echo "HA install rollback failed. Previous files are at $snapshot" >&2
        exit "$status"
      fi
      echo "HA install failed. Previous managed files restored." >&2
    fi
    find "$snapshot" -delete
    exit "$status"
  }
  trap restore EXIT
  for i in "${!files[@]}"; do
    if [ -e "${files[i]}" ] || [ -L "${files[i]}" ]; then
      cp -a -- "${files[i]}" "$snapshot/$i"
    fi
  done
  if [ -z "$stage" ]; then
    # A timed run that starts between two writes loads files of two versions,
    # and a running service keeps the version it was started with.
    for name in "${units[@]}"; do
      if systemctl is-active --quiet "$name"; then
        paused+=("$name")
        [[ " ${live_units[*]} " == *" $name "* ]] || systemctl stop "$name"
      fi
    done
    for name in "${stop_units[@]}"; do
      for ((waited=0; ; waited++)); do
        case "$(systemctl show -p ActiveState --value "$name")" in
          inactive|failed) break ;;
        esac
        [ "$waited" -lt 240 ] || die "$name is still running"
        sleep 1
      done
    done
  fi
fi

for i in "${!files[@]}"; do
  if [ "$dry_run" = 1 ]; then
    printf 'install %s -> %s (%s)\n' "${sources[i]}" "${files[i]}" "${modes[i]}"
    if [ "${files[i]##*/}" = ha-edge-smoke.timer ]; then
      printf 'OnCalendar=%s\n' "$calendar"
    fi
  else
    content "${sources[i]}" > "$snapshot/$i.new"
    written+=("$i")
    # One step, so that a running service never meets half a file.
    install -D -m "${modes[i]}" "$snapshot/$i.new" "${files[i]}.ha-new"
    mv -fT -- "${files[i]}.ha-new" "${files[i]}"
  fi
done
if (( smoke )); then
  run install -d -m 0755 "$smoke_state" "$smoke_state/out/screenshots"
  if [ -z "$stage" ]; then
    run chown -R 1001:1001 "$smoke_state/out"
  fi
  if [ -z "$stage" ] && [ "${dependencies_current:-0}" = 0 ]; then
    work_dir="${snapshot:-$smoke_lib}"
    run cp -- "$smoke_dir/package.json" "$smoke_dir/package-lock.json" "$work_dir/"
    run docker run --rm --memory=1g --memory-swap=1g \
      -e PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 -v "$work_dir:/work:rw" -w /work \
      "$smoke_image" npm ci --ignore-scripts --no-audit --no-fund --omit=dev
    if [ "$dry_run" = 0 ]; then
      if [ -d "$smoke_lib/node_modules" ]; then
        mv -T -- "$smoke_lib/node_modules" "$snapshot/previous-dependencies"
      fi
      dependencies_replaced=1
      mv -T -- "$snapshot/node_modules" "$smoke_lib/node_modules"
    fi
  fi
fi
if (( path_evidence )); then
  run install -d -m 0750 "$stage/var/log/ha-path-trace"
fi
if [ "$dry_run" = 0 ]; then
  check_files
fi
if [ -z "$stage" ]; then
  if [ "$dry_run" = 0 ]; then
    for name in "${units[@]}"; do
      systemctl is-enabled --quiet "$name" || newly_enabled+=("$name")
      [[ " ${paused[*]} " == *" $name "* ]] || systemctl is-active --quiet "$name" || newly_started+=("$name")
    done
    activated=1
  fi
  run systemctl daemon-reload
  run systemctl enable --now "${units[@]}"
  for name in "${live_units[@]}"; do
    if [[ " ${paused[*]:-} " == *" $name "* ]]; then
      await_watchdog_pause
      systemctl restart "$name"
    fi
  done
  if (( failover )) && [ "$dry_run" = 0 ]; then
    # A service that fails at its start counts as active for a moment.
    sleep 3
  fi
  check_units
fi
