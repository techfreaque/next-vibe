/**
 * E2E: credit history tab (/subscription/history) for a signed-in customer.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { dayInTimeZone, previousDay } from "next-vibe/core/utils/time-zone";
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
import type { Page } from "playwright";
import { eq } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { db } from "next-vibe/database";
import { describe, expect } from "vitest";

import { GROUP_PAGE_SIZE } from "./constants";
import { creditTransactions, creditWallets } from "../db";
import {
  CreditHistoryDirection,
  CreditHistoryUsageKind,
  CreditTransactionType,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import creditsHistoryEndpoints from "./definition";

const endpoint = creditsHistoryEndpoints.GET;
const HISTORY_PAGE = "/subscription/history";
const GRANT = 37;
const FILTER_DAY = "2025-11-18";
/** The last moment of that day in Los Angeles, already the next one in UTC. */
const FILTER_DAY_END = new Date("2025-11-19T07:59:59.999Z");
/** More single entries than one page of an opened row. */
const LONG_ROW = GROUP_PAGE_SIZE + 10;
const LOS_ANGELES = "America/Los_Angeles";
const { t } = scopedTranslation.scopedT(defaultLocale);

/** Gives this page's browser a home in another time zone. */
async function liveIn(page: Page, timezoneId: string): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTimezoneOverride", { timezoneId });
}

/**
 * Open the tab and wait for React to own it. The first entries come with the
 * page, so there is no request to wait for.
 */
async function openHistory(
  page: Page,
  goto: (path: string) => Promise<void>,
  path: string,
): Promise<void> {
  // Retried: a dev-server reload mid-navigation leaves the page unhydrated
  // (the harness only retries this inside open()).
  for (let attempt = 1; ; attempt++) {
    await goto(path);
    const hydrated = await page
      .locator("[data-hydrated]:visible")
      .first()
      .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 })
      .then(() => true)
      .catch(() => false);
    if (hydrated) {
      break;
    }
    expect(attempt, `${path} never hydrated`).toBeLessThan(3);
  }
  recordPage(e2eEndpointId(endpoint), path.split("?")[0] ?? path);
}

describe("E2E: credit history", () => {
  const e2e = useE2E("credits/history");

  e2e.it(
    "lists the customer's own transactions",
    async ({ goto, page, loginAs, uniqueEmail, cleanup }) => {
      const created = await createTestUser(uniqueEmail("credits-history"));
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
        createEndpointLogger(false, defaultLocale),
        t,
      );
      expect(granted.success, JSON.stringify(granted)).toBe(true);
      await loginAs(user);

      // The first entries come with the page, without a request of their own.
      await openHistory(page, goto, HISTORY_PAGE);

      await page
        .getByText(`+${String(GRANT)}`)
        .first()
        .waitFor();
    },
  );

  e2e.it(
    "ignores a forged admin override from a customer",
    async ({ page, goto, loginAs, uniqueEmail, cleanup }) => {
      const created = await createTestUser(uniqueEmail("credits-snoop"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      cleanup(() => deleteTestUser(user.id));
      await loginAs(user);

      const victim = await createTestUser(uniqueEmail("credits-victim"));
      expect(victim.success).toBe(true);
      if (!victim.success) {
        return;
      }
      cleanup(() => deleteTestUser(victim.data.user.id));
      await CreditRepository.addUserCredits(
        victim.data.user.id,
        GRANT,
        "permanent",
        createEndpointLogger(false, defaultLocale),
        t,
      );

      // No UI sends the admin override — forge it with the customer's own
      // browser session, straight at the API.
      await goto(HISTORY_PAGE); // a real visit: session + lead cookies in place
      const query = new URLSearchParams({
        targetUserId: victim.data.user.id,
        "paginationInfo.page": "1",
        "paginationInfo.limit": "20",
      });
      // Through the browser itself: Playwright's Node request client crashes
      // under Bun on any Set-Cookie response (relative IncomingMessage.url).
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
      expect(body.data.transactions.some((tx) => tx.amount === GRANT)).toBe(
        false,
      );
    },
  );

  e2e.it(
    "filters the customer's own history by direction and usage kind",
    async ({ goto, page, loginAs, uniqueEmail, cleanup, capture }) => {
      const created = await createTestUser(uniqueEmail("credits-filters"));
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
        createEndpointLogger(false, defaultLocale),
        t,
      );
      expect(granted.success, JSON.stringify(granted)).toBe(true);
      const [wallet] = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(eq(creditWallets.userId, user.id))
        .limit(1);
      expect(wallet).toBeDefined();
      if (!wallet) {
        return;
      }
      await db.insert(creditTransactions).values([
        {
          walletId: wallet.id,
          amount: -1.5,
          balanceAfter: GRANT - 1.5,
          type: CreditTransactionType.USAGE,
          modelId: ChatModelId.GPT_5_MINI,
          metadata: {},
        },
        {
          walletId: wallet.id,
          amount: -6,
          balanceAfter: GRANT - 7.5,
          type: CreditTransactionType.USAGE,
          modelId: ImageGenModelId.FLUX_PRO,
          feature: IMAGE_GEN_ALIAS,
          metadata: {},
          createdAt: FILTER_DAY_END,
        },
      ]);
      await loginAs(user);
      await liveIn(page, LOS_ANGELES);
      await openHistory(page, goto, HISTORY_PAGE);

      const usage = await capture(endpoint, () =>
        page
          .getByRole("button", {
            name: t(CreditHistoryDirection.OUT),
            exact: true,
          })
          .click(),
      );
      expect(usage.requestBody).toMatchObject({
        direction: CreditHistoryDirection.OUT,
      });
      // Never someone else's history: no admin override travels from this page
      expect(usage.requestBody).not.toHaveProperty("targetUserId");
      expect(usage.response.success).toBe(true);
      if (!usage.response.success) {
        return;
      }
      expect(
        usage.response.data.transactions.map((tx) => tx.amount).toSorted(),
      ).toEqual([-1.5, -6].toSorted());
      expect(usage.response.data.totals).toEqual({ spent: 7.5, granted: 0 });

      const images = await capture(endpoint, () =>
        page
          .getByRole("button", {
            name: t(CreditHistoryUsageKind.IMAGE),
            exact: true,
          })
          .click(),
      );
      expect(images.requestBody).toMatchObject({
        direction: CreditHistoryDirection.OUT,
        usageKind: CreditHistoryUsageKind.IMAGE,
      });
      expect(images.response.success).toBe(true);
      if (!images.response.success) {
        return;
      }
      expect(images.response.data.transactions.map((tx) => tx.amount)).toEqual([
        -6,
      ]);
      await page.getByTestId("history-clear-filters").waitFor();

      const { response: beginning } = await capture(endpoint, () =>
        page
          .getByLabel(t("history.get.from"), { exact: true })
          .fill(FILTER_DAY),
      );
      expect(beginning.success).toBe(true);
      const ranged = await capture(endpoint, () =>
        page.getByLabel(t("history.get.to"), { exact: true }).fill(FILTER_DAY),
      );
      expect(ranged.requestBody).toMatchObject({
        from: FILTER_DAY,
        to: FILTER_DAY,
        timeZone: LOS_ANGELES,
      });
      expect(ranged.response.success).toBe(true);
      if (!ranged.response.success) {
        return;
      }
      expect(ranged.response.data.transactions.map((tx) => tx.amount)).toEqual([
        -6,
      ]);
      expect(ranged.response.data.totals).toEqual({ spent: 6, granted: 0 });
      await page
        .getByText(`${t("history.get.spent")} 6`, { exact: false })
        .waitFor();

      await capture(endpoint, () =>
        page
          .getByRole("button", { name: t("history.get.clearFilters") })
          .click(),
      );

      // One tap per period, in the calendar of the person who looks
      const today = dayInTimeZone(new Date(), LOS_ANGELES);
      for (const [name, first, last] of [
        ["today", today, today],
        ["yesterday", previousDay(today), previousDay(today)],
        ["month", `${today.slice(0, 8)}01`, today],
      ] as const) {
        const { requestBody } = await capture(endpoint, () =>
          page
            .getByRole("button", {
              name: t(`history.get.period.${name}`),
              exact: true,
            })
            .click(),
        );
        expect(requestBody).toMatchObject({
          from: first,
          to: last,
          timeZone: LOS_ANGELES,
        });
      }
      await capture(endpoint, () =>
        page.getByTestId("history-clear-filters").click(),
      );

      // Credits in: the grant, never the usage rows
      const credited = await capture(endpoint, () =>
        page
          .getByRole("button", {
            name: t(CreditHistoryDirection.IN),
            exact: true,
          })
          .click(),
      );
      expect(credited.requestBody).not.toHaveProperty("usageKind");
      expect(credited.response.success).toBe(true);
      if (!credited.response.success) {
        return;
      }
      expect(
        credited.response.data.transactions.every((tx) => tx.amount > 0),
      ).toBe(true);

      const query = new URLSearchParams({
        from: FILTER_DAY,
        to: FILTER_DAY,
        timeZone: LOS_ANGELES,
        direction: "out",
        usageKind: "image",
        "paginationInfo.page": "1",
        "paginationInfo.limit": "1",
      });
      const http = await page.goto(
        `/api/${E2E_LOCALE}/${endpoint.path.join("/")}?${query.toString()}`,
      );
      expect(http?.ok()).toBe(true);
      expect(await http?.json()).toMatchObject({
        success: true,
        data: {
          transactions: [{ amount: -6 }],
          paginationInfo: { totalCount: 1, pageCount: 1 },
          totals: { spent: 6, granted: 0 },
        },
      });
    },
  );

  e2e.it(
    "counts the rows it shows, alike on both tabs, and opens a long one",
    async ({ goto, page, loginAs, uniqueEmail, cleanup }) => {
      const created = await createTestUser(uniqueEmail("credits-groups"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      cleanup(() => deleteTestUser(user.id));
      const [wallet] = await db
        .insert(creditWallets)
        .values({ userId: user.id, balance: 0 })
        .onConflictDoUpdate({
          target: creditWallets.userId,
          set: { updatedAt: new Date() },
        })
        .returning({ id: creditWallets.id });
      expect(wallet).toBeDefined();
      if (!wallet) {
        return;
      }
      const start = Date.now() - 86_400_000;
      const entry = (
        minutes: number,
        modelId: ChatModelId,
      ): typeof creditTransactions.$inferInsert => ({
        walletId: wallet.id,
        amount: -1,
        balanceAfter: 0,
        type: CreditTransactionType.USAGE,
        modelId,
        metadata: {},
        createdAt: new Date(start + minutes * 60_000),
      });
      // One run longer than a page of the list and than a page of the row.
      await db
        .insert(creditTransactions)
        .values([
          entry(0, ChatModelId.GPT_5),
          ...Array.from({ length: LONG_ROW }, (_, index) =>
            entry(1 + index / 10, ChatModelId.GPT_5_MINI),
          ),
        ]);
      await loginAs(user);

      const long = page.locator(
        `[data-testid="ledger-group"][data-count="${LONG_ROW}"]`,
      );
      await openHistory(page, goto, "/subscription/overview");
      await long.waitFor();
      await openHistory(page, goto, HISTORY_PAGE);
      await long.waitFor();

      await long.click();
      const entries = page.getByTestId("ledger-group-entries");
      const amounts = entries.getByText("-1.00", { exact: true });
      await amounts.nth(GROUP_PAGE_SIZE - 1).waitFor();
      expect(await amounts.count()).toBe(GROUP_PAGE_SIZE);
      await entries.getByRole("button").last().click();
      await amounts.nth(LONG_ROW - 1).waitFor();
      expect(await amounts.count()).toBe(LONG_ROW);
      expect(await entries.getByRole("button").count()).toBe(0);
    },
    300_000,
  );

  for (const [timezoneId, shown] of [
    [LOS_ANGELES, "Dec 1, 2025, 11:30"],
    ["Pacific/Auckland", "Dec 2, 2025, 8:30"],
  ] as const) {
    e2e.it(
      `writes the reader's own time on both tabs in ${timezoneId}`,
      async ({ goto, page, loginAs, uniqueEmail, cleanup }) => {
        const created = await createTestUser(uniqueEmail("credits-zone"));
        expect(created.success, JSON.stringify(created)).toBe(true);
        if (!created.success) {
          return;
        }
        const { user } = created.data;
        cleanup(() => deleteTestUser(user.id));
        const [wallet] = await db
          .insert(creditWallets)
          .values({ userId: user.id, balance: 0 })
          .onConflictDoUpdate({
            target: creditWallets.userId,
            set: { updatedAt: new Date() },
          })
          .returning({ id: creditWallets.id });
        expect(wallet).toBeDefined();
        if (!wallet) {
          return;
        }
        await db.insert(creditTransactions).values({
          walletId: wallet.id,
          amount: -1.5,
          balanceAfter: 0,
          type: CreditTransactionType.USAGE,
          modelId: ChatModelId.GPT_5_MINI,
          metadata: {},
          createdAt: new Date("2025-12-01T19:30:00Z"),
        });
        await loginAs(user);
        await liveIn(page, timezoneId);
        // The first page of a visit tells the server the zone.
        await openHistory(page, goto, HISTORY_PAGE);

        const errors: string[] = [];
        page.on("console", (message) => {
          if (/hydrat/i.test(message.text())) {
            errors.push(message.text());
          }
        });
        for (const path of ["/subscription/overview", HISTORY_PAGE]) {
          // Read at once: a reload would take the answer away.
          const serverHtml = page
            .waitForResponse(
              (response) =>
                response.request().resourceType() === "document" &&
                response.url().includes(path),
            )
            .then((response) => response.text());
          await openHistory(page, goto, path);
          const html = (await serverHtml).replaceAll(/[\u202F\u00A0]/g, " ");
          expect(html, `${path} from the server`).toContain(shown);
          await page.getByText(shown).first().waitFor();
        }
        expect(errors).toEqual([]);
      },
    );
  }
});
