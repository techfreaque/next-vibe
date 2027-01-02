# Caddy routing

PowerDNS directs requests to either node. Caddy admits them to the local app
when it can serve them and uses a verified HTTPS relay to its peer when
routing calls for it. The readiness companion checks the renderer and its path
to the database writer. The two loopback listeners serve the local origin and
the accepted peer relay. Connections already established stay on their original
upstream during a drain.

| Source                                       | Role                                                             |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `s1-site.caddy.tmpl`                         | S1's next-vibe site section in its static Caddyfile              |
| `docker-compose.s2-edge.yml`                 | S2's persistent next-vibe labels for Caddy Docker Proxy          |
| `redirect-site.caddy.tmpl`                   | S1's section for a second domain                                 |
| `docker-compose.s2-redirect.yml`             | The same domain as labels in an own carrier on S2                |
| `routing/`                                   | Shared admission, retry, relay and log policies imported by both |
| `caddy-http-only/`, `caddy-ws-close/`        | Patches and tests for the edge binaries                          |
| `readiness.cjs`, `ha-app-readiness@.service` | Per-app probe for the edge admission path                        |

## Install and verify

Use the main [HA guide](../README.md) to render the node configuration and drain
one node at a time. On that node, with the patched Caddy binary already running:

```bash
bash ha/install.sh routing s1  # use s2 on the second node
```

This stages the full snippet set, validates the assembled settings, reloads and
verifies the live configuration. A write, validation, reload or readback failure
restores the previous files. The stock Caddy variant requires an explicit
`--stock` and is paired with the stock binary. The S1 site section and S2 label
carrier have their own deployment steps. Preserve the rest of the Caddy
configuration on hosts with additional sites.

`bash ha/edge-lb/build-caddy.sh <out dir>` builds both binaries from upstream
Caddy and every patch, after the patches' tests. Besides the listener option,
the HTTP/3 drain fix and the WebSocket close record, they look up a certificate
token only for a path a CA can send (RFC 8555): a scanner's
`/.well-known/acme-challenge/x.php` is an ordinary 404 and stays on its node.

For local verification:

```bash
bash ha/install.sh test
python3 ha/edge-lb/test-routing.py <patched-caddy-binary>
python3 ha/edge-lb/test-routing-mixed.py <patched-caddy-binary> <installed-snippet-copy>
python3 ha/edge-lb/test-s2-labels.py <caddy-docker-proxy-image>
```

The replica overlay and its site template belong to the optional fleet example
in `scripts/ha-fleet.conf.example`. The two-node setup uses the site and carrier
listed above.

## A second domain

Set `HA_REDIRECT_DOMAIN`, `HA_REDIRECT_TARGET` and `HA_REDIRECT_SITE`. Both nodes
pass the domain and its `www` to the website at `HA_REDIRECT_SITE`, an address on
WireGuard. While that does not answer, a page view gets a 302 to the target and
a form a 503. `127.0.0.1:1` means no website: the domain only forwards. Neither
node writes an access log for the domain.

1. Install the routing files on the node (above). They hold the redirect and
   the port 80 rules that hand a certificate token to the peer.
2. For a domain that is live elsewhere, issue a certificate per name and node
   by DNS check first. Put `<name>.crt`, `<name>.key` and `<name>.json` into
   Caddy's `certificates/<issuer>/<name>/`. Caddy uses them at once and renews
   them itself over port 80.
3. S1: render `redirect-site.caddy.tmpl` with `ha/render-config.py`, append it
   to the Caddyfile, validate, reload. S2: start
   `docker-compose.s2-redirect.yml` as its own project.
4. Ask both nodes by address for both names, then change the DNS records.
5. Add the domain to `HA_HOSTTECH_ZONES` in `ha.env` on both nodes if its DNS
   stays at hosttech. Both then watch its certificates, and `ha-failover` on S2
   keeps the apex on a node that answers: S1, or S2 while S1 is dead. `@s2`
   behind the zone id turns that order around, `@both` leaves two addresses in
   the zone alone. Make
   `www` a CNAME to the main domain, whose own name servers drop a dead node
   within seconds. hosttech accepts a lifetime of 600 seconds or more.

## Read-only public documents

The edge can serve standalone copies of Terms of Service and Privacy Policy
while its local origin fails strict readiness. Capture each released page
anonymously for `en-US` and `en-GLOBAL` on the workstation. Run
`python3 ha/edge-lb/export-public-legal.py <slug> <saved-html> <output>` for each
capture and verify the date and section text against that locale's release.
Place only the reviewed outputs in the edge's
`/data/ha-public/<locale>/story/<slug>.html` on both nodes. Normal browser
document requests can then receive the copy with `X-HA-Read-Only: public-document`
and `Cache-Control: no-store`. Keep source HTML and personalized responses out of
this directory. Move a stale or withdrawn copy out of the served directory.
