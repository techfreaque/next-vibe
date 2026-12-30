import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { get } from "node:http";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
} from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import { bankStatementLines } from "../../bank/db";
import { bankFeedDays, bankFeedMappings } from "../db";
import {
  enableBankingAttempts,
  enableBankingConsentAccounts,
  enableBankingConsents,
} from "../enable-banking/consent/db";
import { scopedTranslation as feedTranslation } from "../i18n";
import { transactionSchema } from "../revolut-x/client";
import examples from "../revolut-x/transaction-examples.json";
import walletEndpoint from "../wallet/definition";
import { readWalletIntoReview } from "../wallet/repository";
import { bankPrivacyReview } from "./db";
import endpoint from "./definition";
import { scopedTranslation } from "./i18n";
import {
  BankPrivacyRepository,
  purgeBankPrivacyEvidence,
  screenBankRows,
} from "./repository";

const logger = createEndpointLogger(false, E2E_LOCALE);
const { t } = scopedTranslation.scopedT(E2E_LOCALE);

function getCatalogFixture(
  url: URL,
  cookie: string,
): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const request = get(url, { headers: { cookie } }, (response) => {
      const parts: Buffer[] = [];
      response.on("data", (part: Buffer) => parts.push(part));
      response.on("end", () => {
        resolve({
          status: response.statusCode ?? 500,
          body: Buffer.concat(parts).toString("utf8"),
        });
      });
      response.on("error", reject);
    });
    request.on("error", reject);
  });
}

describe("E2E: mixed bank activity", () => {
  const e2e = useE2E("bank-privacy");

  e2e.it(
    "keeps unmatched details out of matched-only sync, sorts the inbox by key and purges private evidence",
    async ({ cleanup, gotoReady, page, loginAs, capture, uniqueEmail }) => {
      const owner = await resolveTestAdminUser();
      const outsider = await createTestUser(uniqueEmail("privacy-outsider"));
      expect(outsider.success).toBe(true);
      if (!outsider.success) {
        return;
      }
      const outsiderId = outsider.data.user.id;
      cleanup(async () => {
        await deleteTestUser(outsiderId);
      });
      await db
        .insert(userRoles)
        .values({ userId: outsiderId, role: UserRole.ADMIN });
      const actorId = owner.id;
      const companyId = randomUUID();
      const accountId = randomUUID();
      const connectionId = randomUUID();
      const attemptId = randomUUID();
      const consentId = randomUUID();
      const mappingId = randomUUID();
      const consentUntil = new Date(Date.now() + 86_400_000);
      const bankName = "Fixture bank privacy";
      cleanup(async () => {
        await db
          .delete(bankStatementLines)
          .where(eq(bankStatementLines.sourceFeed, connectionId));
        await db
          .delete(enableBankingAttempts)
          .where(eq(enableBankingAttempts.id, attemptId));
        await db
          .delete(journalEntries)
          .where(eq(journalEntries.companyId, companyId));
        await db
          .delete(accountingPeriods)
          .where(eq(accountingPeriods.companyId, companyId));
        await db.delete(accountNodes).where(eq(accountNodes.id, accountId));
        await db.delete(companies).where(eq(companies.id, companyId));
      });
      await db.insert(companies).values({
        id: companyId,
        name: "Fixture privacy company",
        type: CompanyType.B2B,
        ownerUserId: actorId,
      });
      await db.insert(companyMembers).values([
        { companyId, userId: actorId, role: CompanyMemberRole.OWNER },
        { companyId, userId: outsiderId, role: CompanyMemberRole.ADMIN },
      ]);
      await db.insert(accountNodes).values({
        id: accountId,
        companyId,
        name: "Fixture mixed bank",
        code: "1100",
        type: AccountType.ASSET,
        subtype: AccountSubtype.BANK,
      });
      await db.insert(enableBankingAttempts).values({
        id: attemptId,
        nonceDigest: randomUUID(),
        actorId,
        companyId,
        ledgerAccountId: accountId,
        bankName,
        bankCountry: "DE",
        personal: true,
        callbackOrigin: "https://fixture.invalid",
        requestedUntil: consentUntil,
        expiresAt: consentUntil,
      });
      await db.insert(enableBankingConsents).values({
        id: consentId,
        attemptId,
        actorId,
        companyId,
        bankName,
        bankCountry: "DE",
        sessionEncrypted: "synthetic-no-session",
        consentUntil,
      });
      await db.insert(enableBankingConsentAccounts).values({
        id: connectionId,
        consentId,
        ordinal: 0,
        currency: "EUR",
        identifiersEncrypted: "synthetic-no-identifiers",
      });
      const privateRow = {
        transactionId: "fixture-one",
        bookedDate: "2026-01-17",
        amount: "-11.0000",
        currency: "EUR",
        counterparty: "Synthetic home expense",
        counterpartyIban: "DE00123456780000000000",
        description: "Synthetic private text",
      };
      const businessRow = {
        transactionId: "fixture-two",
        bookedDate: "2026-01-18",
        amount: "-23.0000",
        currency: "EUR",
        counterparty: "Synthetic supplier",
        description: "Synthetic business expense",
      };
      const scope = { companyId, accountId, connectionId, actorId };
      const preview = await screenBankRows(
        { ...scope, rows: [privateRow], dryRun: true },
        logger,
        E2E_LOCALE,
      );
      expect(preview).toMatchObject({
        success: true,
        data: { held: 1, business: [] },
      });
      await db.insert(bankFeedMappings).values({
        id: mappingId,
        companyId,
        accountId,
        actorId,
        consentAccountId: connectionId,
        startDay: "2026-01-01",
      });
      const screened = await screenBankRows(
        {
          ...scope,
          rows: [privateRow, businessRow],
          dryRun: false,
          matchedOnly: true,
        },
        logger,
        E2E_LOCALE,
      );
      expect(screened).toMatchObject({
        success: true,
        data: { held: 0, discardedCount: 2, business: [] },
      });
      const absent = await db
        .select()
        .from(bankPrivacyReview)
        .where(eq(bankPrivacyReview.mappingId, mappingId));
      expect(absent).toEqual([]);
      const held = await screenBankRows(
        { ...scope, rows: [privateRow, businessRow], dryRun: false },
        logger,
        E2E_LOCALE,
      );
      expect(held).toMatchObject({
        success: true,
        data: { held: 2, business: [] },
      });
      const before = await db
        .select()
        .from(bankPrivacyReview)
        .where(eq(bankPrivacyReview.mappingId, mappingId));
      expect(
        before.every(
          ({ sourceIdentity, evidenceEncrypted }) =>
            /^[a-f0-9]{64}$/.test(sourceIdentity) &&
            !evidenceEncrypted?.includes("Synthetic"),
        ),
      ).toBe(true);
      const older = await BankPrivacyRepository.get(
        { connectionId, reviewThrough: privateRow.bookedDate },
        actorId,
        E2E_LOCALE,
        logger,
      );
      expect(older).toMatchObject({
        success: true,
        data: {
          pendingCount: 1,
          reviews: [{ date: privateRow.bookedDate, amount: privateRow.amount }],
        },
      });
      const denied = await BankPrivacyRepository.get(
        { connectionId },
        outsiderId,
        E2E_LOCALE,
        logger,
      );
      expect(denied.success).toBe(false);
      await loginAs(owner);
      if (process.env["BANK_PRIVACY_REPLAY_CATALOG"] === "1") {
        await page.route(
          /\/src\/generated\/endpoints\/endpoint(?:-dev)?\.ts(?:\?|$)/,
          async (route) => {
            try {
              const refreshed = new URL(route.request().url());
              refreshed.searchParams.set("bank-privacy-proof", "1");
              const real = await page.request.get(refreshed.href);
              await route.fulfill({ response: real });
            } catch {
              await route.continue().catch(() => undefined);
            }
          },
        );
        await page.route(
          /\/api\/[^/]+\/vibe\/help-tool(?:\?|$)/,
          async (route) => {
            try {
              const url = new URL(route.request().url());
              if (
                url.hostname !== "localhost" &&
                url.hostname !== "127.0.0.1"
              ) {
                await route.continue();
                return;
              }
              const headers = await route.request().allHeaders();
              const real = await getCatalogFixture(
                url,
                headers["cookie"] ?? "",
              );
              const schema = z.looseObject({
                success: z.literal(true),
                data: z.looseObject({
                  adminCatalogDestinations: z
                    .record(
                      z.string(),
                      z.object({
                        category: z.string(),
                        subCategory: z.string().optional(),
                      }),
                    )
                    .optional(),
                }),
              });
              const parsed = schema.safeParse(JSON.parse(real.body));
              if (!parsed.success) {
                await route.fulfill({
                  status: real.status,
                  body: real.body,
                  contentType: "application/json",
                });
                return;
              }
              const { data } = parsed.data;
              const category = {
                category: "finance",
                subCategory: "Bank reconciliation",
              };
              data.adminCatalogDestinations = {
                ...data.adminCatalogDestinations,
                "bank-privacy": category,
                "bank-privacy-policy": category,
                "bank-privacy-decide": category,
              };
              await route.fulfill({ status: real.status, json: parsed.data });
            } catch {
              await route.continue().catch(() => undefined);
            }
          },
        );
      }
      const route = `/tools/bank-privacy?arg.connectionId=${connectionId}`;
      const openReview = async (sample: string): Promise<void> => {
        const record = page.getByText(sample, { exact: true });
        if (process.env["BANK_PRIVACY_REPLAY_CATALOG"] !== "1") {
          await gotoReady(route, () => record.waitFor());
          return;
        }
        const search = page.locator("#admin-tools-toolbar input").first();
        await gotoReady(route, () =>
          page
            .locator('#admin-tools-toolbar[data-admin-ready="true"]')
            .waitFor(),
        );
        await search.waitFor();
        const catalog = page.waitForResponse(
          (response) =>
            response.ok() &&
            readFields(response.request()).get("query") ===
              "privacy-fixture-refresh",
        );
        await search.fill("privacy-fixture-refresh");
        await catalog;
        const unavailable = page.getByText("This tool is unavailable", {
          exact: true,
        });
        for (
          let attempt = 0;
          attempt < 3 && (await unavailable.isVisible());
          attempt++
        ) {
          await page.evaluate(() =>
            globalThis.dispatchEvent(new PopStateEvent("popstate")),
          );
          await page
            .locator("#admin-tool-bank-privacy")
            .waitFor({ timeout: 5000 })
            .catch(() => undefined);
        }
        await record.waitFor();
      };
      const card = page.locator("[data-review-card]").filter({ visible: true });
      // The inbox shows one transaction at a time; "Later" (L) moves on without deciding.
      const bringUp = async (counterparty: string): Promise<void> => {
        for (let attempt = 0; attempt < 3; attempt++) {
          if (
            (await card.locator("p").first().textContent()) === counterparty
          ) {
            return;
          }
          await card.press("l");
        }
        await card.getByText(counterparty, { exact: true }).waitFor();
      };
      await openReview("Synthetic supplier");
      const shots = "scratchpad/erp/shots/v2/finance";
      const theme = (await page.locator("html.dark").count())
        ? "dark"
        : "light";
      await mkdir(shots, { recursive: true });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.screenshot({
        path: `${shots}/bank-privacy-default-en-desktop-${theme}.png`,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: `${shots}/bank-privacy-default-en-phone-${theme}.png`,
      });
      await page.setViewportSize({ width: 1440, height: 900 });
      await bringUp("Synthetic home expense");
      await card.getByText("Synthetic private text", { exact: true }).waitFor();
      const dec = await capture(endpoint.POST, () => card.press("p"));
      expect(dec.response).toMatchObject({
        success: true,
        data: { result: "private" },
      });
      const [discarded] = await db
        .select()
        .from(bankPrivacyReview)
        .where(
          and(
            eq(bankPrivacyReview.mappingId, mappingId),
            eq(bankPrivacyReview.state, "private"),
          ),
        );
      expect(discarded).toMatchObject({
        evidenceEncrypted: null,
        bookedDate: null,
        signedAmount: null,
        currency: null,
      });
      expect(
        await db
          .select()
          .from(bankStatementLines)
          .where(eq(bankStatementLines.sourceFeed, connectionId)),
      ).toEqual([]);

      await bringUp("Synthetic supplier");
      const approved = await capture(endpoint.POST, () => card.press("b"));
      await page.getByText(t("inboxDone"), { exact: true }).waitFor();
      expect(approved.response).toMatchObject({
        success: true,
        data: { result: "business" },
      });
      const imported = await db
        .select()
        .from(bankStatementLines)
        .where(eq(bankStatementLines.sourceFeed, connectionId));
      expect(imported).toHaveLength(1);
      expect(imported[0]?.description).toBe("Synthetic business expense");

      const old = { ...privateRow, transactionId: "fixture-expired" };
      await screenBankRows(
        { ...scope, rows: [old], dryRun: false },
        logger,
        E2E_LOCALE,
      );
      await db
        .update(bankPrivacyReview)
        .set({ expiresAt: new Date(0) })
        .where(
          and(
            eq(bankPrivacyReview.mappingId, mappingId),
            eq(bankPrivacyReview.state, "review"),
          ),
        );
      await purgeBankPrivacyEvidence(mappingId);
      const [expired] = await db
        .select()
        .from(bankPrivacyReview)
        .where(
          and(
            eq(bankPrivacyReview.mappingId, mappingId),
            eq(bankPrivacyReview.state, "expired"),
          ),
        );
      expect(expired).toMatchObject({
        evidenceEncrypted: null,
        bookedDate: null,
        signedAmount: null,
        currency: null,
      });

      const sent = transactionSchema.parse(
        examples.TransactionDetailsExternalSendExample,
      );
      const bought = transactionSchema.parse(
        examples.TransactionDetailsExample,
      );
      const day = 86_400_000;
      const readWallet = (
        dryRun: boolean,
        reader = actorId,
      ): ReturnType<typeof readWalletIntoReview> =>
        readWalletIntoReview(
          reader,
          { connectionId, from: "2023-11-01", dryRun },
          logger,
          E2E_LOCALE,
          () => ({
            readTransactions: async (from, to) => {
              expect(to - from).toBeLessThan(30 * day);
              return {
                success: true,
                data: [sent, bought].filter(
                  ({ created_date: at }) => at >= from && at <= to,
                ),
              };
            },
            readTransaction: async (id) => ({
              success: true,
              data: id === sent.id ? sent : bought,
            }),
            readDailyEurClose: async () => ({ success: true, data: "40000" }),
          }),
          new Date("2024-01-15"),
        );
      expect((await readWallet(true, outsiderId)).success).toBe(false);
      expect(await readWallet(true)).toMatchObject({
        data: { result: { read: 2, held: 2, known: 0 } },
      });
      const walletRows = (): Promise<
        (typeof bankPrivacyReview.$inferSelect)[]
      > =>
        db
          .select()
          .from(bankPrivacyReview)
          .where(
            and(
              eq(bankPrivacyReview.mappingId, mappingId),
              eq(bankPrivacyReview.state, "review"),
            ),
          );
      expect(await walletRows()).toEqual([]);
      await readWallet(false);
      const stored = await walletRows();
      expect(stored).toHaveLength(2);
      for (const row of stored) {
        expect(row).toMatchObject({ signedAmount: null, currency: null });
      }
      expect(await readWallet(false)).toMatchObject({
        data: { result: { held: 0, known: 2 } },
      });
      // The fixture clock lies in the past, so the stored movements get a live expiry.
      await db
        .update(bankPrivacyReview)
        .set({ expiresAt: new Date(Date.now() + day) })
        .where(
          and(
            eq(bankPrivacyReview.mappingId, mappingId),
            eq(bankPrivacyReview.state, "review"),
          ),
        );
      const periodId = randomUUID();
      const entryId = randomUUID();
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "2023",
        startDate: new Date("2023-01-01"),
        endDate: new Date("2023-12-31"),
      });
      await db.insert(journalEntries).values({
        id: entryId,
        companyId,
        periodId,
        entryNumber: "JE-2023-0001",
        date: new Date("2023-11-14"),
        description: "Fixture supplier paid in BTC",
      });
      await openReview(t("walletTypes.send"));
      await bringUp(t("walletTypes.send"));
      await card.getByText("-0.5001 BTC", { exact: true }).waitFor();
      await card
        .getByText(sent.crypto_transaction_hash ?? "", { exact: false })
        .waitFor();
      await page.screenshot({
        path: `${shots}/bank-privacy-wallet-en-desktop-${theme}.png`,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: `${shots}/bank-privacy-wallet-en-phone-${theme}.png`,
      });
      await page.setViewportSize({ width: 1440, height: 900 });
      await card
        .getByRole("button", { name: t("walletNewEntry"), exact: true })
        .click();
      const purpose = page.locator('input[name="description"]').last();
      await purpose.waitFor();
      expect(await purpose.inputValue()).toBe(
        `${t("walletTypes.send")} -0.5001 BTC`,
      );
      await page
        .getByText("2023", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor({ timeout: 5000 });
      await page.screenshot({
        path: `${shots}/bank-privacy-wallet-entry-en-desktop-${theme}.png`,
      });
      await openReview(t("walletTypes.send"));
      await bringUp(t("walletTypes.send"));
      const sentIdentity =
        (await card.getAttribute("data-review-card")) ?? undefined;
      expect(sentIdentity).toBeDefined();
      if (!sentIdentity) {
        return;
      }
      const decide = (
        input: Pick<
          typeof endpoint.POST.types.RequestOutput,
          "disposition" | "journalEntryId"
        >,
      ): ReturnType<typeof BankPrivacyRepository.post> =>
        BankPrivacyRepository.post(
          { connectionId, identity: sentIdentity, always: false, ...input },
          actorId,
          E2E_LOCALE,
          logger,
        );
      expect((await decide({ disposition: "business" })).success).toBe(false);
      expect(
        (
          await decide({
            disposition: "business",
            journalEntryId: randomUUID(),
          })
        ).success,
      ).toBe(false);
      const booked = await capture(endpoint.POST, async () => {
        await card.press("b");
        await page
          .getByText("Fixture supplier paid in BTC", { exact: true })
          .filter({ visible: true })
          .first()
          .click();
      });
      expect(booked.response).toMatchObject({
        success: true,
        data: { result: "business" },
      });
      await bringUp(t("walletTypes.buy"));
      const kept = await capture(endpoint.POST, () => card.press("p"));
      expect(kept.response).toMatchObject({
        success: true,
        data: { result: "private" },
      });
      expect(await walletRows()).toEqual([]);
      expect(await readWallet(false)).toMatchObject({
        data: { result: { held: 0, known: 2 } },
      });
      const feed = feedTranslation.scopedT(E2E_LOCALE).t;
      const submit = page
        .getByRole("button", { name: feed("wallet.action"), exact: true })
        .filter({ visible: true });
      await gotoReady(
        `/tools/bank-wallet-read?arg.connectionId=${connectionId}&arg.from=2026-01-01`,
        () => submit.waitFor({ timeout: 15_000 }),
      );
      const refused = await capture(walletEndpoint.POST, () => submit.click());
      expect(refused.response.success).toBe(false);
      await page
        .getByText(feed("wallet.notConfigured"))
        .filter({ visible: true })
        .first()
        .waitFor({ timeout: 5000 });
      await page.screenshot({
        path: `${shots}/bank-wallet-read-en-desktop-${theme}.png`,
      });
      // Coins never count into the bank's day totals or its statement.
      expect(
        await db
          .select()
          .from(bankStatementLines)
          .where(eq(bankStatementLines.sourceFeed, connectionId)),
      ).toHaveLength(1);
      expect(
        await db
          .select()
          .from(bankFeedDays)
          .where(
            and(
              eq(bankFeedDays.mappingId, mappingId),
              eq(bankFeedDays.day, "2023-11-14"),
            ),
          ),
      ).toEqual([]);
    },
  );
});
