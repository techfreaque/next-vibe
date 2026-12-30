import { eq } from "drizzle-orm";
import { expect, test } from "vitest";

import { defaultLocale } from "../../../core/i18n/core/config";
import { db } from "../../../database";
import { createEndpointLogger } from "../../../logger/server";
import { resolveTestAdminUser } from "../../../tooling/testing/testing-suite/resolve-test-user";
import { PulseExecutionStatus, PulseHealthStatus } from "../../enum";
import { pulseExecutions } from "../db";
import { scopedTranslation } from "./i18n";
import { PulseHistoryRepository } from "./repository";

test("pulse history figures cover the filtered register independent of its page", async () => {
  const pulseId = crypto.randomUUID();
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = { user: await resolveTestAdminUser(), locale: defaultLocale };
  const make = (date: string, durationMs: number, status: typeof PulseExecutionStatus.SUCCESS | typeof PulseExecutionStatus.FAILURE): typeof pulseExecutions.$inferInsert => ({
    pulseId, executionId: crypto.randomUUID(), startedAt: new Date(date),
    healthStatus: PulseHealthStatus.HEALTHY, durationMs, status,
  });
  await db.insert(pulseExecutions).values([
    make("2031-02-01T06:00:00Z", 200, PulseExecutionStatus.SUCCESS),
    make("2031-02-02T06:00:00Z", 400, PulseExecutionStatus.FAILURE),
    make("2031-02-03T06:00:00Z", 900, PulseExecutionStatus.SUCCESS),
  ]);
  try {
    const report = await PulseHistoryRepository.open(
      { startDate: new Date("2031-02-01"), endDate: new Date("2031-02-03"), limit: 1 },
      actor, logger, t,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    expect(report.data.executions).toHaveLength(1);
    expect(report.data.hasMore).toBe(true);
    expect(report.data.view?.blocks.map(({ result }) =>
      result?.kind === "scalar" ? result.current.value : null,
    )).toEqual([2, 1, 1, 0.5, 300]);
  } finally {
    await db.delete(pulseExecutions).where(eq(pulseExecutions.pulseId, pulseId));
  }
});
