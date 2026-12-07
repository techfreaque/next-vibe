import { describe, expect, test } from "bun:test";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { serializeWindow } from "next-vibe/unified-ui/analytics/window";

import {
  ACQUISITION_RULES_CHECKED,
  computeTrafficConversionBridge,
  evaluateAcquisitionSignals,
  rankSourceContributions,
  resolveCompleteLeadWindow,
  windowLengthDays,
} from "./analysis";

describe("resolveCompleteLeadWindow", () => {
  test("defaults to 7 complete days ending yesterday UTC, weekday aligned", () => {
    const now = new Date("2026-12-07T14:00:00.000Z"); // Monday
    const win = resolveCompleteLeadWindow({}, now);
    expect(serializeWindow(win)).toEqual({
      from: "2026-11-30", // Monday
      to: "2026-12-06", // Sunday
      previousFrom: "2026-11-23", // Monday
      previousTo: "2026-11-29", // Sunday
      bucket: "day",
    });
    expect(win.buckets).toHaveLength(7);
  });

  test("preserves exact custom bounds including today", () => {
    const now = new Date("2026-12-07T14:00:00.000Z");
    const win = resolveCompleteLeadWindow(
      { range: AnalyticsRange.CUSTOM, from: "2026-11-28", to: "2026-11-30" },
      now,
    );
    expect(serializeWindow(win)).toEqual({
      from: "2026-11-28",
      to: "2026-11-30",
      previousFrom: "2026-11-25",
      previousTo: "2026-11-27",
      bucket: "day",
    });
  });
});

describe("computeTrafficConversionBridge", () => {
  test("decomposes signup change with exact arithmetic identity", () => {
    // DESIGN.md §3 reference example: 268 + 287 - 143 = 412
    const bridge = computeTrafficConversionBridge({
      priorVisits: 19_950,
      currentVisits: 41_280,
      priorSignups: 268,
      currentSignups: 412,
      comparableVisits: true,
    });
    expect(bridge.kind).toBe("ready");
    if (bridge.kind !== "ready") {
      return;
    }
    expect(
      bridge.priorSignups + bridge.trafficEffect + bridge.conversionEffect,
    ).toBe(bridge.currentSignups);
    expect(bridge.trafficEffect).toBe(287);
    expect(bridge.conversionEffect).toBe(-143);
    expect(bridge.totalDelta).toBe(144);
  });

  test("handles zero visits and missing visit coverage without NaN", () => {
    expect(
      computeTrafficConversionBridge({
        priorVisits: 0,
        currentVisits: 100,
        priorSignups: 0,
        currentSignups: 5,
        comparableVisits: true,
      }),
    ).toEqual({ kind: "unavailable", reason: "zeroVisits" });

    expect(
      computeTrafficConversionBridge({
        priorVisits: 500,
        currentVisits: 600,
        priorSignups: 10,
        currentSignups: 12,
        comparableVisits: false,
      }),
    ).toEqual({ kind: "unavailable", reason: "coverage" });
  });
});

describe("rankSourceContributions & evaluateAcquisitionSignals", () => {
  test("ranks sources by absolute signup delta and triggers all 5 deterministic rules", () => {
    const sources = [
      {
        key: "MoeMoe",
        humanVisits: 9800,
        signups: 38,
        previousSignups: 4,
        payers: 0,
        previousPayers: 0,
        revenueUsd: 0,
        isCreatorOrCampaign: true,
      },
      {
        key: "ChatGPT",
        humanVisits: 2950,
        signups: 61,
        previousSignups: 31,
        payers: 5,
        previousPayers: 2,
        revenueUsd: 64,
        isCreatorOrCampaign: false,
      },
      {
        key: "Reddit",
        humanVisits: 2100,
        signups: 22,
        previousSignups: 25,
        payers: 1,
        previousPayers: 1,
        revenueUsd: 8,
        isCreatorOrCampaign: false,
      },
      {
        key: "HackerNews",
        humanVisits: 800,
        signups: 14,
        previousSignups: 0,
        payers: 1,
        previousPayers: 0,
        revenueUsd: 16,
        isCreatorOrCampaign: false,
      },
    ];
    const ranked = rankSourceContributions(sources);
    expect(ranked[0]?.key).toBe("MoeMoe");
    expect(ranked[0]?.delta).toBe(34);
    expect(ranked[1]?.key).toBe("ChatGPT");
    expect(ranked[1]?.delta).toBe(30);

    const { rulesChecked, signals } = evaluateAcquisitionSignals({
      sources,
      attributionCoverage: {
        totalSignups: 412,
        unknownSignups: 168,
        knownShare: 244 / 412,
        unknownShare: 168 / 412,
      },
      windowDays: windowLengthDays("2026-11-30", "2026-12-06"),
    });
    expect(rulesChecked).toBe(ACQUISITION_RULES_CHECKED);
    const kinds = new Set(signals.map((s) => s.kind));
    expect(kinds).toEqual(
      new Set([
        "creator_no_payers",
        "source_surge",
        "source_drop",
        "new_source",
        "low_coverage",
      ]),
    );
  });

  test("returns zero signals cleanly on small datasets", () => {
    const result = evaluateAcquisitionSignals({
      sources: [
        {
          key: "direct",
          humanVisits: 20,
          signups: 3,
          previousSignups: 2,
          payers: 1,
          previousPayers: 0,
          revenueUsd: 10,
          isCreatorOrCampaign: false,
        },
      ],
      attributionCoverage: {
        totalSignups: 3,
        unknownSignups: 0,
        knownShare: 1,
        unknownShare: 0,
      },
      windowDays: 7,
    });
    expect(result.rulesChecked).toBe(5);
    expect(result.signals).toEqual([]);
  });
});
