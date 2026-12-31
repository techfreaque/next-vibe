/**
 * E2E: no dead button on the credits pages.
 *
 * In every state a customer can be in, on every tab:
 * - each link opens a page that exists, and a link to a part of a page ends
 *   with that part in view;
 * - each button does something a person can see.
 *
 * Plus the places where an answer has to stand right above its button, and
 * the plan list on a laptop and a phone.
 *
 * The subscription answer is stubbed, every write is refused: nothing is paid
 * or changed. The credits are real rows that add up: free ones went first,
 * then the plan's. Requires a server: `vibe dev`.
 *
 * CREDITS_PAGES_SHOT_DIR=<folder> with `-t pictures` photographs every state.
 */

import { eq } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { REMOTE_CONNECTIONS_ALIAS } from "next-vibe/remote-connection/list/constants";
import { scopedTranslation as cloudSyncTranslation } from "next-vibe/remote-connection/list/i18n";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import {
  CreditHistoryDirection,
  CreditPackType,
  CreditTransactionType,
} from "@/credits/enum";
import { scopedTranslation as exportTranslation } from "@/credits/history/export/i18n";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { CreditUsageChannel } from "@/credits/usage-channel";
import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { ProductIds, productsRepository } from "@/products/repository-client";

import { scopedTranslation as plansTranslation } from "./create/plans-page/i18n";
import { subscriptions } from "./db";
import type { SubscriptionGetResponseOutput } from "./definition";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import { scopedTranslation } from "./i18n";

const SUBSCRIPTION_API = /\/api\/[^/]+\/subscription(\?.*)?$/;
const UPDATE_API = /\/api\/[^/]+\/subscription\/update(\?.*)?$/;
const WRITES = /\/api\/[^/]+\/(subscription|credits|payment)\b/;
const DAY_MS = 86_400_000;
const SHOT_DIR = process.env.CREDITS_PAGES_SHOT_DIR;
const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: historyT } = creditsTranslation.scopedT(defaultLocale);
const { t: exportT } = exportTranslation.scopedT(defaultLocale);
const { t: cloudSyncT } = cloudSyncTranslation.scopedT(defaultLocale);
const { t: plansT } = plansTranslation.scopedT(defaultLocale);

const inDays = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString();

type Answer = Partial<SubscriptionGetResponseOutput>;

const sells: Answer = {
  checkoutProviders: [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS],
  cryptoMinUsd: 10,
};
const plus: Answer = {
  ...sells,
  hasSubscription: true,
  provider: PaymentProvider.WHOP,
  providerSubscriptionId: "mem_walk_test",
  plan: SubscriptionPlan.PLUS,
  billingInterval: BillingInterval.MONTHLY,
  status: SubscriptionStatus.ACTIVE,
  currentPeriodStart: new Date(Date.now() - 10 * DAY_MS),
  currentPeriodEnd: new Date(Date.now() + 20 * DAY_MS),
  accountCurrency: "USD",
  renewalCharge: { amountMinor: 2000, currency: "USD" },
};
const planned: Answer = {
  ...plus,
  plannedChange: {
    plan: SubscriptionPlan.SUBSCRIPTION,
    at: inDays(20),
    amountMinor: 800,
    currency: "USD",
    quoteKey: "planned-key",
  },
};
const pastDue: Answer = {
  ...plus,
  status: SubscriptionStatus.PAST_DUE,
  // The paid month is over, and its credits with it.
  currentPeriodStart: new Date(Date.now() - 33 * DAY_MS),
  currentPeriodEnd: new Date(Date.now() - 3 * DAY_MS),
  gracePeriodEndsAt: inDays(4),
};

const STATES: Record<string, Answer> = {
  free: { ...sells, hasSubscription: false },
  "failed checkout": {
    ...sells,
    hasSubscription: false,
    unpaidCheckout: {
      status: "failed",
      kind: "subscription",
      provider: PaymentProvider.WHOP,
      planId: SubscriptionPlan.PLUS,
      billingInterval: BillingInterval.MONTHLY,
      createdAt: inDays(0),
    },
  },
  member: plus,
  "planned change": planned,
  canceled: { ...plus, cancelAtPeriodEnd: true, canKeep: true },
  "past due": pastDue,
  "past due without cards": {
    ...pastDue,
    cardPaymentsBlocked: true,
    checkoutProviders: [PaymentProvider.NOWPAYMENTS],
  },
  ended: {
    ...plus,
    status: SubscriptionStatus.CANCELED,
    currentPeriodEnd: new Date(Date.now() - 2 * DAY_MS),
    endedAt: inDays(-2),
  },
};

/** What a Plus member used: the first five cost exactly the free credits. */
const USED: [ChatModelId, number][] = [
  [ChatModelId.KIMI_K3, 14.2],
  [ChatModelId.UNCENSORED_LM_V1_2, 9.41],
  [ChatModelId.GLM_5_3_FLASH_UNCENSORED, 5.82],
  [ChatModelId.UNCENSORED_LM_V1_2, 8.63],
  [ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED, 1.94],
  [ChatModelId.KIMI_K3, 12.35],
  [ChatModelId.GLM_5_3_FLASH_UNCENSORED, 5.82],
  [ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED, 1.94],
  [ChatModelId.UNCENSORED_LM_V1_2, 9.41],
  [ChatModelId.GLM_5_3_FLASH_UNCENSORED, 6.17],
];

/** The ledger, the wallets and the plan's credits of one paid period. */
async function fillPlusAccount(
  user: JwtPrivatePayloadType,
  answer: Answer,
): Promise<void> {
  const { id: userId, leadId } = user;
  // The first read of the balance grants the account's free credits.
  await CreditRepository.getBalance(
    user,
    createEndpointLogger(false, defaultLocale),
    historyT,
    defaultLocale,
  );
  const start = new Date(answer.currentPeriodStart ?? Date.now());
  const end = new Date(answer.currentPeriodEnd ?? Date.now());
  const at = (hours: number): Date =>
    new Date(start.getTime() + hours * 3_600_000);
  const credits = productsRepository.getProduct(
    ProductIds.SUBSCRIPTION_PLUS,
    defaultLocale,
  ).credits;
  await db.insert(subscriptions).values({
    userId,
    status: answer.status ?? SubscriptionStatus.ACTIVE,
    planId: SubscriptionPlan.PLUS,
    billingInterval: BillingInterval.MONTHLY,
    provider: PaymentProvider.WHOP,
    currentPeriodStart: start,
    currentPeriodEnd: end,
    cancelAtPeriodEnd: answer.cancelAtPeriodEnd ?? false,
  });
  const sessionId = `ch_walk_${userId}`;
  await db.insert(paymentTransactions).values({
    userId,
    provider: PaymentProvider.WHOP,
    status: PaymentStatus.SUCCEEDED,
    mode: CheckoutMode.SUBSCRIPTION,
    providerSessionId: sessionId,
    amount: "20.00",
    currency: "USD",
    metadata: {
      type: "subscription",
      planId: SubscriptionPlan.PLUS,
      billingInterval: BillingInterval.MONTHLY,
    },
    createdAt: start,
  });
  const [guest] = await db
    .select()
    .from(creditWallets)
    .where(eq(creditWallets.leadId, leadId));
  const [wallet] = await db
    .insert(creditWallets)
    .values({ userId, balance: 0 })
    .onConflictDoUpdate({
      target: creditWallets.userId,
      set: { updatedAt: new Date() },
    })
    .returning();
  expect(guest && wallet).toBeTruthy();
  if (!guest || !wallet) {
    return;
  }
  await db
    .update(creditTransactions)
    .set({ createdAt: at(-1) })
    .where(eq(creditTransactions.walletId, guest.id));
  let free = guest.freeCreditsRemaining;
  let paid = credits;
  const [pack] = await db
    .insert(creditPacks)
    .values({
      walletId: wallet.id,
      originalAmount: credits,
      remaining: credits,
      type: CreditPackType.SUBSCRIPTION,
      expiresAt: end,
      createdAt: start,
    })
    .returning();
  await db.insert(creditTransactions).values({
    walletId: wallet.id,
    packId: pack?.id,
    amount: credits,
    balanceAfter: free + paid,
    type: CreditTransactionType.SUBSCRIPTION,
    metadata: {
      sessionId,
      totalPaid: 20,
      currency: "USD",
      packQuantity: 1,
    },
    createdAt: start,
  });
  // Spread over the part of the paid month that has passed.
  const passed =
    (Math.min(end.getTime(), Date.now()) - start.getTime()) / 3.6e6;
  const pause = (passed - 10) / USED.length;
  for (const [index, [modelId, cost]] of USED.entries()) {
    const fromFree = free >= cost;
    free = fromFree ? Math.round((free - cost) * 100) / 100 : free;
    paid = fromFree ? paid : Math.round((paid - cost) * 100) / 100;
    await db.insert(creditTransactions).values({
      walletId: fromFree ? guest.id : wallet.id,
      packId: fromFree ? null : pack?.id,
      amount: -cost,
      balanceAfter: free + paid,
      type: CreditTransactionType.USAGE,
      modelId,
      metadata: { cost, channel: CreditUsageChannel.WEB },
      createdAt: at(5 + index * pause),
    });
  }
  expect(free, `started with ${guest.freeCreditsRemaining}`).toBe(0);
  if (pack && end.getTime() < Date.now()) {
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      packId: pack.id,
      amount: -paid,
      balanceAfter: 0,
      type: CreditTransactionType.EXPIRY,
      metadata: {
        expiredPackId: pack.id,
        expiredAmount: paid,
        originalAmount: credits,
      },
      createdAt: end,
    });
    paid = 0;
  }
  await db
    .update(creditWallets)
    .set({ freeCreditsRemaining: free })
    .where(eq(creditWallets.id, guest.id));
  await db
    .update(creditWallets)
    .set({ balance: paid })
    .where(eq(creditWallets.id, wallet.id));
  if (pack) {
    await db
      .update(creditPacks)
      .set({ remaining: paid })
      .where(eq(creditPacks.id, pack.id));
  }
}

describe("E2E: every button on the credits pages leads somewhere", () => {
  const e2e = useE2E("subscription/credits-pages-links");
  type Fixtures = Parameters<Parameters<typeof e2e.it>[1]>[0];

  /** Subscription reads the page has got its answer for. */
  let answered = 0;

  const signIn = async (fixtures: Fixtures, answer: Answer): Promise<void> => {
    const created = await createTestUser(fixtures.uniqueEmail("page-links"));
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    fixtures.cleanup(async () => {
      // A payment outlives its account.
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.userId, user.id));
      await deleteTestUser(user.id);
    });
    if (answer.hasSubscription) {
      await fillPlusAccount(user, answer);
    }
    await fixtures.loginAs(user);
    const { page } = fixtures;
    await page.route(WRITES, (route) =>
      endpointMethod(route.request()) === "GET"
        ? route.fallback()
        : route.abort("connectionfailed"),
    );
    await page.route(SUBSCRIPTION_API, async (route) => {
      if (endpointMethod(route.request()) !== "GET") {
        return route.fallback();
      }
      await route.fulfill({ json: { success: true, data: answer } });
      answered += 1;
      return undefined;
    });
  };

  const open = async (
    fixtures: Fixtures,
    path: string,
    locale: CountryLanguage = defaultLocale,
  ): Promise<void> => {
    answered = 0;
    await fixtures.gotoReady(
      path,
      () =>
        fixtures.page
          .getByTestId("credits-page")
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      locale,
    );
    // Every button is alive: React has reached the last part of the page.
    const copies = await fixtures.page.waitForFunction(
      () => {
        const pages = document.querySelectorAll("[data-testid=credits-page]");
        const alive = [...(pages[0]?.querySelectorAll("button") ?? [])].every(
          (button) =>
            Object.keys(button).some((key) => key.startsWith("__reactProps")),
        );
        return pages.length > 1 || alive ? pages.length : 0;
      },
      undefined,
      { timeout: 3 * E2E_HYDRATION_TIMEOUT_MS },
    );
    // A second copy that stays has dead buttons; the harness keeps a picture.
    if ((await copies.jsonValue()) !== 1) {
      const course: string[] = [];
      for (let second = 0; second < 15; second++) {
        course.push(
          await fixtures.page.evaluate(() =>
            [...document.querySelectorAll("[data-testid=credits-page]")]
              .map((copy) => {
                const buttons = [...copy.querySelectorAll("button")];
                const alive = buttons.filter((button) =>
                  Object.keys(button).some((key) =>
                    key.startsWith("__reactProps"),
                  ),
                );
                return `${alive.length}/${buttons.length} alive`;
              })
              .join(" + "),
          ),
        );
        await fixtures.page.waitForTimeout(1000);
      }
      expect(
        await fixtures.page.getByTestId("credits-page").count(),
        `page twice, second by second: ${course.join("; ")}`,
      ).toBe(1);
    }
    // The live subscription answer replaces what the server rendered.
    for (let step = 0; step < 100 && answered === 0; step++) {
      await fixtures.page.waitForTimeout(100);
    }
    await fixtures.page.waitForTimeout(1500);
  };

  /** The part a link names is there and in the visible part of the page. */
  const partInView = (fixtures: Fixtures, id: string): Promise<boolean> =>
    fixtures.page.evaluate((anchor) => {
      const box = document
        .querySelector(`[id="${anchor}"]`)
        ?.getBoundingClientRect();
      return (
        box !== undefined &&
        box.height > 0 &&
        box.top < window.innerHeight - 80 &&
        box.bottom > 80
      );
    }, id);

  /** Everything a click can change: address, text, choices, dialogs. */
  const look = (fixtures: Fixtures): Promise<string> =>
    fixtures.page
      .evaluate(() =>
        [
          location.href,
          String(Math.round(scrollY / 40)),
          document.body.innerText,
          ...[
            ...document.querySelectorAll(
              "[aria-selected],[aria-expanded],[aria-checked],[aria-pressed],[data-state],button[disabled]",
            ),
          ].map(
            (part) =>
              `${part.getAttribute("aria-selected")}${part.getAttribute("aria-expanded")}${part.getAttribute("aria-checked")}${part.getAttribute("aria-pressed")}${part.getAttribute("data-state")}`,
          ),
        ].join("|"),
      )
      // Being taken to another page is something a person sees.
      .catch(() => "navigating");

  const checkedPages = new Map<string, number>();

  for (const [name, answer] of Object.entries(STATES)) {
    e2e.it(
      name,
      async (fixtures) => {
        const { page } = fixtures;
        await signIn(fixtures, answer);
        const dead: string[] = [];
        for (const tab of name === "member" || name === "free"
          ? ["overview", "buy", "prices", "history"]
          : ["overview", "buy", "history"]) {
          const path = `/subscription/${tab}`;
          await open(fixtures, path);
          const root = page.getByTestId("credits-page");
          const hrefs = await root
            .locator("a[href]")
            .evaluateAll((links) => [
              ...new Set(links.map((link) => link.getAttribute("href") ?? "")),
            ]);
          for (const href of hrefs) {
            const url = new URL(href, page.url());
            if (url.origin !== new URL(page.url()).origin) {
              continue;
            }
            const key = url.pathname + url.search;
            const status =
              checkedPages.get(key) ??
              (await page.request.get(key, { timeout: 60_000 })).status();
            checkedPages.set(key, status);
            if (status >= 400) {
              dead.push(`${tab}: ${href} answers ${status}`);
            }
            if (url.hash) {
              const link = root.locator(`a[href="${href}"]`).first();
              await link.click();
              let seen = false;
              // The other page may still be on its way, it only has to arrive.
              for (let step = 0; step < 240 && !seen; step++) {
                await page.waitForTimeout(250);
                seen =
                  page.url().includes(url.pathname) &&
                  (await partInView(fixtures, url.hash.slice(1)));
              }
              if (!seen) {
                dead.push(`${tab}: ${href} shows nothing`);
              }
              await open(fixtures, path);
            }
          }

          const buttons = root.locator("button:visible:enabled");
          const pressed = new Set<string>();
          const silent = new Set<string>();
          for (;;) {
            await page.waitForLoadState("domcontentloaded");
            // What a tap opens is pressed as well, so the list is read anew.
            // The chosen one is marked: positions shift while others switch
            // on and off.
            const label = await buttons.evaluateAll(
              (parts, done) => {
                const seen = new Map<string, number>();
                for (const old of document.querySelectorAll("[data-walk]")) {
                  old.removeAttribute("data-walk");
                }
                for (const part of parts) {
                  const name = [
                    part.getAttribute("data-testid"),
                    part.getAttribute("aria-label"),
                    part.textContent,
                  ].join(" ");
                  const nth = (seen.get(name) ?? 0) + 1;
                  seen.set(name, nth);
                  // A choice that is made already has nothing left to do.
                  const made = [
                    "aria-checked",
                    "aria-selected",
                    "aria-pressed",
                  ].some((state) => part.getAttribute(state) === "true");
                  if (!made && !done.includes(`${name} #${nth}`)) {
                    part.setAttribute("data-walk", "");
                    return `${name} #${nth}`;
                  }
                }
                return null;
              },
              [...pressed],
            );
            if (label === null) {
              break;
            }
            pressed.add(label);
            const before = await look(fixtures);
            let done = false;
            page.once("download", () => {
              done = true;
            });
            await root.locator("[data-walk]").click({ timeout: 10_000 });
            for (let step = 0; step < 60 && !done; step++) {
              await page.waitForTimeout(150);
              done ||= (await look(fixtures)) !== before;
            }
            if (!done && !silent.has(label)) {
              // The refusal of the button before may read the same: once more
              // on a fresh page.
              silent.add(label);
              pressed.delete(label);
              await open(fixtures, path);
              continue;
            }
            if (!done) {
              dead.push(`${tab}: "${label.trim()}" does nothing`);
            }
            if (new URL(page.url()).pathname.endsWith(path)) {
              const opened = page.locator("[role=dialog], [role=listbox]");
              if ((await opened.count()) > 0) {
                await page.keyboard.press("Escape");
                await opened.waitFor({ state: "hidden" });
              }
            } else {
              await open(fixtures, path);
            }
          }
        }
        expect(dead).toEqual([]);
      },
      1_200_000,
    );
  }

  e2e.it(
    "drops the export answer when the filter changes",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures, STATES.free);
      await open(fixtures, "/subscription/history");
      const root = page.getByTestId("credits-page");
      const filter = (name: string): ReturnType<typeof page.getByRole> =>
        root.getByRole("button", { name, exact: true });
      const note = root.getByText(exportT("get.widget.empty"));
      await filter(historyT(CreditHistoryDirection.OUT)).click();
      await filter(exportT("get.widget.button")).click();
      await note.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await filter(historyT("history.get.direction.all")).click();
      await note.waitFor({ state: "hidden" });
    },
    300_000,
  );

  e2e.it(
    "takes a filter tap while the last one is still loading",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures, STATES.free);
      await open(fixtures, "/subscription/history");
      const root = page.getByTestId("credits-page");
      const filter = (name: string): ReturnType<typeof page.getByRole> =>
        root.getByRole("button", { name, exact: true });
      const bonus = root.getByText("+20.00").first();
      await bonus.waitFor();
      let late = 0;
      // The first choice answers after the second one.
      await page.route(
        /\/api\/[^/]+\/credits\/history(\?.*)?$/u,
        async (route) => {
          if (late === 0) {
            late += 1;
            await new Promise((resolve) => {
              setTimeout(resolve, 6000);
            });
            late += 1;
          }
          await route.fallback();
        },
      );
      await filter(historyT(CreditHistoryDirection.OUT)).click();
      const received = filter(historyT(CreditHistoryDirection.IN));
      expect(await received.isEnabled()).toBe(true);
      await received.click();
      await page.waitForFunction(
        (name) =>
          [...document.querySelectorAll("button[aria-pressed=true]")].some(
            (button) => button.textContent === name,
          ),
        historyT(CreditHistoryDirection.IN),
      );
      for (let step = 0; step < 300 && late < 2; step++) {
        await page.waitForTimeout(100);
      }
      expect(late).toBe(2);
      await page.waitForTimeout(2000);
      expect(await received.getAttribute("aria-pressed")).toBe("true");
      expect(await bonus.isVisible()).toBe(true);
    },
    300_000,
  );

  e2e.it(
    "opens the crypto step from Overview",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures, pastDue);
      await open(fixtures, "/subscription/overview");
      await page
        .getByTestId("past-due-notice")
        .getByRole("link", { name: t("pastDue.packCrypto") })
        .click();
      await page
        .getByRole("dialog")
        .waitFor({ timeout: 2 * E2E_HYDRATION_TIMEOUT_MS });
      expect(page.url()).toContain("/subscription/buy");
    },
    300_000,
  );

  for (const { width, height } of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
    { width: 360, height: 640 },
  ]) {
    e2e.it(
      `keeps button and answer in view at ${width} px`,
      async (fixtures) => {
        const { page } = fixtures;
        await page.setViewportSize({ width, height });
        await signIn(fixtures, planned);
        await open(fixtures, "/subscription/buy");
        const picker = page
          .locator("[data-hydrated]")
          .getByTestId("plan-picker");
        const inView = async (
          part: ReturnType<typeof page.getByTestId>,
        ): Promise<void> => {
          await part.waitFor();
          await page.waitForTimeout(700);
          const box = await part.boundingBox();
          expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
          expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
            height,
          );
        };
        const row = (id: string): ReturnType<typeof page.getByTestId> =>
          picker.getByTestId(`plan-tier-${id}`);

        await row(ProductIds.SUBSCRIPTION_PRO).click();
        await inView(picker.getByTestId("plan-change"));
        // What it buys stays readable above the bar with the button.
        const picked = await row(ProductIds.SUBSCRIPTION_PRO).boundingBox();
        const bar = await picker.locator("#change-yearly").boundingBox();
        expect(picked?.y ?? -1).toBeGreaterThan(64);
        expect((picked?.y ?? 0) + (picked?.height ?? 0)).toBeLessThanOrEqual(
          bar?.y ?? 0,
        );

        // The planned change can be undone on its row, or by keeping the plan.
        const cancel = picker.getByTestId("plan-cancel-change");
        await row(ProductIds.SUBSCRIPTION).click();
        await inView(cancel);
        expect(await cancel.innerText()).toBe(t("tiers.timing.cancel"));
        await row(ProductIds.SUBSCRIPTION_PLUS).click();
        await inView(cancel);
        expect(await cancel.innerText()).toBe(
          plansT("member.keep", { plan: "Plus" }),
        );

        // Refused: the reason stands right above the button, both in view.
        await cancel.click();
        const error = picker.getByTestId("page-error");
        await inView(error);
        await inView(cancel);
        const errorBox = await error.boundingBox();
        const buttonBox = await cancel.boundingBox();
        const gap =
          (buttonBox?.y ?? 0) - (errorBox?.y ?? 0) - (errorBox?.height ?? 0);
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(24);
      },
      300_000,
    );
  }

  e2e.it("shows one price for a new billing period", async (fixtures) => {
    const { page } = fixtures;
    await signIn(fixtures, plus);
    await open(fixtures, "/subscription/buy");
    const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
    const own = picker.getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION_PLUS}`);
    const circle = own.locator("button[role=radio]");
    // Their own plan is no choice: no circle.
    expect(await circle.isVisible()).toBe(false);
    await picker.locator("#change-yearly").click();
    const button = picker.getByTestId("plan-change");
    await button.waitFor();
    expect(await circle.isVisible()).toBe(true);
    const price = /\$[\d,]+/;
    const charged = (await button.innerText()).match(price)?.[0];
    expect(charged).toBeTruthy();
    expect((await own.innerText()).match(price)?.[0]).toBe(charged);
    expect(await own.getByTestId("plan-pays-now").innerText()).toContain("$20");
  });

  e2e.it("sells no yearly change it cannot book", async (fixtures) => {
    const { page } = fixtures;
    await signIn(fixtures, {
      ...plus,
      billingInterval: BillingInterval.YEARLY,
    });
    await page.route(UPDATE_API, (route) =>
      // No quote: the provider can't book this change for the renewal.
      route.fulfill({
        json: {
          success: true,
          data: {
            ...plus,
            id: crypto.randomUUID(),
            cancelAtPeriodEnd: false,
            createdAt: inDays(-20),
            updatedAt: inDays(-20),
            message: "",
          },
        },
      }),
    );
    await open(fixtures, "/subscription/buy");
    const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
    await picker
      .getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION_PRO}`)
      .click();
    await picker.getByTestId("plan-change").click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText(t("tiers.timing.notPossible")).waitFor();
    expect(await dialog.getByTestId("plan-change-confirm").count()).toBe(0);
    expect(
      await dialog
        .getByRole("link")
        .and(page.locator('[href$="/subscription/overview"]'))
        .count(),
    ).toBe(1);
  });

  e2e.it("picks the plan whose payment was refused", async (fixtures) => {
    const { page } = fixtures;
    await signIn(fixtures, STATES["failed checkout"] ?? sells);
    await open(fixtures, "/subscription/buy");
    const button = page.locator("[data-hydrated]").getByTestId("plan-start");
    await button.waitFor();
    expect(await button.innerText()).toContain("Plus");
    // The notice says what happened; the way to pay stands once.
    expect(await page.getByTestId("checkout-retry").isVisible()).toBe(true);
    expect(await page.getByTestId("checkout-retry-card").count()).toBe(0);
  });

  e2e.it("opens Cloud Sync in the settings from its old address", async (fixtures) => {
    const { page } = fixtures;
    await signIn(fixtures, plus);
    await open(fixtures, "/subscription/overview");
    const tabs = page.getByTestId("credits-page").locator("nav a[href*='/subscription/']");
    expect(
      await tabs.evaluateAll((links) =>
        links.map((link) => link.getAttribute("href")?.split("/").at(-1)),
      ),
    ).toEqual(["overview", "buy", "prices", "history"]);
    await page.goto(`/${defaultLocale}/subscription/remote`);
    await page.waitForURL(`**/user/settings?view=${REMOTE_CONNECTIONS_ALIAS}`);
    await page
      .locator("[data-hydrated]")
      .getByRole("button", { name: cloudSyncT("widget.refresh") })
      .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
  });

  e2e.it("starts History with the entries on a phone", async (fixtures) => {
    const { page } = fixtures;
    await page.setViewportSize({ width: 390, height: 844 });
    await signIn(fixtures, plus);
    await open(fixtures, "/subscription/history");
    const filters = page
      .locator("[data-hydrated]")
      .getByTestId("history-filters");
    const box = await filters.boundingBox();
    expect((box?.y ?? 844) + (box?.height ?? 0)).toBeLessThan(400);
    expect(await page.locator("input[type=date]").first().isVisible()).toBe(
      false,
    );
    await filters.click();
    expect(await page.locator("input[type=date]").first().isVisible()).toBe(
      true,
    );
  });

  if (SHOT_DIR) {
    const phone = { width: 390, height: 844 };
    const small = { width: 360, height: 640 };
    const laptop = { width: 1440, height: 900 };
    const wide = { width: 1920, height: 1080 };
    const shown: [string, Answer | null][] = [
      ["guest", null],
      ...Object.entries(STATES),
    ];
    for (const [name, answer] of shown) {
      e2e.it(
        `pictures ${name}`,
        async (fixtures) => {
          const { page } = fixtures;
          if (answer) {
            await signIn(fixtures, answer);
          }
          for (const locale of ["de-DE", defaultLocale] as const) {
            for (const tab of name === "member"
              ? ["overview", "buy", "pick", "prices", "history"]
              : ["overview", "buy"]) {
              await page.setViewportSize(locale === "de-DE" ? phone : laptop);
              const path = `/subscription/${tab === "pick" ? "buy" : tab}`;
              // The cases above judge a page that stands twice; a picture is
              // taken from the next load.
              await open(fixtures, path, locale).catch(() =>
                open(fixtures, path, locale),
              );
              // The page starts with what the server knows; the picture is of
              // the state in the answer.
              for (let step = 0; answer && step < 100 && !answered; step++) {
                await page.waitForTimeout(100);
              }
              await page.waitForTimeout(500);
              for (const theme of ["dark", "light"]) {
                await page.evaluate((chosen) => {
                  document.documentElement.classList.remove("dark", "light");
                  document.documentElement.classList.add(chosen);
                }, theme);
                const sizes =
                  tab === "pick"
                    ? [locale === "de-DE" ? phone : laptop]
                    : [phone, small, laptop, wide];
                for (const size of sizes) {
                  await page.setViewportSize(size);
                  if (tab === "pick") {
                    // Tapped at this size, as the person there does.
                    for (const id of [
                      ProductIds.SUBSCRIPTION_ULTRA,
                      ProductIds.SUBSCRIPTION_PRO,
                    ]) {
                      await page.getByTestId(`plan-tier-${id}`).click();
                      await page.waitForTimeout(700);
                    }
                  }
                  await page.waitForTimeout(600);
                  // Someone else's open edit is no part of the picture.
                  await page.evaluate(() =>
                    document.querySelector("vite-error-overlay")?.remove(),
                  );
                  const file = `${SHOT_DIR}/${name.replaceAll(" ", "-")}-${tab}-${locale.slice(0, 2)}-${size.width}-${theme}`;
                  await page.screenshot({ path: `${file}-first.png` });
                  await page
                    .getByTestId("credits-page")
                    .screenshot({ path: `${file}.png` });
                }
              }
            }
          }
        },
        1_200_000,
      );
    }
  }
});
