# Two-node high availability

Both nodes run Caddy, the app and authoritative PowerDNS. PostgreSQL has one
writer and a physical streaming standby. Both apps normally use the writer,
Redis and MinIO on S1 over WireGuard. On writer loss, the S2 host watcher can
promote the standby and switch the S2 app to its local backends. A fenced S1
returns as a standby after supervised rejoin.

| Area                  | Source                                                                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing and admission | [Caddy site, label carrier, shared snippets and readiness](edge-lb/README.md)                                                                                                                                     |
| Authoritative DNS     | [PowerDNS and health checks](edge-dns/README.md)                                                                                                                                                                  |
| Network and data      | [WireGuard templates](wireguard/), [Postgres standby helper](postgres/s2-streaming-replica.sh), [shared backends](edge-lb/docker-compose.shared-backends.yml), [S2 app overlay](edge-lb/docker-compose.s2-ha.yml) |
| Failover and fencing  | [Host watcher, witness, peer command and mailer](failover/)                                                                                                                                                       |
| Evidence and alerts   | [Browser smoke](edge-smoke/README.md), [path evidence](path-evidence/), [host evidence and edge reports](edge-lb/), [workstation monitoring](monitoring/README.md)                                                |

## Prepare the pair

1. Copy `ha/ha.local.env.example` to `ha/ha.local.env` and fill in the domain,
   addresses, SSH targets, Caddy paths and container names. Keep the file
   private. Set `HA_LOCAL_ENV` on hosts that store it outside the checkout.
   Install the role-specific settings from `ha/failover/ha.env.*.example` in
   `/etc/ha-failover/ha.env`. Keep mail credentials in
   `/etc/ha-failover/secrets.env` and restrict access to both files.
2. Exchange WireGuard public keys and render each server's `wg0` template.
   Verify the handshake and bidirectional transfer. Bind backend services
   to the private interface and keep overlay data paths separate from any
   co-hosted app. Preserve the S1 WireGuard traffic shaping for bulk transfers.
3. Bring up the writer, then create S2's streaming standby using the same
   PostgreSQL image and an empty next-vibe standby volume. Verify recovery
   state and replay. Configure S2's Redis and MinIO for operation after
   promotion. Verify object copies before relying on them for failover.
4. Stage [the Caddy site and label carrier](edge-lb/README.md). Install the
   readiness companion and verify each origin and its relay. Caddy answers
   its own ACME HTTP-01 challenges and forwards unknown tokens to the peer
   once. Keep HTTP/3 out of the public protocol list while S1 lacks a UDP
   listener and the S2 published UDP port has no listener behind it.
5. Copy `ha/edge-dns/zone.records.example` to `zone.records.local` and supply
   the complete static records. Run `bash ha/install.sh dns s1 --dry-run` and
   repeat for S2. Bring up DNS with the same command without `--dry-run`.
   Confirm both authorities answer the complete zone and respond correctly
   when a node is drained before delegating the domain.
6. Run `bash ha/install.sh install failover` on the two nodes. It installs the
   controller, the peer command and the mailer and starts
   `ha-failover-watch.service`. The witness comes with the `edge` set. Verify
   each node sees itself and its peer in the expected role.
   Install the readiness unit with `HA_LIB_DIR` rendered into its service file.
   Use `bash ha/install.sh install evidence` for the host collector and edge
   failure reporter. Follow with `bash ha/install.sh check evidence` and confirm
   local archive output and notification delivery.

## Install and test monitoring

On a prepared node, install browser smoke and network path evidence together:

```bash
bash ha/install.sh install --dry-run
bash ha/install.sh install
bash ha/install.sh check
```

The installer uses the configured node role to preserve timer offsets.
Use the `edge-smoke` or `path-evidence` operand to manage either set alone.
`bash ha/install.sh uninstall` removes the managed units and files and
preserves the collected evidence. Use `ha-edge-smoke test-run` for a pinned
browser check without changing the alert state.

Run portable checks with `bash ha/install.sh test`. The
[routing guide](edge-lb/README.md) lists the additional Caddy tests.

## Deploy and roll back

Release an app image from a pinned commit with `vibe image-push`. The rollout
preflights the serving peer, stages release assets, drains new work from one
node and waits for active work before recreating the app. It verifies
readiness, stages the returning app's assets and verifies the edge before
moving traffic. The return step checks and clears any leftover app drain
request before allowing the node to serve again.

`vibe image-push` first checks the exported commit: generated output,
`vibe check --full`, then the release tests
(`src/vibe/tooling/testing/ci/run-release.sh`) against disposable databases on
this machine. A failure stops it and names the failed tests. A passed commit
keeps its result and is not tested again, also when another release ran in
between, and its roll ships the image already built for it. One release at a
time uses the export: the next one waits. To keep a log of a roll use
`set -o pipefail; ... | tee <file>`, or the exit code is that of `tee`.

`vibe ops-deploy --mode=roll` is the same rollout with these conditions first:

- no hold file (`VIBE_OPS_DEPLOY_HOLD`),
- every commit in `--includes` is there, none in `--excludes`,
- the live database has no migration the commit lacks, and the number of new
  ones equals `--newMigrations`,
- no work of the hoster on the servers, now or within two hours,
- enough free memory (`VIBE_OPS_DEPLOY_FREE_MEMORY_GB`), it waits for that.

A rollback needs none of this.

The hoster's work comes from its status page. `VIBE_OPS_HOSTER_STATUS_URL` is
the page's `summary.json` (Statuspage format), `VIBE_OPS_HOSTER_STATUS_MATCH` a
regular expression for the announcements that concern your servers. Without an
address nothing is checked. Every rollout reads the page again before each
server leaves rotation. If work has started before the second one, both servers
stay in rotation, the first on the new release, until `--mode=resume`. An
unreadable page is a warning and the rollout goes on. To roll during the work,
state why with `--duringMaintenance="<reason>"`. `vibe ops-context` lists what
is open and planned.

A release brings its own host files. Before the build the rollout logs which of
them each node lacks. It installs the routing snippets and the `edge` set
(readiness, load shedding, tools) while the node is drained, so the canary of
the undrain passes through them first. Once the browser check has passed it
installs the `failover`, `evidence`, `edge-smoke` and `rollout-recovery` sets,
each only if the node differs. The failover watcher then restarts for a few
seconds. A rollback installs the files of the restored release. A failure there
only warns: the node keeps its previous files, and its file check reports the
difference. The S1 site section and the S2 label carrier
stay manual, and the log names them when they differ.

`vibe ops-deploy --mode=resume` reads both nodes and brings the drained node
back before replacing the serving peer. `vibe ops-deploy --mode=rollback`
uses the recorded rollback images and the same drain sequence. Database
migrations remain applied. For manual recovery of a stopped app, use
`bash scripts/ha-node-drain.sh rollback` on its host checkout.

Apply host configuration changes one drained node at a time. Save its prior
configuration, image and unit files first. For Caddy snippets outside a release, use
`bash ha/install.sh routing s1` or `bash ha/install.sh routing s2` on that
node. The installer validates the assembled settings, reloads and reads them
back. It restores the prior snippets if a step fails. Check pinned public
traffic, readiness, local DNS and streaming through the edge before undraining.

## A website of its own beside the home site

A second site of the checkout (`docs/guides/sites.md`) can run on S2 in its own
container, with its own accounts and its own database inside the same Postgres
server. The standby and a failover then cover it without a second database
server. It shares no Redis, no object storage and no `.env` with the home site.

`SSH_SERVER2_SITES="<site>=<folder on S2>"` in the `.env` of the build machine
switches it on. After the home site is out and verified, `vibe ops-deploy`
ships the site if its pages, its config or a migration changed, and at the
latest every seven days. `vibe image-push --site=<site>` does it at once. The
image is tagged `<site>-<commit>`, and every clean-up touches only the images of
its own site. `scripts/deploy-site.sh` then migrates the database as the site's
role, runs the seeds, recreates the container and asks its page. Red there: the
old release stays or comes back, and the release report names the site. The
home site's release stays green.

Once per site:

1. On the primary, as superuser. Members of `PUBLIC` may connect to every
   database by default, so the home database has to be closed as well. Grant
   every other role that uses it first, then revoke.

   ```sql
   CREATE ROLE shop_app LOGIN PASSWORD '...' NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 20;
   ALTER ROLE shop_app SET idle_session_timeout = '5min';
   CREATE DATABASE shop OWNER shop_app;
   REVOKE CONNECT, TEMPORARY ON DATABASE shop FROM PUBLIC;
   \c shop
   CREATE EXTENSION vector;
   CREATE EXTENSION plv8;
   -- Close the home database: once per role that uses it, then for everybody else.
   GRANT CONNECT ON DATABASE postgres TO home_app;
   REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
   ```

2. On S2, `.env.site` (mode 600) in the folder: `SITE_NAME`, `SITE_DOMAIN`,
   `SITE_HEALTH_PATH` (a page of the site), `SITE_BIND` (WireGuard address and a
   free port), `SITE_DB_USER`, `SITE_DB_PASSWORD` (letters and digits),
   `SITE_DB_NAME`, `JWT_SECRET_KEY`, `VIBE_ADMIN_USER_EMAIL` and the mail login.
   Write the database address once: `echo <primary on WireGuard>:5432 > .database`.
3. Migrate, create the administrator, then ship. `vibe seed` runs as a user of
   the database and stops on an empty one, so the first administrator comes from
   one server start with `--seed=true --db-setup=true` and a
   `VIBE_ADMIN_USER_PASSWORD` that is given to this run only. The seeds leave an
   existing administrator alone.
4. `HA_REDIRECT_SITE=<WireGuard address>:<port>` for both edges
   (`edge-lb/README.md`), and `HA_SITES="<site>=<folder>"` in `ha.env` on S2.

After a promotion `ha-failover` points each site at the promoted database, as
its very last step. If that fails it is a mail, the home site is not touched.
For the way back run `SITE=<site> SITE_DB=<primary on WireGuard>:5432 bash
deploy-site.sh` in the folder after the switchback. A page that is away for 15
minutes is a mail in the daytime.

## Scheduled tasks on S2

S1 runs the scheduled tasks. By default S2 looks every minute and runs tasks
S1 has left overdue for its whole pulse interval plus 30 seconds. While S1
drains for a release, S2 runs every due task. Both nodes need the same
`PULSE_INTERVAL_MINUTES`. Background agents stay on S1. A promotion sets
`HA_TASK_RUNNER=true`, which makes S2 the full runner and overrides this
setting.

Set `HA_TASK_STANDBY=false` in the S2 `.env` and recreate the S2 app to opt
out. The start log shows `Task Runner STANDBY` by default or `DISABLED` with
the opt-out.

Task History (`cron-history`) marks every run S2 took over. Its data field
`triggeredBy` is `standby` for those runs and `pulse` for runs of the full
runner. The five-minute silence alert ignores runs S2 took over, so it still
reports a stopped S1.

A task that was idle when S1 stopped runs on S2 after its overdue time. A task
S1 was working on is released first: the watchdog ends a run without progress
after 15 minutes, or two minutes after the task's own time limit if that is
later. S2 then runs it again. What was done stays done:

- **Refunds and credits** are asked for or booked under a fixed key, so each
  arrives once.
- **Mails** are recorded before they leave. Nobody gets one twice. The one
  person whose mail was leaving at that moment may get none. Everyone after
  that person gets theirs from S2.
- **Recurring invoices** are written once. The mail with the invoice that was
  leaving at that moment may be missing: send it again from the invoice.
- **Provider lookups** such as the model catalog scan start over.

## Failover and rejoin

Use `ha-failover status` for role, replication and peer reachability.
`ha-failover promote --dry-run` checks the standby and the failover
preconditions. The watchdog checks the current writer on independent paths
and asks a witness before promoting. During planned writer maintenance,
hold promotion on S2 and clear the hold when the primary is healthy.

Keep the former writer fenced with the app stopped. Preserve its old volume
for recovery. With S2 authoritative, expose its PostgreSQL only on WireGuard
and allow the S1 replication role. Base-back up S1 from S2 with the same
PostgreSQL image and a physical replication slot. Start S1 in recovery and
confirm it is following S2. Reconcile object versions, deletes and
replication direction before a separate supervised switchback.
