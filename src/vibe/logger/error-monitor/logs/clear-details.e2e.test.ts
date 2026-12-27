/**
 * E2E: an admin removes the stored details of one error group.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { randomUUID } from "node:crypto";

import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { errorLogs } from "../db";
import { scopedTranslation } from "./i18n";

describe("Clear stored details of an error group on Atlas", () => {
  const e2e = useE2E("logger/clear-details");

  e2e.it("asks first, then clears only the open group", async (fixture) => {
    const locale = "en-US";
    const { cleanup, page } = fixture;
    const { t } = scopedTranslation.scopedT(locale);
    const run = randomUUID().slice(0, 8);
    const secret = `Stored text ${run}`;
    const message = `Sample stored details ${run}`;
    const named = randomUUID();
    const sibling = randomUUID();
    cleanup(async () => {
      await db
        .delete(errorLogs)
        .where(inArray(errorLogs.fingerprint, [named, sibling]));
    });
    await db.insert(errorLogs).values(
      [named, sibling].map((fingerprint) => ({
        fingerprint,
        message,
        level: "error" as const,
        occurrences: 4,
        metadata: [{ note: secret }],
        stackTrace: `Error: ${secret}`,
        recentEvidence: [],
      })),
    );
    const stored = async (
      fingerprint: string,
    ): Promise<typeof errorLogs.$inferSelect | undefined> =>
      (
        await db
          .select()
          .from(errorLogs)
          .where(inArray(errorLogs.fingerprint, [fingerprint]))
      )[0];

    await authAtlas(fixture, await resolveTestAdminUser());
    await fixture.goto(
      `/tools/error-logs?arg.fingerprint=${encodeURIComponent(named)}`,
      locale,
    );
    const open = page.getByRole("button", {
      name: t("widget.detail.clearDetails"),
      exact: true,
    });
    await open.waitFor({ timeout: 60_000 });
    expect(await page.getByText(secret).count()).toBeGreaterThan(0);

    await open.click();
    await page
      .getByText(t("widget.detail.clearWarning", { fingerprint: named }), {
        exact: true,
      })
      .waitFor();

    // Leaving the question changes nothing.
    await page
      .getByRole("button", {
        name: t("widget.detail.cancelNote"),
        exact: true,
      })
      .click();
    expect((await stored(named))?.stackTrace).toContain(secret);

    await open.click();
    await page
      .getByRole("button", {
        name: t("widget.detail.clearConfirm"),
        exact: true,
      })
      .click();
    await page.getByText(/^Details cleared on /).waitFor({ timeout: 30_000 });
    expect(await page.getByText(secret).count()).toBe(0);

    const cleared = await stored(named);
    expect(JSON.stringify(cleared)).not.toContain(secret);
    expect(cleared).toMatchObject({
      message,
      occurrences: 4,
      resolved: false,
      stackTrace: null,
    });
    expect((await stored(sibling))?.stackTrace).toContain(secret);
  });
});
