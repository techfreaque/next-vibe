# Backward-compatible migrations for rolling deploys

The old version runs on the new database during a rolling deploy and after a
rollback. What a migration may contain, and the check that enforces it:
`docs/patterns/database.md`, "The version before must keep running".

Logical replication note: the Server 2 replica applies the same DDL via the
schema (new tables need the publication's `FOR ALL TABLES` to pick them up — it
does automatically — and the subscriber needs the table to exist, so run
`schema-sync` / let migrations run on the replica DB before the subscription
copies). For a new table mid-release, run the migration on BOTH the primary and
the replica `unbottled` DB.
