import { expect, test } from "bun:test";
import { z } from "zod";

import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { scopedTranslation } from "next-vibe/core/i18n/shared";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import {
  AnalyticsGranularity,
  AnalyticsRange,
} from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import type { SenseMetricDescriptor } from "../contracts/schema";
import { senseSeriesFromLegacyPoints } from "./legacy-series";
import { readSenseMetric } from "./metric";
import {
  senseBucketInterval,
  senseDelta,
  senseQueryFromAnalyticsWindow,
} from "./window";

const win = resolveAnalyticsWindow({
  range: AnalyticsRange.CUSTOM,
  from: "2026-11-25",
  to: "2026-11-27",
  granularity: AnalyticsGranularity.WEEK,
});

test("clips a shortened week drill to the original half-open window", () => {
  const query = senseQueryFromAnalyticsWindow(win);
  expect(query.range).toEqual({
    from: "2026-11-25T00:00:00.000Z",
    to: "2026-11-28T00:00:00.000Z",
  });
  expect(query.comparison).toEqual({
    kind: "period",
    range: { from: "2026-11-22T00:00:00.000Z", to: "2026-11-25T00:00:00.000Z" },
  });
  expect(senseBucketInterval(win, "2026-11-23")).toEqual(query.range);
  expect(senseBucketInterval(win, "2026-11-16")).toBeNull();
  expect(senseDelta(9, 0)).toEqual({ absolute: 9, relative: null });
});

test("legacy points respect the upper bound and leave gaps empty", () => {
  const query = senseQueryFromAnalyticsWindow(win);
  const result = senseSeriesFromLegacyPoints(
    [
      { timestamp: new Date("2026-11-26T00:00:00Z"), value: 4 },
      { timestamp: new Date("2026-11-28T00:00:00Z"), value: 1 },
      { timestamp: new Date("2026-11-25T00:00:00Z"), value: 0 },
      { timestamp: new Date("2026-11-26T00:00:00Z"), value: 5 },
    ],
    query.range,
  );
  expect(result.points.map(({ value }) => value)).toEqual([0, 5]);
});

test("metric reads reauthorize scope and reject unknown filter operators before dispatch", async () => {
  const { t } = scopedTranslation.scopedT("en-US");
  const invalid = () =>
    fail({
      message: t("errorTypes.validation_error"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  const errors = {
    forbidden: () =>
      fail({
        message: t("errorTypes.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
    invalid,
    invalidResult: invalid,
  };
  const id = "00000000-0000-4000-8000-000000000001";
  const user = {
    id,
    leadId: id,
    roles: [UserRole.ADMIN],
    isPublic: false as const,
  };
  const descriptor: SenseMetricDescriptor = {
    id: "demo.count",
    owner: "demo",
    version: 1,
    capability: "pure-read",
    grain: "event",
    timeBasis: "occurredAt",
    aggregation: "sum",
    unit: { kind: "count" },
    dimensions: [],
    views: ["scalar"],
    maxDays: 30,
  };
  let reads = 0;
  let allowed = true;
  const query = senseQueryFromAnalyticsWindow(win);
  const metric = {
    descriptor,
    input: z.number(),
    result: z.number(),
    canRead: () => allowed,
    read: (value: number) => {
      reads++;
      return Promise.resolve(success(value));
    },
  };
  const actor = { user, platform: Platform.CLI };
  expect(await readSenseMetric(metric, actor, query, 3, errors)).toMatchObject({
    success: true,
    data: 3,
  });
  expect(
    await readSenseMetric(
      metric,
      actor,
      {
        ...query,
        filters: [{ column: "secret", operator: "equals", value: "invalid" }],
      },
      3,
      errors,
    ),
  ).toMatchObject({ success: false });
  allowed = false;
  expect(await readSenseMetric(metric, actor, query, 3, errors)).toMatchObject({
    success: false,
  });
  expect(reads).toBe(1);
});
