import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, test } from "vitest";

import { scopedTranslation } from "../i18n";
import { openWatchdogDashboard } from "./repository";

test("watchdog figures match the daily budget and the three operational queues", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = { user: await resolveTestAdminUser(), locale: defaultLocale };
  const report = await openWatchdogDashboard({}, actor, logger, t);
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  const { view, daySpent, dayCap, running, incidents, failures } = report.data;
  expect(view?.blocks.map(({ result }) =>
    result?.kind === "scalar" ? result.current.value : null,
  )).toEqual([daySpent, dayCap, running.length, incidents.length, failures.length]);
});
