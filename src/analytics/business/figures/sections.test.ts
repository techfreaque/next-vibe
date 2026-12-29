/** Reads only the reports a figure needs, one at a time, and shares a load. */
import { describe, expect, it, mock } from "bun:test";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { scopedTranslation } from "../overview/i18n";
import type { BusinessSection } from "./sections";

let running = 0;
let peak = 0;
let broken: BusinessSection | undefined;
const order: BusinessSection[] = [];

async function tracked(
  name: BusinessSection,
): Promise<ResponseType<Record<string, never>>> {
  running++;
  peak = Math.max(peak, running);
  order.push(name);
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 5);
  });
  running--;
  return broken === name
    ? fail({
        message: scopedTranslation
          .scopedT("en-GLOBAL")
          .t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      })
    : success({});
}

void mock.module("@/leads/analytics/overview", () => ({
  getAcquisitionOverview: () => tracked("acquisition"),
}));
void mock.module("@/referral/analytics/overview", () => ({
  getReferralOverview: () => tracked("referral"),
}));
void mock.module("@/payment/analytics/overview", () => ({
  getMoneyOverview: () => tracked("money"),
}));
void mock.module("next-vibe/logger/error-monitor/overview", () => ({
  getOpsOverview: () => tracked("ops"),
}));

const ALL = ["acquisition", "referral", "money", "ops"] as const;

async function read(
  wanted: readonly BusinessSection[],
  day: string,
): Promise<string[]> {
  const { loadSections } = await import("./sections");
  const sections = await loadSections(
    new Set(wanted),
    resolveAnalyticsWindow({
      range: AnalyticsRange.CUSTOM,
      from: day,
      to: day,
    }),
    createEndpointLogger(false, "en-GLOBAL"),
    "en-GLOBAL",
  );
  return Object.entries(sections).flatMap(([name, data]) =>
    data ? [name] : [],
  );
}

describe("business sections", () => {
  it("shares one sequential load across concurrent callers", async () => {
    const answers = await Promise.all([
      read(ALL, "2026-01-01"),
      read(ALL, "2026-01-01"),
    ]);
    expect(answers).toEqual([[...ALL], [...ALL]]);
    await read(ALL, "2026-01-01");
    expect(order).toEqual([...ALL]);
    expect(peak).toBe(1);
  });

  it("leaves the other reports alone", async () => {
    order.length = 0;
    expect(await read(["money"], "2026-01-02")).toEqual(["money"]);
    expect(order).toEqual(["money"]);
  });

  it("asks a failed report again and still answers the rest", async () => {
    order.length = 0;
    broken = "referral";
    expect(await read(ALL, "2026-01-03")).toEqual([
      "acquisition",
      "money",
      "ops",
    ]);
    broken = undefined;
    expect(await read(ALL, "2026-01-03")).toEqual([...ALL]);
    expect(order).toEqual([...ALL, "referral"]);
  });
});
