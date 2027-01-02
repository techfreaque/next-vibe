import { describe, expect, it } from "bun:test";

import { defaultLocale } from "../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../logger/server";
import { getCronQueueExecutionTime, isCronTaskDue } from "../../cron-formatter";

const logger = createEndpointLogger(false, defaultLocale);
const now = new Date("2026-11-19T09:07:00Z");
const recurring = {
  schedule: "0 * * * *",
  runOnce: false,
  lastExecutedAt: null,
  createdAt: new Date("2026-11-19T08:01:00Z"),
  repeatRule: null,
  scheduleValidFrom: new Date("2026-11-19T08:01:00Z"),
};

describe("cron queue schedule", () => {
  it("retains a missed run instead of jumping to the next future tick", () => {
    const lastExecutedAt = new Date("2026-11-19T08:02:00Z");
    const task = { ...recurring, lastExecutedAt };
    expect(isCronTaskDue(logger, task.schedule, now, lastExecutedAt)).toBe(true);
    expect(getCronQueueExecutionTime(task, now, logger)).toEqual(
      new Date("2026-11-19T09:00:00Z"),
    );
  });

  it("shows an unrun recurring task as ready even when created after a tick", () => {
    const task = {
      ...recurring,
      createdAt: new Date("2026-11-19T09:01:00Z"),
    };
    expect(isCronTaskDue(logger, task.schedule, now, null)).toBe(true);
    expect(getCronQueueExecutionTime(task, now, logger)).toEqual(now);
  });

  it("anchors an unrun one-shot schedule to creation in UTC", () => {
    const task = {
      ...recurring,
      runOnce: true,
      createdAt: new Date("2026-11-19T09:01:00Z"),
    };
    expect(isCronTaskDue(logger, task.schedule, now, null, task.createdAt)).toBe(
      false,
    );
    expect(getCronQueueExecutionTime(task, now, logger)).toEqual(
      new Date("2026-11-19T10:00:00Z"),
    );
  });

  it("keeps the original one-shot boundary after the dispatcher misses it", () => {
    const task = { ...recurring, runOnce: true };
    expect(isCronTaskDue(logger, task.schedule, now, null, task.createdAt)).toBe(
      true,
    );
    expect(getCronQueueExecutionTime(task, now, logger)).toEqual(
      new Date("2026-11-19T09:00:00Z"),
    );
  });

  it("keeps manually run tasks unscheduled", () => {
    expect(
      getCronQueueExecutionTime({ ...recurring, schedule: "manual" }, now, logger),
    ).toBeNull();
  });
});
