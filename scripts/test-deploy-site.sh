#!/bin/bash
# Runs deploy-site.sh with a stand-in image in the local Docker: first release,
# red migration, an image that never answers, and a move to another database.
# Usage: bash scripts/test-deploy-site.sh   (about a minute, needs Docker)
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
site="sitetest$$"; image=vibe-site-test; work="$(mktemp -d)"; made_network=""
cleanup() {
  docker rm -f "$site-app" >/dev/null 2>&1 || true
  docker volume rm "${site}_files" >/dev/null 2>&1 || true
  docker network rm "$site-db" >/dev/null 2>&1 || true
  [ -z "$made_network" ] || docker network rm caddy_internal >/dev/null 2>&1 || true
  docker images -q "$image" | sort -u | xargs -r docker rmi -f >/dev/null 2>&1 || true
  find "$work" -delete
}
trap cleanup EXIT
docker network inspect caddy_internal >/dev/null 2>&1 || { docker network create caddy_internal >/dev/null; made_network=1; }
docker network create "$site-db" >/dev/null
build() { # build <tag> <site label> <migrate exit> <answers>
  docker build -q -t "$image:$1" --label "io.next-vibe.image-push.site=$2" - >/dev/null <<EOF
FROM alpine:3.20
RUN mkdir -p /www && echo "$1" > /www/robots.txt && printf '#!/bin/sh\ncase "\$2" in migrate) echo "migrate \$DATABASE_URL"; exit $3;; seed) echo "seed \$3";; start) [ $4 = yes ] || sleep 600; exec nc -lk -p 3000 -e /bin/serve;; esac\n' > /usr/local/bin/bun && printf '#!/bin/sh\nread -r x; printf "HTTP/1.1 200 OK\\\\r\\\\nContent-Length: %%s\\\\r\\\\n\\\\r\\\\n" "\$(wc -c < /www/robots.txt)"; cat /www/robots.txt\n' > /bin/serve && chmod +x /usr/local/bin/bun /bin/serve
EOF
}
build one "$site" 0 yes & build red "$site" 1 yes & build dead "$site" 0 no & build foreign other 0 yes & wait
cp "$here/scripts/deploy-site.sh" "$work/"
cp "$here/ha/edge-lb/docker-compose.s2-site.yml" "$work/docker-compose.site.yml"
port=$((20000 + RANDOM % 20000))
cat > "$work/.env.site" <<EOF
SITE_NAME=Test
SITE_DOMAIN=site.test
SITE_BIND=127.0.0.1:$port
SITE_DB_USER=site_app
SITE_DB_PASSWORD=pw
SITE_DB_NAME=site
SITE_MEMORY=64m
EOF
run() { env DOCKER_IMAGE_NAME="$image" SITE="$site" SITE_HEALTH_TRIES=4 "$@" bash "$work/deploy-site.sh" > "$work/out" 2>&1; }
serves() { [ "$(curl -s --noproxy '*' "http://127.0.0.1:$port/robots.txt")" = "$1" ]; }
fail() { echo "FAIL: $1"; cat "$work/out"; exit 1; }
url() { docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$site-app" | sed -n 's/^DATABASE_URL=//p'; }

run SITE_NEW_IMAGE="$image:one" && fail "ran without a database address"
run SITE_DB=primary.test:5432 SITE_NEW_IMAGE="$image:one" || fail "first release"
serves one || fail "first release does not answer"
grep -q "migrate postgres://site_app:pw@primary.test:5432/site" "$work/out" || fail "migration used another database"
grep -q "seed --environment=prod" "$work/out" || fail "seeds did not run"
echo "ok: first release"
started="$(docker inspect -f '{{.State.StartedAt}}' "$site-app")"
run SITE_NEW_IMAGE="$image:red" && fail "red migration passed"
run SITE_NEW_IMAGE="$image:foreign" && fail "image of another site passed"
[ "$started" = "$(docker inspect -f '{{.State.StartedAt}}' "$site-app")" ] || fail "running app was touched"
echo "ok: red migration and a foreign image leave the running app alone"
run SITE_NEW_IMAGE="$image:dead" && fail "dead image passed"
serves one || fail "previous release did not come back"
echo "ok: an image that does not answer goes back"
run SITE_DB="promoted.test:5432@$site-db" || fail "move to the promoted database"
[ "$(url)" = "postgres://site_app:pw@promoted.test:5432/site" ] || fail "still on $(url)"
docker inspect -f '{{json .NetworkSettings.Networks}}' "$site-app" | grep -q "$site-db" || fail "not in the database network"
run SITE_NEW_IMAGE="$image:one" && [ "$(url)" = "postgres://site_app:pw@promoted.test:5432/site" ] || fail "a release lost the database address"
run SITE_DB=primary.test:5432 && [ "$(url)" = "postgres://site_app:pw@primary.test:5432/site" ] || fail "way back"
serves one || fail "way back does not answer"
echo "ok: follows the database there and back"
