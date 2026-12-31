/**
 * E2E: "Export CSV" on the credit history tab downloads the customer's own
 * ledger; a forged admin target never leaks another account's rows.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { readFile } from "node:fs/promises";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_LOCALE,
} from "next-vibe/tooling/testing/e2e/config";
import { recordPage } from "next-vibe/tooling/testing/e2e/coverage";
import { e2eEndpointId } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as creditsScoped } from "../../i18n";
import { CreditRepository } from "../../repository";
import { CSV_BOM } from "./csv";
import exportEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = exportEndpoints.GET;
const HISTORY_PAGE = "/subscription/history";
const GRANT = 43;
const VICTIM_GRANT = 47;
const creditsT = creditsScoped.scopedT(defaultLocale).t;
const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);

describe("E2E: credit history CSV export", () => {
  const e2e = useE2E("credits/history/export");

  e2e.it(
    "downloads the customer's own ledger from the history tab",
    async ({ goto, page, loginAs, uniqueEmail, cleanup }) => {
      const created = await createTestUser(uniqueEmail("credit-export"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      cleanup(() => deleteTestUser(user.id));
      const granted = await CreditRepository.addUserCredits(
        user.id,
        GRANT,
        "permanent",
        logger,
        creditsT,
      );
      expect(granted.success, JSON.stringify(granted)).toBe(true);
      await loginAs(user);

      await goto(HISTORY_PAGE);
      await page
        .locator("[data-hydrated]")
        .getByRole("button", { name: t("get.widget.button") })
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      recordPage(e2eEndpointId(endpoint), HISTORY_PAGE);

      const button = page.getByRole("button", { name: t("get.widget.button") });
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        button.click(),
      ]);
      expect(download.suggestedFilename()).toMatch(
        /^credit-history-\d{4}-\d{2}-\d{2}\.csv$/,
      );
      const path = await download.path();
      const csv = await readFile(path, "utf8");
      const lines = csv.replace(CSV_BOM, "").split("\r\n");
      const timeZone = await page.evaluate(
        () => Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
      expect(lines[0]).toBe(
        [
          t("get.csv.date", { zone: timeZone }),
          t("get.csv.type"),
          t("get.csv.detail"),
          t("get.csv.amount"),
          t("get.csv.balanceAfter"),
          t("get.csv.messageId"),
        ].join(","),
      );
      expect(lines.some((line) => line.includes(`,${String(GRANT)},`))).toBe(
        true,
      );
    },
  );

  e2e.it(
    "ignores a forged admin target from a customer",
    async ({ page, goto, loginAs, uniqueEmail, cleanup }) => {
      const created = await createTestUser(uniqueEmail("credit-export-snoop"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      cleanup(() => deleteTestUser(created.data.user.id));
      await loginAs(created.data.user);

      const victim = await createTestUser(uniqueEmail("credit-export-victim"));
      expect(victim.success).toBe(true);
      if (!victim.success) {
        return;
      }
      cleanup(() => deleteTestUser(victim.data.user.id));
      await CreditRepository.addUserCredits(
        victim.data.user.id,
        VICTIM_GRANT,
        "permanent",
        logger,
        creditsT,
      );

      await goto(HISTORY_PAGE);
      const query = new URLSearchParams({
        targetUserId: victim.data.user.id,
      });
      const res = await page.goto(
        `/api/${E2E_LOCALE}/${endpoint.path.join("/")}?${query.toString()}`,
      );
      expect(res, "API call produced no response").not.toBeNull();
      if (!res) {
        return;
      }
      const body = (await res.json()) as ResponseType<
        typeof endpoint.types.ResponseOutput
      >;
      expect(body.success, JSON.stringify(body)).toBe(true);
      if (!body.success) {
        return;
      }
      expect(body.data.csv.includes(`,${String(VICTIM_GRANT)},`)).toBe(false);
    },
  );
});
