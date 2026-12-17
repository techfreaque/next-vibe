# Failure evidence and workstation alerts

The host reporter queues grouped failures in a mode-0600 SQLite database beside its former JSON state file. It imports the old cursor, pending reports and guest identity on first use. Reports go to the local app first. If delivery fails, the reporter connects to the configured peer address and verifies TLS against the project domain. After 200 queued groups it alerts through the host mailer. The queue retains every group until a successful POST.

Install the reporter, host collector and units from `ha/edge-lb` together. Render `@@HA_LIB_DIR@@` with the host's configured library directory. Enable `ha-edge-503-report.timer` and `ha-host-evidence.timer`. The collector uses `HA_APP_CONTAINER`, `HA_LOCAL_PG` and `HA_CADDY_CONTAINER` from the protected HA node settings. On a Docker Proxy edge, set `HA_EDGE_LABEL_CONTAINER` to the Compose service container that owns this project's labels. Run `host-evidence.py --check-drift` on each host to compare the live configuration to its sources. Checking a single-file Caddy bind also checks the inode.

The deploy scripts and collector share `LOG_ARCHIVE_DIR` (defaults to the app directory's `logs`). The scripts record the exact container pair after the canary passes. The collector archives a matching, clean replacement and still alerts on unexplained replacements, failed exits, restarts and OOM kills.

The collector samples Docker state and events for the configured containers and retains failure lines by UTC day for 30 days. The report includes the container, prior state, restart and exit evidence and the day of its private stderr archive. Raw stderr stays in the archive. A first installation can only collect Docker history still on the host.

On the workstation, install `workstation.py` at `~/.local/lib/ha-monitoring/workstation.py`, the three workstation units in the systemd user unit directory, and protected settings at `~/.config/ha-monitoring/settings.json`. Set `nodes` to a map of node names to SSH aliases, `directory` to a private backup directory, `ops_log` to the daily report's input log, `mailer` to the local send-mail script, and `recipients` to the operations inboxes. List monitored service names including their `.service` suffix in `units`. Add the following to each monitored backup or maintenance service.

```ini
[Unit]
OnFailure=ha-local-failure@%n.service
```

Enable `ha-failure-archive.timer` in the user manager. Completed exports are published by atomic rename. Interrupted transfers resume from the last completed UTC day. The workstation retains 30 days of compressed archives and adds the daily counts and timer failures to the operations log.

The application's separate error-log spool lives in the `error-log-spool` Compose volume. The error row, daily count and per-volume replay cursor commit together in PostgreSQL. Replaying a committed entry after a process restart preserves the count. Repeated events coalesce on disk and survive a process exit during the coalescing interval. Each database uses an identity subdirectory under `.tmp/error-log-spool/`. The Compose volume covers that parent directory. For a process dedicated to a single database, `VIBE_ERROR_SPOOL_DIR` overrides the exact spool directory.

Existing installations own their Compose files. Before the first rollout with this volume, check the effective app configuration on each node for the named volume mounted read-write at `/app/.tmp/error-log-spool` and confirm that the app uses the default database-specific subdirectories. Drain the node using the HA procedure. If the outgoing app has been using its writable layer, quiesce its writers and preserve the entire spool directory, including SQLite WAL files, on the private backup workstation before replacement. Verify the copy with SQLite integrity checks. If either `events` or `coalesced` contains pending rows, let the old app replay them or restore the complete directory tree into the empty volume before starting its successor. Keep the identity directory names so each process resumes the correct queue. Preserve existing volume contents. After the rollout, inspect the running app's mount and verify receipt-backed replay.

For ERP backfills, run the wrapper on the backup workstation with `DOCKER_HOST=ssh://<production-alias>` and `DOCKER_CONTEXT` unset. Set `ERP_BACKUP_DIR` to the local pre-backfill directory. The wrapper verifies the custom PostgreSQL archive before the apply step and expires pre-backfill dumps older than three days after a verified replacement.

## Postfix deferred queue

Run `python3 postfix-queue.py -- <read-only command that runs postqueue -j>` from the monitor. Omit the command when Postfix is local. The check returns 2 when 30 or more deferred messages arrived in the past six hours, 3 when the queue cannot be read, and 0 otherwise. Its output includes the total deferred count for trend monitoring and excludes recipient addresses.

Run every five minutes and page on two consecutive critical samples. Keep unknown results visible as monitor failures. Keep the provider blocklist checks active. Compare the recent and total counts during a shadow run before tuning the threshold. Before changing the stock mailcow queue alert, back up its configuration to the operations backup location, record the backup and rollback command, and verify alert delivery from the replacement. Leave Postfix retry settings and queued messages in place.
