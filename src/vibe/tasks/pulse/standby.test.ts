import { expect, it, mock, spyOn, test } from "bun:test";
import { inArray, like, sql } from "drizzle-orm";

import { defaultLocale } from "../../core/i18n/core/config";
import { success } from "../../core/route/response.schema";
import { db, isPglite } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import * as drain from "../../platforms/web/drain";
import * as drainReferee from "../../platforms/web/drain-referee";
import { cronTaskExecutions, cronTasks } from "../cron/db";
import { STANDBY_TRIGGER } from "../cron/history/constants";
import { CronTaskPriority, CronTaskStatus, TaskCategory } from "../enum";
import { UnifiedTaskRunnerRepository } from "../unified-runner/repository";
import type { TaskRunner } from "../unified-runner/types";
import { standbyOverdueMs } from "./task-runner";

/**
 * Two processes share one PostgreSQL database, as the main and the standby
 * node do. PGlite is a single process and cannot show a double claim.
 */
const NODE = process.env["VIBE_TEST_STANDBY_NODE"];
const RUN =
  process.env["VIBE_TEST_STANDBY_RUN"] ?? crypto.randomUUID().slice(0, 8);
const PREFIX = `standby-proof-${RUN}-`;
const ROUTE = "geo-ip-update";
const TASKS = 12;
const ROUNDS = 60;
const MAIN_INTERVAL_MS = 3 * 60_000;
const logger = createEndpointLogger(false, defaultLocale);

/** What the parent prepares in every round. */
const situations = [
  "both-late",
  "main-on-time",
  "main-gone",
  "main-draining",
  "main-draining-on-time",
] as const;
type Situation = (typeof situations)[number];
const situationOf = (round: number): Situation =>
  situations[round % situations.length] ?? "both-late";
/** A minute schedule is due once per minute; its last run lies this far back. */
const lastRunAgoMs: Record<Situation, number> = {
  "both-late": 20 * 60_000,
  "main-on-time": MAIN_INTERVAL_MS,
  "main-gone": standbyOverdueMs(MAIN_INTERVAL_MS) + 90_000,
  "main-draining": standbyOverdueMs(MAIN_INTERVAL_MS) + 90_000,
  "main-draining-on-time": 90_000,
};

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

async function until(done: () => Promise<boolean>): Promise<void> {
  while (!(await done())) {
    await wait(2);
  }
}

/** Both processes meet here, so their pulses start in the same milliseconds. */
async function arrive(name: string, count: number): Promise<void> {
  await db.execute(
    sql`INSERT INTO standby_proof_arrivals VALUES (${`${RUN}:${name}`}, ${NODE ?? "parent"})`,
  );
  await until(async () => {
    const { rows } = await db.execute<{ n: number }>(
      sql`SELECT count(*)::int AS n FROM standby_proof_arrivals WHERE name = ${`${RUN}:${name}`}`,
    );
    return (rows[0]?.n ?? 0) >= count;
  });
}

if (NODE) {
  const admin: JwtPrivatePayloadType = {
    id: "00000000-0000-4000-8000-000000000001",
    leadId: "00000000-0000-4000-8000-000000000002",
    isPublic: false,
    roles: [UserPermissionRole.ADMIN],
  };
  void mock.module("../../identity/auth/repository", () => ({
    AuthRepository: { authenticateUserByEmail: async () => success(admin) },
  }));
  void mock.module("../cron/resolve-task-user", () => ({
    resolveTaskOwnerUser: async () => ({ user: admin, locale: defaultLocale }),
  }));
  let round = 0;
  void mock.module("@/generated/routes/handlers", () => ({
    getRouteHandler:
      async () =>
      async ({ cronTaskId }: { cronTaskId: string }) => {
        if (cronTaskId.startsWith(PREFIX)) {
          await db.execute(
            sql`INSERT INTO standby_proof_runs VALUES (${RUN}, ${round}, ${cronTaskId}, ${NODE})`,
          );
          await wait(Math.random() * 15);
        }
        return success({ ran: true });
      },
  }));

  test("node", async () => {
    const { PulseHealthRepository } = await import("./repository");
    const drainRequested = spyOn(
      drain,
      "isDrainRequested",
    ).mockImplementation(
      () =>
        NODE === "main" && situationOf(round).startsWith("main-draining"),
    );
    const mainDrains = spyOn(
      drainReferee,
      "peerDrainedWithin",
    ).mockImplementation(
      async () => situationOf(round) === "main-draining-on-time",
    );
    try {
      for (round = 0; round < ROUNDS; round++) {
        await arrive(`ready-${round}`, 3);
        if (NODE === "standby" || situationOf(round) !== "main-gone") {
          await wait(Math.random() * 8);
          const pulse = await PulseHealthRepository.executePulse(
            {
              taskNames: [ROUTE],
              overdueMs:
                NODE === "standby"
                  ? standbyOverdueMs(MAIN_INTERVAL_MS)
                  : undefined,
              systemLocale: defaultLocale,
            },
            logger,
            defaultLocale,
          );
          expect(pulse.success).toBe(true);
        }
        await arrive(`done-${round}`, 3);
      }
    } finally {
      drainRequested.mockRestore();
      mainDrains.mockRestore();
    }
  }, 240_000);
} else {
  it.skipIf(isPglite)(
    "runs every due task exactly once with two nodes on one database",
    async () => {
      await db.execute(
        sql`CREATE TABLE IF NOT EXISTS standby_proof_arrivals (name text, node text)`,
      );
      await db.execute(
        sql`CREATE TABLE IF NOT EXISTS standby_proof_runs (run text, round int, task text, node text)`,
      );
      const ids = Array.from({ length: TASKS }, (...[, i]) => `${PREFIX}${i}`);
      await db.insert(cronTasks).values(
        ids.map((id) => ({
          id,
          shortId: id,
          routeId: ROUTE,
          displayName: id,
          schedule: "* * * * *",
          category: TaskCategory.MONITORING,
          priority: CronTaskPriority.LOW,
          enabled: false,
          createdAt: new Date(Date.now() - 60 * 60_000),
        })),
      );
      const children = ["main", "standby"].map((node) =>
        Bun.spawn(
          [
            process.execPath,
            "--no-env-file",
            "test",
            "--isolate",
            import.meta.path,
          ],
          {
            env: {
              ...process.env,
              HA_NODE: node === "main" ? "s1" : "s2",
              VIBE_TEST_STANDBY_NODE: node,
              VIBE_TEST_STANDBY_RUN: RUN,
            },
            stdout: "pipe",
            stderr: "pipe",
          },
        ),
      );
      const failed = Promise.race(
        children.map(async (child) => {
          const [exit, stderr] = await Promise.all([
            child.exited,
            new Response(child.stderr).text(),
          ]);
          if (exit !== 0) {
            expect(exit, stderr).toBe(0);
          }
          return await new Promise<never>(() => undefined);
        }),
      );
      const wins = { main: 0, standby: 0 };
      const rounds = async (): Promise<void> => {
        for (let round = 0; round < ROUNDS; round++) {
          const situation = situationOf(round);
          await db
            .update(cronTasks)
            .set({
              enabled: true,
              lastExecutedAt: new Date(Date.now() - lastRunAgoMs[situation]),
              lastExecutionStatus: CronTaskStatus.COMPLETED,
            })
            .where(inArray(cronTasks.id, ids));
          await arrive(`ready-${round}`, 3);
          await arrive(`done-${round}`, 3);

          const { rows } = await db.execute<{ task: string; node: string }>(
            sql`SELECT task, node FROM standby_proof_runs WHERE run = ${RUN} AND round = ${round}`,
          );
          expect(rows.map(({ task }) => task).toSorted()).toEqual(
            ids.toSorted(),
          );
          const history = await db.select({
            task: cronTaskExecutions.taskId,
            node: cronTaskExecutions.executedByInstance,
            status: cronTaskExecutions.status,
            trigger: cronTaskExecutions.triggeredBy,
            slot: cronTaskExecutions.scheduledAt,
          }).from(cronTaskExecutions).where(inArray(cronTaskExecutions.taskId, ids));
          expect(history).toHaveLength(TASKS);
          expect(history).toEqual(expect.arrayContaining(rows.map(({ task, node }) => ({
            task,
            node: node === "standby" ? "s2" : "s1",
            status: CronTaskStatus.COMPLETED,
            trigger: node === "standby" ? STANDBY_TRIGGER : "pulse",
            slot: expect.any(Date),
          }))));
          const byStandby = rows.filter(
            ({ node }) => node === "standby",
          ).length;
          if (situation === "main-on-time") {
            expect(byStandby).toBe(0);
          } else if (situation !== "both-late") {
            expect(byStandby).toBe(TASKS);
          } else {
            wins.standby += byStandby;
            wins.main += TASKS - byStandby;
          }
        }
      };
      try {
        await Promise.race([rounds(), failed]);
        // Both nodes won claims, so the rounds were real races.
        expect(wins.main).toBeGreaterThan(0);
        expect(wins.standby).toBeGreaterThan(0);
      } finally {
        for (const child of children) {
          child.kill();
        }
        await Promise.all(children.map(({ exited }) => exited));
        await db
          .delete(cronTaskExecutions)
          .where(like(cronTaskExecutions.taskId, `${PREFIX}%`));
        await db.delete(cronTasks).where(like(cronTasks.id, `${PREFIX}%`));
        await db.execute(sql`DROP TABLE standby_proof_arrivals`);
        await db.execute(sql`DROP TABLE standby_proof_runs`);
      }
    },
    300_000,
  );

  it("starts only runners that cover for the main node on standby", () => {
    const started: string[] = [];
    const runner = (name: string, onStandby?: true): TaskRunner<string> => ({
      type: "task-runner",
      name,
      description: name,
      category: TaskCategory.SYSTEM,
      enabled: true,
      onStandby,
      run({ standby }) {
        started.push(`${name}:${standby}`);
      },
    });
    const start = (): void => {
      const stop = new AbortController();
      UnifiedTaskRunnerRepository.start(
        [runner("main-only"), runner("covers", true)],
        stop.signal,
        defaultLocale,
        logger,
        false,
      );
      stop.abort();
    };
    try {
      UnifiedTaskRunnerRepository.standby = true;
      start();
      expect(started).toEqual(["covers:true"]);
      UnifiedTaskRunnerRepository.standby = false;
      start();
      expect(started.slice(1)).toEqual(["main-only:false", "covers:false"]);
    } finally {
      UnifiedTaskRunnerRepository.standby = false;
    }
  });
}
