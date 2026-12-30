import { eq } from "drizzle-orm";
import { platformKv } from "next-vibe/agent/cortex/db";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, test } from "vitest";

import { INDEXNOW_KV_KEY } from "../indexnow/constants";
import { scopedTranslation } from "./i18n";
import { PublishingSummaryRepository } from "./repository";

test("publishing blocks match the legacy snapshot and preserve zero versus missing", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = { user: await resolveTestAdminUser(), locale: defaultLocale };
  const [previous] = await db.select().from(platformKv).where(eq(platformKv.key, INDEXNOW_KV_KEY));
  const clear = (): Promise<void> =>
    db.delete(platformKv).where(eq(platformKv.key, INDEXNOW_KV_KEY)).then(() => undefined);
  try {
    await clear();
    const empty = await PublishingSummaryRepository.open({ figures: ["savedUrls"] }, actor, logger, t);
    expect(empty).toMatchObject({
      success: true,
      data: { savedUrls: { current: { value: null, state: "missing" } } },
    });
    await db.insert(platformKv).values({
      key: INDEXNOW_KV_KEY,
      value: JSON.stringify(["0000000000000001", "0000000000000001", "0000000000000002"]),
    });
    const report = await PublishingSummaryRepository.open({}, actor, logger, t);
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    const { summary, view } = report.data;
    expect(view?.blocks.map(({ id, result }) => [
      id,
      result?.kind === "scalar" ? result.current.value : null,
    ])).toEqual(summary.kpis.map(({ label, value }) => [label, value]));
    expect(view?.blocks[0]?.result?.link?.tool).toBe("forum-threads");
    expect(view?.blocks[1]?.result).toMatchObject({ current: { value: 2, state: "ready" } });
  } finally {
    await clear();
    if (previous) {
      await db.insert(platformKv).values(previous);
    }
  }
});
