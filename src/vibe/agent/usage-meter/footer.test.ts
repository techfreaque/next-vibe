import { expect, it } from "bun:test";

import { usageFooterSources } from "./footer";
import { measureLocalUsage } from "./measurement";
import type { UsageMeterEntry } from "./schema";

function message(...entries: UsageMeterEntry[]) {
  return {
    metadata: { usageMeter: Object.fromEntries(entries.map((entry) => [entry.id, entry])) },
  };
}

it("groups receipts across a turn and counts each receipt once", () => {
  const measured = measureLocalUsage({
    source: { kind: "api-key", provider: "fixture" },
    provider: "fixture",
    providerModel: "sample",
    settlement: "completed-turn",
    listValue: { basis: "listed-tariff", usd: 0.03 },
  });
  const a: UsageMeterEntry = {
    ...measured,
    id: crypto.randomUUID(),
    cashCost: { basis: "reported", usd: 0.012 },
  };
  const b: UsageMeterEntry = {
    ...measured,
    id: crypto.randomUUID(),
    cashCost: { basis: "estimated", usd: 0.005 },
  };
  const groups = usageFooterSources([message(a), message(a, b)]);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({
    cashEstimated: true,
    cashKnown: true,
    valueUsd: 0.06,
    valueKnown: true,
  });
  expect(groups[0]?.cashUsd).toBeCloseTo(0.017, 6);
  const missing: UsageMeterEntry = {
    ...b,
    id: crypto.randomUUID(),
    cashCost: { basis: "unavailable" },
    listValue: { basis: "unavailable" },
  };
  expect(usageFooterSources([message(a, missing)])[0]).toMatchObject({
    cashKnown: false,
    valueKnown: false,
  });
});

it("shows a measured weekly account change without summing overlapping observations", () => {
  const before = {
    capturedAt: "2026-03-10T00:00:00Z",
    weekly: { usedPercent: 4.7, resetsAt: "2026-03-14T00:00:00Z" },
    fiveHour: null,
  };
  const after = {
    ...before,
    capturedAt: "2026-03-10T00:01:00Z",
    weekly: { ...before.weekly, usedPercent: 4.8 },
  };
  const measured = measureLocalUsage({
    source: { kind: "subscription", provider: "codex" },
    provider: "native-agent",
    providerModel: "codex:sample",
    settlement: "completed-turn",
    listValue: { basis: "listed-tariff", usd: 0.012 },
    quotaBefore: before,
    quotaAfter: after,
  });
  const a = { ...measured, id: crypto.randomUUID() };
  const b = { ...measured, id: crypto.randomUUID() };
  expect(usageFooterSources([message(a), message(a)])[0]).toMatchObject({
    cashUsd: 0,
    cashKnown: true,
    weeklyPercent: 0.1,
  });
  expect(usageFooterSources([message(a, b)])[0]?.weeklyPercent).toBeNull();
  expect(usageFooterSources([{ metadata: null }])).toEqual([]);
  const unmeasured: UsageMeterEntry = {
    ...measured,
    id: crypto.randomUUID(),
    evidence: { ...measured.evidence, quotaShare: null },
  };
  expect(usageFooterSources([message(unmeasured)])[0]?.observations).toBe(0);
});
