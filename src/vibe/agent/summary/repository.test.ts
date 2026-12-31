import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, test } from "vitest";

import { scopedTranslation } from "./i18n";
import { openAiSummary } from "./repository";

test("AI overview keeps its catalog and moderation figures and compares equal-length periods", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = { user: await resolveTestAdminUser(), locale: defaultLocale };
  const range = { from: new Date("2026-12-01T00:00:00Z"), to: new Date("2026-12-08T00:00:00Z") };
  const report = await openAiSummary({ range }, actor, logger, t);
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  expect(report.data.summary.from).toBe("2026-12-01");
  expect(report.data.summary.to).toBe("2026-12-07");
  const blocks = report.data.view?.blocks;
  expect(blocks?.[0]?.id).toBe("attention");
  expect(blocks?.[0]?.result).toMatchObject({ kind: "status" });
  expect(blocks?.find(({ id }) => id === "moderation")?.result?.link?.tool).toBe("chat-moderation");
  // Usage and cost come from the ledger's own figures, not from a second count.
  expect(blocks?.find(({ id }) => id === "byModel")?.source.tool).toBe("credit-figures");
  const own = new Set(["models", "providers", "skills", "conversations"]);
  for (const { id, result } of blocks?.filter((block) => own.has(block.id)) ?? []) {
    const metric = report.data.summary.kpis.find(({ label }) => label === id);
    expect(result).toMatchObject({
      kind: "scalar",
      current: { value: metric?.value },
      baseline: metric?.previous === undefined ? null : { value: metric.previous },
    });
  }
});
