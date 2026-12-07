#!/usr/bin/env bash
# Resolve a workstation's deployment settings. stdout is a Bash export command.
# Never put this output in the image, the script snapshot or the deploy log.
set -eu
node=$1
root=$2
project_dir=$3
case "$node" in s1) peer=s2 ;; s2) peer=s1 ;; *) exit 2 ;; esac

fail() { printf '%s: %s\n' "$file" "$*" >&2; exit 1; }
load() {
  file=$1
  [[ -r $file ]] || fail 'missing or unreadable local deployment config'
  # shellcheck source=/dev/null
  . "$file" >&2
}
require() {
  local key
  for key in "$@"; do [[ -n ${!key:-} ]] || fail "missing $key"; done
}
match() {
  [[ ${!1:-} == "${!2:-}" ]] || fail "$1 disagrees with $2"
}

load "$root/ha/ha.local.env"
this=HA_${node^^}
other=HA_${peer^^}
require HA_DOMAIN HA_S1_WG HA_S2_WG EDGE_ZONE_DIR "${this}_APP" "${this}_PG" \
  "${this}_CADDY" "${this}_APP_DIR" "${this}_PUBLIC" "${other}_PUBLIC"
if [[ $node == s2 ]]; then require HA_S2_PROJECT; fi
shared_domain=$HA_DOMAIN
shared_s1_wg=$HA_S1_WG
shared_s2_wg=$HA_S2_WG
load "$root/ha/failover/ha.env.$node.local"
keys=(HA_NODE HA_PEER HA_SELF_PUBLIC HA_PEER_PUBLIC HA_APP_DIR HA_APP_CONTAINER
  HA_LOCAL_PG HA_APP_LOCAL_URL HA_CADDY_CONTAINER HA_CADDY_DRAIN_DIR HA_PROBE_COOKIE_FILE
  HA_DOMAIN HA_S1_WG HA_S2_WG)
require "${keys[@]}"
[[ $HA_NODE == "$node" && $HA_PEER == "$peer" ]] || fail 'incorrect node or peer'
match HA_DOMAIN shared_domain
match HA_S1_WG shared_s1_wg
match HA_S2_WG shared_s2_wg
match HA_APP_CONTAINER "${this}_APP"
match HA_LOCAL_PG "${this}_PG"
match HA_CADDY_CONTAINER "${this}_CADDY"
match HA_SELF_PUBLIC "${this}_PUBLIC"
match HA_PEER_PUBLIC "${other}_PUBLIC"
match HA_APP_DIR "${this}_APP_DIR"
[[ -z $project_dir || $project_dir == "$HA_APP_DIR" ]] || fail 'deploy script directory disagrees with HA_APP_DIR'
APP_CONTAINER_NAME=$HA_APP_CONTAINER
HA_ZONE_DIR=${HA_ZONE_DIR:-$EDGE_ZONE_DIR}
keys+=(APP_CONTAINER_NAME HA_ZONE_DIR)
if [[ $node == s2 ]]; then
  require HA_COMPOSE_PROJECT
  match HA_COMPOSE_PROJECT HA_S2_PROJECT
  keys+=(HA_COMPOSE_PROJECT)
else
  PG_CONTAINER_NAME=$HA_LOCAL_PG
  keys+=(PG_CONTAINER_NAME)
fi
for key in HA_PROBE_HOST HA_ZONE_FILE HA_HEALTH_URL HA_COMPOSE_FILES; do
  if [[ -n ${!key:-} ]]; then keys+=("$key"); fi
done
printf 'export'
for key in "${keys[@]}"; do printf ' %s=%q' "$key" "${!key}"; done
printf '\n'
