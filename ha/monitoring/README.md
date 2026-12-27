# Failure evidence and workstation alerts

The host reporter queues grouped failures in a mode-0600 SQLite database beside its former JSON state file. It imports the old cursor, pending reports and guest identity on first use. Reports go to the local app first. If delivery fails, the reporter connects to the configured peer address and verifies TLS against the project domain. After 200 queued groups it alerts through the host mailer. The queue retains every group until a successful POST.

The reporter and collector wait on the same lock beside the queue, including when started by hand. Keep the lock file in place while either service can run. SQLite uses rollback journaling so the collector can commit its private archive and queue together. The reporter commits its Docker cursor and queued groups before delivery. The receiver can count a group twice if it accepts a POST and the reporter dies before committing the acknowledgement, or if the first response is lost and the peer accepts the retry.

Install the reporter, host collector and units from `ha/edge-lb` together. Render `@@HA_LIB_DIR@@` with the host's configured library directory. Enable `ha-edge-503-report.timer` and `ha-host-evidence.timer`. The collector uses `HA_APP_CONTAINER`, `HA_LOCAL_PG` and `HA_CADDY_CONTAINER` from the protected HA node settings. On a Docker Proxy edge, set `HA_EDGE_LABEL_CONTAINER` to the Compose service container that owns this project's labels. Run `host-evidence.py --check-drift` on each host to compare the live configuration to its sources. Checking a single-file Caddy bind also checks the inode.

The deploy scripts and collector share `LOG_ARCHIVE_DIR` (defaults to the app directory's `logs`). The scripts record the exact container pair after the canary passes. The collector archives a matching, clean replacement and still alerts on unexplained replacements, failed exits, restarts and OOM kills.

The collector samples Docker state and events for the configured containers and retains failure lines by UTC day for 30 days. The report includes the container, prior state, restart and exit evidence and the day of its private stderr archive. Raw stderr stays in the archive. A first installation can only collect Docker history still on the host.

On the workstation, install `workstation.py` and `ha/failover/ha-mail.py` together in `~/.local/lib/ha-monitoring/`, the three workstation units in the systemd user unit directory, and protected settings at `~/.config/ha-monitoring/settings.json`. Set `nodes` to a map of node names to SSH aliases, `directory` to a private backup directory, `ops_log` to the daily report's input log, `mailer` to the local send-mail script, and `recipients` to the operations inboxes. Use `locale_env` to point to a protected application environment file that supplies `VIBE_CLI_LOCALE`. A service environment value still takes precedence. List monitored service names including their `.service` suffix in `units`. Add the following to each monitored backup or maintenance service.

```ini
[Unit]
OnFailure=ha-local-failure@%n.service
```

Enable `ha-failure-archive.timer` in the user manager. Completed exports are published by atomic rename. Interrupted transfers resume from the last completed UTC day. The workstation retains 30 days of compressed archives and adds the daily counts and timer failures to the operations log.

The application's separate error-log spool lives in the `error-log-spool` Compose volume. The error row, daily count and per-volume replay cursor commit together in PostgreSQL. Replaying a committed entry after a process restart preserves the count. Repeated events coalesce on disk and survive a process exit during the coalescing interval. Each database uses an identity subdirectory under `.tmp/error-log-spool/`. The Compose volume covers that parent directory. For a process dedicated to a single database, `VIBE_ERROR_SPOOL_DIR` overrides the exact spool directory.

Existing installations own their Compose files. Before the first rollout with this volume, check the effective app configuration on each node for the named volume mounted read-write at `/app/.tmp/error-log-spool` and confirm that the app uses the default database-specific subdirectories. Drain the node using the HA procedure. If the outgoing app has been using its writable layer, quiesce its writers and preserve the entire spool directory, including SQLite WAL files, on the private backup workstation before replacement. Verify the copy with SQLite integrity checks. If either `events` or `coalesced` contains pending rows, let the old app replay them or restore the complete directory tree into the empty volume before starting its successor. Keep the identity directory names so each process resumes the correct queue. Preserve existing volume contents. After the rollout, inspect the running app's mount and verify receipt-backed replay.

For ERP backfills, run the wrapper on the backup workstation with `DOCKER_HOST=ssh://<production-alias>` and `DOCKER_CONTEXT` unset. Set `ERP_BACKUP_DIR` to the local pre-backfill directory. The wrapper verifies the custom PostgreSQL archive before the apply step and expires pre-backfill dumps older than three days after a verified replacement.

## Verified backups

For a failed or overdue backup, check the last successful verification in the alert and open the failing backup or verification unit's journal on the workstation. Resolve the reported error before rerunning that unit. Confirm that the retry verifies a new backup and that the observed verification time advances. For a recovery notice, compare the new verification time with the previously reported gap.

## Postfix deferred queue

Run `python3 postfix-queue.py -- <read-only command that runs postqueue -j>` from the monitor. Omit the command when Postfix is local. The check returns 2 when 30 or more deferred messages arrived in the past six hours, 3 when the queue cannot be read, and 0 otherwise. Its output includes the total deferred count for trend monitoring and excludes recipient addresses.

### Host relay

The same monitor can watch a relay-only host Postfix (the S2 Microsoft relay used it until that relay was removed on 2026-12-19; its timer is disabled). Without `MAILCOW_DIR` it reads the local `postqueue -j` and sends the alert through the HA mailer (`/usr/local/sbin/ha-mail`, SMTPS to mailcow, recipients `HA_MAIL_TO`), so a wedged relay cannot hold back its own alert. A relay should hold nothing for long: `QUEUE_CHECK_ARGS="--max-total 30 --max-deferred-age-minutes 60"` raises it at 30 queued entries in any queue (the mailcow MAILQ_CRIT value) or when the oldest deferred message is an hour old. Greylisting on the way back to mailcow (a mixed message's local copy) defers about 5 minutes and stays below that. Two consecutive critical samples (ten minutes apart) send one mail; recovery re-arms it. Install `postfix-queue.py`, `postfix-queue-monitor.sh` and both units as in steps 2 and 4 below, with this `/etc/postfix-queue-monitor.conf` (mode 600):

```ini
QUEUE_CHECK_ARGS=--max-total 30 --max-deferred-age-minutes 60
ALERT_MAILER=/usr/local/sbin/ha-mail
ALERT_LABEL=<node> relay
```

`bash test-postfix-queue-monitor.sh` covers the relay mode (greylisting stays quiet, a stuck deferral alerts once after two samples, recovery clears it).

### Install on a mailcow host

1. On the workstation, create a private directory under `~/backups/mail/` for the change. Use the host's privileged SSH access to stream `cat "$MAILCOW_DIR/mailcow.conf"` into the local directory. Compare the local and remote SHA-256 digests and record the matching digest. Also back up any existing monitor files before replacing them. Streaming creates no host-side backup. If files were staged on the host for backup, remove those copies after verifying the checksums.
2. Transfer the files below to a staging directory on the mailcow host. From that directory, run the following as root.

   ```sh
   install -d -m 755 /usr/local/lib/ha-monitoring
   install -m 644 postfix-queue.py postfix-over-quota.py postfix-queue-monitor.sh /usr/local/lib/ha-monitoring/
   install -m 755 ha-mail.py /usr/local/sbin/ha-mail
   install -m 644 postfix-queue-monitor.service postfix-queue-monitor.timer /etc/systemd/system/
   install -m 600 /dev/null /etc/postfix-queue-monitor.conf
   ```

3. Fill in `/etc/postfix-queue-monitor.conf` with the actual Compose directory, sender address and two operations inboxes.

   ```ini
   MAILCOW_DIR=<mailcow-compose-directory>
   ALERT_FROM=<sender-address>
   ALERT_TO_FIRST=<first-operations-inbox>
   ALERT_TO_SECOND=<second-operations-inbox>
   ```

4. Verify the units, take one sample and enable the ten-minute timer.

   ```sh
   systemd-analyze verify /etc/systemd/system/postfix-queue-monitor.service /etc/systemd/system/postfix-queue-monitor.timer
   systemctl daemon-reload
   systemctl start postfix-queue-monitor.service
   systemctl enable --now postfix-queue-monitor.timer
   systemctl list-timers postfix-queue-monitor.timer
   journalctl -u postfix-queue-monitor.service -n 10 --no-pager
   ```

   Compare the recent and total deferred counts. The service submits one alert after two consecutive critical samples and re-arms after a healthy sample. An unreadable snapshot breaks a pending streak and exits with a visible systemd failure. A failed mail submission leaves the alert pending for the next critical sample.

5. From a root shell, send one labeled test through the same submission path and verify a `status=sent` Postfix log entry for each recipient.

   ```sh
   . /etc/postfix-queue-monitor.conf
   cd "$MAILCOW_DIR"
   test_id="postfix-queue-monitor-test-$(date -u +%s)@${ALERT_FROM#*@}"
   printf 'From: %s\nTo: %s, %s\nMessage-ID: <%s>\nSubject: Postfix queue monitor delivery test\n\nInstallation check.\n' \
     "$ALERT_FROM" "$ALERT_TO_FIRST" "$ALERT_TO_SECOND" "$test_id" |
     docker compose exec -T postfix-mailcow sendmail -i -f "$ALERT_FROM" -- \
       "$ALERT_TO_FIRST" "$ALERT_TO_SECOND"
   docker compose logs --since 5m postfix-mailcow
   ```

### Restore and verify the stock watchdog

Set `MAILQ_CRIT=30` in `mailcow.conf` after streaming and verifying the backup described above. `MAILQ_CRIT` controls queue depth. `MAILQ_THRESHOLD` controls the number of failed samples required for a stock alert.

```sh
docker compose config -q
docker compose up -d --no-deps --force-recreate watchdog-mailcow
docker compose exec -T watchdog-mailcow printenv MAILQ_CRIT MAILQ_THRESHOLD
```

Record the queue count with `docker compose exec -T postfix-mailcow postqueue -j` at the start of the observation. Compare the stock watchdog logs and the systemd journal during the next few hours. The age monitor shows whether deferrals are arriving now or draining from an older backlog.

### Expire persistent mailbox-quota deferrals

On Postfix 3.5 or later, the monitor can expire deferred mail for one configured envelope sender after 24 hours of total queue age, while the latest SMTP reply still explicitly reports `4.2.2`. It considers only queue files with one pending recipient and requires two snapshots to agree on queue ID, arrival and recipient. Postfix returns a delivery report on its next queue attempt. The standard queue lifetime and the retry schedule apply to other failures, including DNS, connection and throttling errors.

The 24-hour window gives recipients a day to clear their mailbox. In the baseline of 38 messages, 32 had an explicit over-quota reply and 21 of those had already been queued for at least 24 hours. Shortening the global lifetime would also cut retries for six messages with connection failures. The sender application receives delayed delivery reports and uses the matched address to stop subsequent signup resends and non-essential mail.

1. Stream the running monitor config and scripts to the private backup directory, and verify checksums. Install the quota script as above. From the Compose directory preview the current candidates.

   ```sh
   python3 /usr/local/lib/ha-monitoring/postfix-over-quota.py --sender '<platform-envelope-sender>'
   ```

2. Set `QUOTA_EXPIRY_SENDER` to that exact address in `/etc/postfix-queue-monitor.conf`, then run `systemctl start postfix-queue-monitor.service`. Check the service journal for the candidate and expiration counts. A message marked for expiration may still appear in the deferred count until its next scheduled attempt. Verify that Postfix emitted delivery reports and that non-quota messages still retry.
3. To stop applying the policy, remove `QUOTA_EXPIRY_SENDER` from the monitor config. The age samples continue. Postfix keeps the expiry marks already applied to queue files.
