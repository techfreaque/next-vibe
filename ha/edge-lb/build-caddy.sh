#!/usr/bin/env bash
# Builds both edge binaries from upstream Caddy and our patches, after their tests.
#   bash ha/edge-lb/build-caddy.sh <out dir>
# <out>/caddy-s1 is plain Caddy, <out>/caddy-s2 has caddy-docker-proxy. Each
# replaces the binary in its image (/usr/bin/caddy on S1, /bin/caddy on S2).
set -euo pipefail

CADDY=v2.11.3
DOCKER_PROXY=v2.12.1
here="$(cd "$(dirname "$0")" && pwd)"
out="$(mkdir -p "${1:?out dir}" && cd "$1" && pwd)"
work="$(mktemp -d)"
trap 'chmod -R u+w "$work"; find "$work" -delete' EXIT

source_dir="$(cd "$work" && go mod download -json "github.com/caddyserver/caddy/v2@$CADDY" |
	sed -n 's/^\s*"Dir": "\(.*\)",$/\1/p')"
command cp -r "${source_dir:?no Caddy source}" "$work/caddy"
chmod -R u+w "$work/caddy"

cd "$work/caddy"
for change in caddy-http-only/server-options.patch caddy-http-only/acme-token-shape.patch \
	"caddy-http-only/h3-altsvc-shutdown-$CADDY.patch" caddy-ws-close/streaming.patch; do
	patch -p1 --quiet <"$here/$change"
done
command cp "$here/caddy-http-only/http_only_test.go" caddyconfig/httpcaddyfile/
command cp "$here/caddy-http-only/h3_altsvc_shutdown_test.go" modules/caddyhttp/
command cp "$here/caddy-http-only/acme_token_test.go" modules/caddytls/
command cp "$here/caddy-ws-close/"*.go modules/caddyhttp/reverseproxy/
go test ./caddyconfig/httpcaddyfile/ ./modules/caddyhttp/ ./modules/caddyhttp/reverseproxy/ ./modules/caddytls/

export CGO_ENABLED=0 GOOS=linux GOARCH=amd64
go build -trimpath -o "$out/caddy-s1" ./cmd/caddy

mkdir "$work/s2" && cd "$work/s2"
cat >main.go <<'GO'
package main

import (
	caddycmd "github.com/caddyserver/caddy/v2/cmd"

	_ "github.com/caddyserver/caddy/v2/modules/standard"
	_ "github.com/lucaslorentz/caddy-docker-proxy/v2"
)

func main() { caddycmd.Main() }
GO
go mod init caddy
go mod edit -require="github.com/caddyserver/caddy/v2@$CADDY" \
	-require="github.com/lucaslorentz/caddy-docker-proxy/v2@$DOCKER_PROXY" \
	-replace="github.com/caddyserver/caddy/v2=$work/caddy"
go mod tidy
go build -trimpath -tags=nobadger,nomysql,nopgx -o "$out/caddy-s2" .
echo "built $out/caddy-s1 and $out/caddy-s2"
