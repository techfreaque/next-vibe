#!/usr/bin/env bash
# Run the image solve on a memory-limited BuildKit daemon. The Docker CLI
# alone has no compiler children: dockerd starts them in another PID tree.
set -euo pipefail
builder=$1
limit_gb=$2
shift 2
[[ $limit_gb =~ ^[1-9][0-9]{0,6}$ ]] || { echo 'Invalid build memory limit (GB)' >&2; exit 1; }
# cgroup v2 exposes page-aligned limits. Whole MiB works on 4K and 64K kernels.
limit_bytes=$((limit_gb * 1000000000 / 1048576 * 1048576))
container=buildx_buildkit_${builder}0
cgroup_version=$(docker info --format '{{.CgroupVersion}}') || exit 1
case $cgroup_version in
  2)
    # runc omits MemorySwapMax from the systemd scope when the converted swap
    # allowance is exactly zero (opencontainers/cgroups#74). A daemon-reload
    # can then undo the direct cgroup write. With one byte, systemd retains
    # MemorySwapMax=1 and the kernel rounds the effective allowance down to 0.
    swap_bytes=$((limit_bytes + 1))
    ;;
  1) swap_bytes=$limit_bytes ;;
  *) echo 'Cannot determine Docker cgroup version.' >&2; exit 1 ;;
esac
expected="$limit_bytes 0"

# BuildKit's default GC keeps 97 GB free / 10 GB reserved, which evicts the
# ~4.8 GB `bun install` layer on every build whenever the root disk has <97 GB
# free and invalidates layer reuse for >60% of the image. Reserve 20 GB, keep
# 15 GB free, cap at 30 GB (matching ImagePushCleanup).
gc=--oci-worker-gc-keepstorage=20000,15000,30000
image=moby/buildkit:v0.34.2
# Both only apply when a builder is created. Recreate one that differs, keep
# its cache, and never touch one that is building.
if config=$(docker buildx inspect --bootstrap "$builder" 2>/dev/null) &&
  [[ $config != *"$gc"* || $config != *"image=\"$image\""* ]]; then
  docker exec "$container" flock -n /tmp/vibe-image-build.lock true ||
    { echo 'Image build lock unavailable. Another image build may be running.' >&2; exit 1; }
  docker buildx rm --keep-state "$builder" >/dev/null
fi
if ! docker buildx inspect "$builder" >/dev/null 2>&1; then
  docker buildx create --name "$builder" --driver docker-container \
    --driver-opt "image=$image,memory=$limit_bytes,memory-swap=$swap_bytes,network=host" \
    --buildkitd-flags "--allow-insecure-entitlement=network.host $gc" >/dev/null ||
    docker buildx inspect "$builder" >/dev/null
fi
docker buildx inspect --bootstrap "$builder" >/dev/null
# Serialize solves on this builder, including callers from other checkouts.
# Closing the caller's pipe releases flock even if the CLI is interrupted.
coproc LEASE { docker exec -i "$container" flock -n /tmp/vibe-image-build.lock sh -c 'echo locked; cat >/dev/null'; }
if ! read -r lock_reply <&"${LEASE[0]}" || [[ $lock_reply != locked ]]; then
  echo 'Image build lock unavailable. Another image build may be running.' >&2
  exit 1
fi
# This shell runs INSIDE BuildKit's PID namespace, which also contains its
# nested RUN namespaces. Always return the observed limits, even when they
# drift. A failed read is a separate error from a measured change.
sample() {
  docker exec "$container" sh -ec '
    if [ "$1" = 2 ]; then
      read -r limit < /sys/fs/cgroup/memory.max
      read -r swap < /sys/fs/cgroup/memory.swap.max
      events=/sys/fs/cgroup/memory.events
    else
      read -r limit < /sys/fs/cgroup/memory/memory.limit_in_bytes
      read -r combined < /sys/fs/cgroup/memory/memory.memsw.limit_in_bytes
      events=/sys/fs/cgroup/memory/memory.oom_control
      if [ "$combined" = "$limit" ]; then
        swap=0
      else
        swap=memsw=$combined
      fi
    fi
    rss=0
    for status in /proc/[0-9]*/status; do
      [ -r "$status" ] || continue
      while read -r key value rest; do
        if [ "$key" = VmRSS: ]; then rss=$((rss + value)); break; fi
      done < "$status" 2>/dev/null || :
    done
    oom=$(awk '\''$1 == "oom_kill" {print $2}'\'' "$events")
    echo "${limit:?} ${swap:?} $rss ${oom:?}"
  ' sh "$cgroup_version"
}

host_limits() {
  docker inspect -f '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}' "$container"
}

read_metrics() {
  local measurement memory swap
  measurement=$(sample) || return 1
  read -r memory swap rss oom <<< "$measurement"
  [[ $rss =~ ^[0-9]+$ && $oom =~ ^[0-9]+$ ]] || return 1
  live="$memory $swap"
}

enforce_limits() {
  # Change both HostConfig fields so the runtime rewrites both cgroup files.
  # Keep the same effective swap allowance during the intermediate update.
  docker update --memory "$((limit_bytes + 1048576))" --memory-swap "$((swap_bytes + 1048576))" "$container" >/dev/null || return 1
  docker update --memory "$limit_bytes" --memory-swap "$swap_bytes" "$container" >/dev/null || return 1
  if ! read_metrics; then
    echo "Cannot read BuildKit cgroup limits or metrics after docker update ($container)." >&2
    return 1
  fi
  if [[ $live != "$expected" ]]; then
    echo "BuildKit cgroup limits read '$live' after docker update, expected '$expected' ($container)." >&2
    return 1
  fi
}

monitor_sample() {
  local configured
  if ! read_metrics; then
    echo "Error: cannot read BuildKit cgroup limits or RSS/OOM metrics ($container). Retrying the read." >&2
    read_metrics || return 1
  fi
  if [[ $live != "$expected" ]]; then
    configured=$(host_limits) || configured=unreadable
    echo "Error: BuildKit cgroup limits changed to '$live', expected '$expected' (memory/swap, $container, HostConfig memory/memory-swap '$configured'). Reasserting limits." >&2
    enforce_limits || return 1
  fi
}

if ! read_metrics; then
  echo "Cannot read initial BuildKit cgroup limits or metrics ($container)." >&2
  exit 1
fi
configured=$(host_limits) || configured=unreadable
if [[ $live != "$expected" || $configured != "$limit_bytes $swap_bytes" ]]; then
  enforce_limits || exit 1
fi
peak=$rss
initial_oom=$oom
# Docker invokes buildx as a CLI plugin. Give both processes the same job
# group so cancellation also closes the BuildKit solve session.
set -m
docker buildx build --builder "$builder" --allow network.host "$@" </dev/null &
build_pid=$!
set +m
cancel() {
  kill -TERM -- "-$build_pid" 2>/dev/null || :
  for ((attempt = 0; attempt < 5; attempt++)); do
    kill -0 -- "-$build_pid" 2>/dev/null || break
    sleep 1
  done
  kill -KILL -- "-$build_pid" 2>/dev/null || :
  wait "$build_pid" 2>/dev/null || :
}
trap 'cancel; exit 130' INT TERM HUP
result=0
while kill -0 "$build_pid" 2>/dev/null; do
  sleep 1 &
  tick=$!
  if ! monitor_sample; then
    echo "BuildKit memory monitor could not verify limits and metrics (limit $limit_gb GB). Cancelling build." >&2
    cancel; result=1; break
  fi
  # The caller, Docker CLI and buildx exporter live outside the builder cgroup.
  # Include their RSS in both the reported total and the cancellation threshold.
  if ! client_rss=$(ps -A -o pid=,ppid=,rss= | awk -v root="$$" -v caller="$PPID" '
    { parent[$1] = $2; rss[$1] = $3 }
    END {
      for (pid in rss) {
        p = pid
        while (p && p != root && p in parent && p != parent[p]) p = parent[p]
        if (p == root || pid == caller) total += rss[pid]
      }
      print total + 0
    }
  '); then
    echo "Cannot read the image-push process tree. Cancelling build." >&2
    cancel; result=1; break
  fi
  rss=$((rss + client_rss))
  if ((rss > peak)); then peak=$rss; fi
  if [[ ${VIBE_BUILD_RSS_SAMPLES:-0} == 1 ]]; then
    echo "Image build RSS $(date +%s) $rss KiB" >&2
  fi
  if ((rss * 1024 > limit_bytes || oom > initial_oom)); then
    echo "Build exceeded the $limit_gb GB memory ceiling. Cancelling build." >&2
    cancel; result=42; break
  fi
  wait "$tick"
done
if ((result == 0)); then wait "$build_pid" || result=$?; fi
trap - INT TERM HUP
# A fast kernel OOM can finish the solve between the last poll and wait.
if read_metrics; then
  if ((oom > initial_oom)); then result=42; fi
elif [[ $(docker inspect -f '{{.State.OOMKilled}}' "$container") == true ]]; then
  result=42
fi
echo "Image build peak RSS: $peak KiB (ceiling $limit_gb GB)" >&2
exit "$result"
