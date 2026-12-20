# Guest pool deploy review

## 1. Foreground contention

The original cache kept component unions and generation updates synchronous. Its global transaction lock serialized unrelated requests and held them behind the rest of each writer’s transaction. In the original migration, `guest_pool_sync_edge` took it before the guest eligibility check. Every real edge insert, delete, or endpoint update called it, including cascades and links involving an owned lead. `guest_pool_sync_lead` took it for ownership inserts, deletes, and lead ID updates, as well as actual `is_bot` or `converted_user_id` changes. Lead deletes took it before cascade. A plain eligible lead insert created a singleton without the lock. A lead insert with edges already visible from the same statement took the lock. A first visit followed by an IP link therefore took the same global lock as a login. Conflict-skipped inserts and changes limited to link reason or timestamps did not run these triggers. [Original trigger and helper call sites](../../../drizzle/20261220002617_public_onslaught.sql#L88)

The follow-up replaces the shared trigger function. Edge changes append both endpoints, ownership changes enqueue affected leads, and transitions back to guest eligibility also enqueue neighbors. The lead-delete trigger records the pool before the FK cascade. A plain eligible insert still creates its own singleton. All canonical writers, including middleware IP links, bulk IP linking, manual and tracked links, referral links, auth/device linking, signup CTEs, and cascades, reach this same trigger layer. The only remaining advisory lock callers are the maintenance worker's drain, publish and completion transactions. Foreground transactions never take that lock. [Replacement trigger](../../../drizzle/20261220023421_powerful_magdalene.sql#L25) [Worker transactions](../../../src/credits/guest-pool/repository.ts#L32)

### Atlas PostgreSQL results

The benchmark used an isolated schema on the Atlas PostgreSQL 16 container to exercise independent database sessions. The fixture started with 643,013 leads, 129,624 wallets, and a 48,000-lead chain. Fifty connections alternated a first visit with an IP link into the large component and a login ownership link followed by unlink, using distinct login leads. Each row below has 350 transactions of each kind per version. Times are end-to-end SQL transactions including commit, in milliseconds. The delay models a transaction continuing after the graph write. These are local database timings, with no HTTP or replica measurements.

| Workload, p99 | No triggers | Original | Deferred |
| --- | ---: | ---: | ---: |
| First visit and IP link | 16.59 | 286.52 | 14.81 |
| Login link and unlink | 16.75 | 291.46 | 14.66 |
| First visit and IP link, 5 ms after link | 14.90 | 2,211.45 | 16.21 |
| Login link and unlink, 5 ms after link | 15.65 | 1,758.05 | 16.30 |

With the worker advisory lock held on a separate connection, a first visit, IP link and bot-status mutation completed. Both the old and revised wallet reads observed the same chain split within the same transaction. The three writes and two reads together took 39 ms.

## 2. Backfill and correctness during rollout

The SQL migrations create empty cache and queue tables, indexes and trigger functions, plus one maintenance state row. The enabled maintenance runner starts at task-runner startup and schedules subsequent sweeps at one-minute intervals. It plans legacy singletons in groups and walks connected components outside its write transaction. Membership writes are capped at 5,000 leads per transaction with 100 ms between committed batches. The 643,013 total is an upper bound on membership count. Owned, converted and bot leads are ineligible. [Runner](../../../src/credits/guest-pool/task-runner.ts#L12) [Backfill and batching](../../../src/credits/guest-pool/repository.ts)

A balance or allowance query reads materialized IDs only for a clean, present component with no committed changes pending. For a missing, dirty, or queued component, it seeds the original recursive walk in the same SQL statement and snapshot. Graph writes and their events commit together. The worker retires an event in the same transaction that marks the affected pool dirty. A change that arrives during repair has a separate event and still forces fallback. Cached membership never overrides live seed eligibility. An owned or bot seed still contributes itself and its directly adjacent guest components. [Clean and fallback branches](../../../src/credits/pool-members.ts#L229)

- Balance uses the shared wallet lookup in both the repository and the PL/v8 query definitions. [Repository](../../../src/credits/repository.ts#L535) [Balance DB function](../../../src/credits/db-functions.ts#L71)
- First-wallet grants establish deferred IP links, then use the same membership lookup before deciding whether an existing pool already has a wallet or allowance. Missing cache rows therefore do not create an extra allowance. [Grant path](../../../src/credits/repository.ts#L1414)
- Related-pool and incognito usage use the peer-wallet variant of the same query. The account-to-account IP matcher continues to use indexed directly linked account leads. [Related usage](../../../src/credits/anti-farming/related-pool.ts#L930) [Incognito usage](../../../src/credits/incognito-usage.ts#L31)

A frequently changing component can remain on the exact walk while changes are pending. The clean path still uses the pool membership index. Queue depth and dirty pool age make a sustained fallback visible.

After the contention runs added 2,100 visits, the worker went from 50,450 materialized leads to 645,113 in 242 seconds across six immediately successive sweeps. It drained 2,800 queued events and finished with zero missing memberships, ineligible members, wrong sizes, dirty pools, or pending updates. This includes repair work left by the original triggers and predates the per-sweep singleton cursor, which avoids rereading the already-visited lead prefix. Scheduled wall time also includes the gaps between sweeps.

`EXPLAIN (ANALYZE, BUFFERS)` on the resulting 50,100-member component returned the same three wallets. The live walk took 422.537 ms and visited all 50,100 leads recursively. The revised query took 38.876 ms, used `idx_guest_pool_members_pool` in an index-only scan and had zero recursive rows. Its pending-change check visited the empty queue and did zero membership probes.

## 3. Migration lock and runtime

PostgreSQL reported `ShareRowExclusiveLock` on all three graph tables during the trigger migration. It conflicts with lead and link writes, and permits ordinary reads. No DDL statement backfills or scans existing leads. The FK validation starts from the new, empty membership table. An equivalent FK anti-join on Atlas took 0.013 ms and reported the referenced lead index scan as never executed. The DDL indexes are built on new, empty cache and queue tables.

Both files now request the three write-conflicting locks with `NOWAIT` before the FK and trigger changes. On the populated fixture, standalone `CREATE TRIGGER` waited for a lead writer held for 200 ms. It completed after 217.25 ms, with a pending `ShareRowExclusiveLock` visible in `pg_locks`. Against the same held writer, the standalone revised admission statement returned SQLSTATE `55P03` in 0.44 ms. The full migration attempt rejected a deliberately open lead write after 25.90 ms, including transaction rollback and client round trips. Both files together took 55.76 ms without a conflicting writer in the same production-sized schema. The original DDL alone took 30.71 ms without a conflicting writer. These are Atlas measurements. A production writer holding one of those locks makes migration fail fast. Quiesce graph writers across the fleet for the migration and confirm that both journal entries have applied before the rollout. [First lock guard](../../../drizzle/20261220002617_public_onslaught.sql#L20) [Upgrade lock guard](../../../drizzle/20261220023421_powerful_magdalene.sql#L20)

PostgreSQL's Drizzle migrator applies pending files in one transaction. When both files are pending, the original trigger function cannot become visible on its own. The first file's only revision is the lock guard. Already-applied databases track that migration by timestamp under PostgreSQL or filename under PGlite and receive the replacement in the follow-up.

## 4. Image rollback

An image rollback leaves the database triggers in place. The original deployed trigger would have kept taking the global lock even with old code. With the follow-up applied, the surviving triggers create private singleton rows and append events, with no cross-component transaction lock on writes. A pre-materialization image uses the live graph, so the queue and cache do not change its membership, grants or anti-farming results. If the old image does not run the maintenance worker, cache writes and queue growth still cost storage and WAL until the fixed runner returns.

Use an image from before guest materialization as the rollback target. An intermediate materialized image without the pending-change read check can trust a stale clean flag. Keep the triggers enabled through rollback so the corrected worker can process all intervening graph changes on roll-forward. If the rollback restarts a PL/v8-capable server, confirm its credit-balance function deployment completed alongside the image rollback. [DB function startup deployment](../../../src/vibe/database/db-functions/deploy.ts#L34)

## Verification

The clean export passed scoped `vibe check --extensive` with zero lint, TypeScript or client-bundle issues. All 14 targeted tests passed, including live-walk parity through merges, splits and ownership changes, the Atlas-compatible migration sequence, and the balance read before and after backfill. The shared workspace check found an unrelated diagnostic in uncommitted usage-policy work. The clean export isolated that work from the gate. All database benchmarking used an isolated Atlas schema.
