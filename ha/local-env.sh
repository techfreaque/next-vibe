# Source from Bash to load the operator's shared HA settings. Standalone
# commands can point HA_LOCAL_ENV at a file outside the checkout.
ha_local_env="${HA_LOCAL_ENV:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/ha.local.env}"
if [ -f "$ha_local_env" ]; then
  case $- in *a*) ha_restore_allexport=0 ;; *) ha_restore_allexport=1 ;; esac
  set -a
  # shellcheck source=/dev/null
  . "$ha_local_env"
  if [ "$ha_restore_allexport" = 1 ]; then set +a; fi
  unset ha_restore_allexport
fi
unset ha_local_env
