# Adding the unbottled vhost to Server 2's Caddy (additive, the co-hosted site-safe)

Server 2 runs `lucaslorentz/caddy-docker-proxy` (container `caddy`), which
builds its Caddyfile from container labels (the co-hosted site's vhost). We add the
unbottled vhost WITHOUT touching the co-hosted site by importing a static snippet.

caddy-docker-proxy supports a base/import Caddyfile via the `CADDY_DOCKER_CADDYFILE_PATH`
env or by mounting an extra file and importing it from the generated config. The
clean, non-disruptive path:

1. Copy `ha/caddy/site.caddy.tmpl` to Server 2 at
   `/srv/caddy-config/example.com.caddy` (a path already bind-mounted into the
   `caddy` container — verify with `docker inspect caddy`).

2. Tell caddy-docker-proxy to import it. Either:
   - set on the `caddy` service: `CADDY_INGRESS_NETWORKS` stays as-is, add
     `environment: CADDY_DOCKER_CADDYFILE_PATH=/config/base.caddy` and make
     `base.caddy` contain `import /config/example.com.caddy`; OR
   - add a label on ANY container that caddy-docker-proxy watches:
     `caddy_0.import=/config/example.com.caddy` (global import), which merges
     the snippet into the generated config.

3. `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` (zero-downtime
   reload — the co-hosted site's vhost is regenerated unchanged alongside the new one).

> Since the operator confirmed the co-hosted site has no live data and may be reconfigured,
> the even simpler option is to converge Server 2 onto the SAME static-Caddyfile
> model as Server 1: run a plain `caddy:2-alpine` with a mounted Caddyfile that
> `import`s both the co-hosted site's vhost and `site.caddy.tmpl`, and drop
> caddy-docker-proxy. Either works; the import approach above is the minimal
> change and is what the provisioning script applies.

## Verify the co-hosted site still resolves

```bash
curl -skI https://<other-site-domain>/ | head -1   # still 200/301 from its app
docker exec caddy caddy validate --config /etc/caddy/Caddyfile
```
