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

### What happened with NOWAIT

With S2 holding a conflicting write, PostgreSQL returned `55P03` immediately. The old runner invoked `drizzle-kit migrate` once. Drizzle rolled back pending DDL and journal entries together, then `vibe start` logged the error and continued into database function deployment, seeding, and server startup. The failure itself triggered neither an app restart nor an image rollback. A candidate that answered the deploy health checks could therefore rejoin with its migrations still pending. On Atlas, the old NOWAIT path rejected a deliberately open write in 25.90 ms including rollback. Both files took 55.76 ms without a conflicting writer in the same populated fixture.

### Bounded retries and readiness

Both migrations now set a transaction-local PostgreSQL `lock_timeout` of 3 seconds before the graph-table lock. PostgreSQL queues the migration behind in-flight writes, so it can acquire the lock as they finish even while new writes arrive. The timeout applies to each lock acquisition. The lock can also delay new writes queued behind it, as measured below. The uncommitted DDL and journal entries roll back together when an acquisition times out. Both files still commit together when both are pending. [First lock guard](../../../drizzle/20261220002617_public_onslaught.sql#L18) [Upgrade lock guard](../../../drizzle/20261220023421_powerful_magdalene.sql#L20)

The PostgreSQL path in the shared migration repository now calls Drizzle directly with the existing journal location. This exposes the driver's SQLSTATE instead of relying on CLI output. Each boot logs up to five attempts. A lock conflict (`55P03`) or deadlock (`40P01`) triggers a fresh transaction after 250 ms, 500 ms, 1 s, or 2 s. The fifth failure or any other error returns a failure immediately. The runner also has a 60-second server-side statement timeout. For a single held graph lock, the retry budget is about 19 seconds plus database and process overhead. A successful retry resumes the same boot. [Migration runner](../../../src/vibe/database/migrate/repository.ts#L167)

If the attempts run out, `vibe start` returns the migration failure before starting the renderer, HTTP listener, or task runner. The CLI exits nonzero and the supervisor may start a fresh child. The S1 installer checks the candidate's local HTTP and edge readiness. If the container exits or the candidate runs out of health probes, the installer retags and recreates the previous image if rollback is enabled and an image is available. It then verifies the previous image and exits with status 1. S2's driver uses the equivalent health and rollback flow. On an S1 failure, image-push stops before rolling S2. It rejoins S1 only after the DB-backed local readiness probe passes, otherwise S1 stays drained and S2 keeps serving. The deploy journal records the result as blocked with `rollFailed`. A failed attempt leaves the database ready for retry once the blocker clears. An image rollback after a committed migration follows section 4. [Boot gate](../../../src/vibe/platforms/web/start/repository.ts#L1830) [CLI exit](../../../src/vibe/platforms/cli/runtime/debug.ts#L538) [Supervisor](../../../src/vibe/platforms/web/start/repository.ts#L540) [S1 installer](../../../scripts/install-docker.sh#L179) [S2 installer](../../../scripts/deploy-ha-node.sh#L102) [Failed-node handling](../../../src/vibe/tooling/image-push/repository.ts#L1784) [Ops deploy journal](../../../src/vibe/tooling/ops/deploy/repository.ts#L266)

### Atlas contention proof

Each case used a disposable database in the Atlas PostgreSQL container with 643,013 synthetic leads. Eight concurrent loops inserted leads before, during, and after lock admission. A separate open write forced the first attempt to hit the timeout. The test invoked the real migration repository used by app boot and checked the queue table, triggers and journal afterward. Times include test-process startup and database round trips.

| Scenario | Attempts | Elapsed | Writer commits | Slowest loop insert |
| --- | ---: | ---: | ---: | ---: |
| Both files pending, held writer for 4.3 s | 2 | 4.36 s | 317 | 2.92 s |
| Follow-up only, held writer for 4.3 s | 2 | 4.32 s | 272 | 3.01 s |
| Both files pending, held writer beyond retry budget | 5 | 19.11 s | 2,289 | 3.01 s |

The two successful cases installed the queue and all five triggers and recorded exactly the pending journal entries. The exhausted case exited nonzero with the baseline journal only, zero guest-pool triggers, and no guest-pool membership or queue table. A second run reproduced exhaustion, then successfully applied both files to the same database on the first attempt after the blocker cleared. Recovery took 54 ms inside the runner and 199 ms including process startup. All 13 targeted tests and the scoped `vibe check --extensive` passed. The HA release-driver regression also passed its healthy-roll and rollback cases using mocked Docker and network commands. No production rollout was run.

## 4. Image rollback

An image rollback leaves the database triggers in place. The original deployed trigger would have kept taking the global lock even with old code. With the follow-up applied, the surviving triggers create private singleton rows and append events, with no cross-component transaction lock on writes. A pre-materialization image uses the live graph, so the queue and cache do not change its membership, grants or anti-farming results. If the old image does not run the maintenance worker, cache writes and queue growth still cost storage and WAL until the fixed runner returns.

Use an image from before guest materialization as the rollback target. An intermediate materialized image without the pending-change read check can trust a stale clean flag. Keep the triggers enabled through rollback so the corrected worker can process all intervening graph changes on roll-forward. If the rollback restarts a PL/v8-capable server, confirm its credit-balance function deployment completed alongside the image rollback. [DB function startup deployment](../../../src/vibe/database/db-functions/deploy.ts#L34)

## Verification

The clean export passed scoped `vibe check --extensive` with zero lint, TypeScript or client-bundle issues. All 14 targeted tests passed, including live-walk parity through merges, splits and ownership changes, the Atlas-compatible migration sequence, and the balance read before and after backfill. The shared workspace check found an unrelated diagnostic in uncommitted usage-policy work. The clean export isolated that work from the gate. All database benchmarking used an isolated Atlas schema.
