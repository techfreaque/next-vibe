import { generateKeyPairSync, randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as shellTranslation } from "next-vibe/help-tool/shell/i18n";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { endpointMethod, readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { prepareAtlasCompany } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { workspaceCompanyCookieName } from "@/companies/_shared/workspace-company";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { bankStatementLines } from "../bank/db";
import { bankFeedCheckpoints, bankFeedMappings } from "./db";
import feeds from "./definition";
import { createEnableBankingAdapter } from "./enable-banking/adapter";
import { redirectBankConsent } from "./enable-banking/callback/repository";
import connect from "./enable-banking/connect/definition";
import { connectEnableBanking } from "./enable-banking/connect/repository";
import type { ConsentTransport } from "./enable-banking/consent/client";
import { enableBankingAttempts } from "./enable-banking/consent/db";
import { scopedTranslation as bankTranslation } from "../bank/i18n";
import { scopedTranslation } from "./enable-banking/consent/i18n";
import {
  consentOrigin,
  enableBankingCallbackPath,
} from "./enable-banking/consent/repository";
import { bankPrivacyReview } from "./privacy/db";
import { BankPrivacyRepository } from "./privacy/repository";
import { listBankFeeds, syncBankFeed } from "./repository";
import { contactPartners } from "@/contacts/db";

const scheme =
  process.env["ERP_BANK_CONNECT_SCHEME"] === "light" ? "light" : "dark";
const shellT = shellTranslation.scopedT("en-US").t;
const bankT = bankTranslation.scopedT("en-US").t;

describe("Bank connection wizard", () => {
  const suite = useE2E("finance/bank-connect-wizard");
  for (const [device, width, height] of [
    ["desktop", 1440, 900],
    ["phone", 390, 844],
  ] as const) {
    suite.it(
      `connects Revolut on ${device}, imports by itself, sorts the review inbox and books the open line`,
      async (f) => {
        const { page, baseUrl } = f;
        const locale = "en-US";
        const origin =
          consentOrigin(new URL(baseUrl).origin) ?? "http://localhost:3000";
        const { companyId, userId } = await prepareAtlasCompany(
          f,
          "unbottled.ai (test)",
        );
        const accountId = randomUUID(),
          vendorId = randomUUID(),
          paymentId = randomUUID(),
          journalId = randomUUID(),
          periodId = randomUUID(),
          payableId = randomUUID(),
          uid = randomUUID();
        const today = new Date().toISOString().slice(0, 10);
        const supplier = "Example Hosting";
        const logger = createEndpointLogger(false, locale);
        const t = scopedTranslation.scopedT(locale).t;
        f.cleanup(async () => {
          await db
            .delete(bankStatementLines)
            .where(eq(bankStatementLines.companyId, companyId));
          await db
            .delete(enableBankingAttempts)
            .where(eq(enableBankingAttempts.companyId, companyId));
          await db
            .delete(paymentBills)
            .where(eq(paymentBills.companyId, companyId));
        });
        await db.insert(accountNodes).values([
          {
            id: accountId,
            companyId,
            code: "1210",
            name: "Bank Revolut",
            type: AccountType.ASSET,
            subtype: AccountSubtype.BANK,
          },
          {
            id: payableId,
            companyId,
            code: "2200",
            name: "Payables",
            type: AccountType.LIABILITY,
            subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          },
          {
            id: randomUUID(),
            companyId,
            code: "6800",
            name: "Office supplies",
            type: AccountType.EXPENSE,
            subtype: AccountSubtype.OPEX,
          },
        ]);
        await db
          .insert(contactPartners)
          .values({ isVendor: true, id: vendorId, companyId, name: supplier });
        await db.insert(accountingPeriods).values({
          id: periodId,
          companyId,
          name: "Test period",
          startDate: new Date(today),
          endDate: new Date(today),
        });
        await db.insert(paymentBills).values({
          id: paymentId,
          companyId,
          supplierName: supplier,
          billDate: new Date(today),
          currency: "EUR",
          status: BillStatus.PAID,
          total: 32,
          subtotal: 32,
          metadata: { vendorId },
        });
        await db.insert(journalEntries).values({
          id: journalId,
          companyId,
          periodId,
          entryNumber: "PAY-1210",
          date: new Date(today),
          description: "Hosting bill",
          status: JournalEntryStatus.POSTED,
          sourceType: JournalSourceType.AP_PAYMENT,
          sourceId: paymentId,
        });
        await db.insert(journalEntryLines).values([
          {
            journalEntryId: journalId,
            accountId,
            type: LineType.CREDIT,
            amount: 32,
            currency: "EUR",
          },
          {
            journalEntryId: journalId,
            accountId: payableId,
            type: LineType.DEBIT,
            amount: 32,
            currency: "EUR",
          },
        ]);

        let callback = "",
          expiry = "",
          authorizationStarts = 0,
          transactionReads = 0;
        const key = generateKeyPairSync("rsa", { modulusLength: 2048 })
          .privateKey.export({ type: "pkcs8", format: "pem" })
          .toString();
        const server = Bun.serve({
          hostname: "127.0.0.1",
          port: 0,
          async fetch(req) {
            const url = new URL(req.url);
            switch (url.pathname) {
              case "/application":
                return Response.json({
                  active: true,
                  services: ["AIS"],
                  countries: ["DE", "LT"],
                });
              case "/aspsps":
                return Response.json({
                  aspsps: ["C24", "Revolut"].map((name) => ({
                    name,
                    country: "DE",
                    maximum_consent_validity: 86400,
                    psu_types: ["personal"],
                  })),
                });
              case "/auth": {
                const data = z
                  .object({
                    state: z.string(),
                    redirect_url: z.string(),
                    access: z.object({ valid_until: z.string() }),
                  })
                  .parse(await req.json());
                expect(data.redirect_url).toBe(
                  origin + enableBankingCallbackPath,
                );
                authorizationStarts++;
                if (authorizationStarts === 1) {
                  return Response.json(
                    {
                      error: "REDIRECT_URI_NOT_ALLOWED",
                      message: "Synthetic upstream detail",
                    },
                    { status: 422 },
                  );
                }
                const target = new URL(data.redirect_url);
                target.searchParams.set("state", data.state);
                target.searchParams.set("code", "authorized-fixture");
                callback = target.href;
                expiry = data.access.valid_until;
                return Response.json({
                  url: "https://tilisy.enablebanking.com/ais/test-consent",
                });
              }
              case "/sessions":
                return Response.json({
                  session_id: randomUUID(),
                  aspsp: { name: "Revolut", country: "DE" },
                  psu_type: "personal",
                  access: { valid_until: expiry },
                  accounts: [{ uid, currency: "EUR" }],
                });
              case `/accounts/${uid}/transactions`: {
                transactionReads++;
                const from = url.searchParams.get("date_from") ?? "";
                const to = url.searchParams.get("date_to") ?? "";
                return Response.json({
                  transactions: (from <= today && today <= to
                    ? [supplier, "Private groceries", "Unrecognized shop"]
                    : []
                  ).map((name, i) => ({
                    entry_reference: `fixture-${i}`,
                    booking_date: today,
                    status: "BOOK",
                    transaction_amount: {
                      currency: "EUR",
                      amount: i === 0 ? "32.00" : "7.00",
                    },
                    credit_debit_indicator: "DBIT",
                    creditor: { name },
                    remittance_information: [
                      i === 0 ? "Hosting bill" : "private test narrative",
                    ],
                  })),
                });
              }
              default:
                return new Response(null, { status: 404 });
            }
          },
        });
        f.cleanup(async () => {
          await server.stop(true);
        });
        const upstream: ConsentTransport = (path, init) => {
          // oxlint-disable-next-line restricted/no-raw-fetch -- test-owned loopback bank server
          return fetch(new URL(path, server.url), init);
        };
        await f.context.addCookies([
          {
            url: baseUrl,
            name: workspaceCompanyCookieName(userId),
            value: companyId,
          },
        ]);
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width, height });
        await page.addInitScript((theme) => {
          // oxlint-disable-next-line restricted/no-browser-globals -- Playwright runs this before the app loads
          localStorage.setItem("theme_v2", theme);
        }, scheme);
        await page.route("https://tilisy.enablebanking.com/**", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: `<!doctype html><html lang="en" style="color-scheme:dark;font:18px system-ui"><title>Test bank consent</title><main style="max-width:32rem;margin:12vh auto;padding:1.5rem"><p>Enable Banking test fixture</p><h1>Revolut Personal</h1><p>Allow read-only access to the EUR account?</p><a href="${callback.replace(origin, baseUrl).replaceAll("&", "&amp;")}">Approve read access</a></main></html>`,
          }),
        );
        await page.route(
          (url) => url.pathname === enableBankingCallbackPath,
          async (route) => {
            const response = await redirectBankConsent(
              new Request(route.request().url().replace(baseUrl, origin)),
              origin,
              upstream,
            );
            const headers = Object.fromEntries(response.headers);
            if (headers["location"]) {
              // Keep the registered callback origin in the service fixture and the test browser on this Atlas.
              headers["location"] = headers["location"].replace(origin, baseUrl);
            }
            await route.fulfill({
              status: response.status,
              headers,
            });
          },
        );
        await page.route(
          (url) => url.pathname.endsWith("/enable-banking/connect"),
          async (route) => {
            const input = connect.POST.requestSchema.parse(
              route.request().postDataJSON(),
            );
            expect(input).toMatchObject({
              companyId,
              ledgerAccountId: accountId,
              bankName: "Revolut",
              bankCountry: "DE",
              personal: true,
            });
            const res = await connectEnableBanking(
              input,
              userId,
              logger,
              locale,
              t,
              upstream,
              origin,
            );
            await route.fulfill({
              status: res.success ? 200 : res.errorType.errorCode,
              json: res,
            });
          },
        );
        await page.route(
          (url) => url.pathname.endsWith("/finance/bank-connections"),
          async (route) => {
            const request = route.request();
            const params = readFields(request);
            if (endpointMethod(request) === "GET") {
              const input = feeds.GET.requestSchema.parse({
                companyId: params.get("companyId"),
                directoryCountry: params.get("directoryCountry") ?? undefined,
                directoryPersonal: params.has("directoryPersonal")
                  ? params.get("directoryPersonal") === "true"
                  : undefined,
              });
              expect(input.companyId).toBe(companyId);
              const res = await listBankFeeds(
                input.companyId,
                userId,
                false,
                logger,
                locale,
                input.directoryCountry,
                input.directoryPersonal,
                () => upstream,
              );
              return route.fulfill({
                status: res.success ? 200 : res.errorType.errorCode,
                json: res,
              });
            }
            const input = feeds.POST.requestSchema.parse(
              request.postDataJSON(),
            );
            expect(input.companyId).toBe(companyId);
            expect(input.matchedOnly).toBe(false);
            const res = await syncBankFeed(
              userId,
              input,
              logger,
              locale,
              (reference) =>
                createEnableBankingAdapter(
                  "test-app",
                  key,
                  reference,
                  (url, init) => upstream(url.pathname + url.search, init),
                ),
            );
            expect(res.success).toBe(true);
            if (res.success && !input.setupOnly) {
              // No rules yet: nothing is dropped, every movement waits for the owner.
              expect(res.data.result).toMatchObject({
                discardedCount: 0,
                eligibleBookings: 0,
                held: 3,
              });
              expect(JSON.stringify(res)).not.toContain(
                "private test narrative",
              );
            }
            return route.fulfill({
              status: res.success ? 200 : res.errorType.errorCode,
              json: res,
            });
          },
        );
        const shot = async (name: string): Promise<void> => {
          if (process.env["ERP_BANK_CONNECT_SHOTS"] !== "1") {
            return;
          }
          const dir =
            process.env["ERP_BANK_CONNECT_SHOTS_DIR"] ??
            "scratchpad/claude/bank-ux-1209/connect";
          await mkdir(dir, { recursive: true });
          if (name === "16-statement") {
            const visibleRow = page
              .getByText(supplier, { exact: true })
              .filter({ visible: true })
              .last();
            await visibleRow.scrollIntoViewIfNeeded();
          }
          await page
            .getByRole("listbox")
            .filter({ visible: true })
            .waitFor({ state: "hidden" });
          await page.screenshot({
            animations: "disabled",
            path: `${dir}/${name}-${device}-${scheme}.png`,
          });
        };
        const button = (name: string): Locator =>
          page
            .getByRole("button", { name, exact: true })
            .filter({ visible: true })
            .last();
        await f.gotoReady("/tools", () =>
          page
            .locator('[data-tools-launcher] [data-tools-app="bank"]')
            .waitFor(),
        );
        await waitForToolsShell(page);
        await shot("01-admin");
        await page.locator('[data-tools-app="bank"]').click();
        await page.waitForURL((url) => /\/tools\/.+/.test(url.pathname));
        // Desktop shows the app's menus in the top bar, phones fold them into
        // one menu. A menu with a single visible entry is a plain link.
        const link = page
          .locator('a[data-tools-route="bank-connections"]')
          .filter({ visible: true });
        const menu = page
          .locator('[data-tools-menu="appMenuBankAccounts"]')
          .or(
            page.getByRole("button", {
              name: shellT("appMenu", { app: "Bank" }),
              exact: true,
            }),
          )
          .filter({ visible: true });
        await link.or(menu).first().waitFor();
        if (await link.isVisible()) {
          await shot("02-finance");
          await link.click();
        } else {
          await menu.first().click();
          const entry = page
            .getByRole("menuitem")
            .filter({
              has: page.locator('[data-tools-route="bank-connections"]'),
            })
            .filter({ visible: true })
            .first();
          await entry.waitFor();
          await shot("02-finance");
          await entry.click();
        }
        await button("Connect bank").waitFor();
        await shot("03-connections");
        await button("Connect bank").click();
        await page
          .getByRole("combobox", { name: "Bank country", exact: true })
          .click();
        await page
          .getByRole("option", { name: "Germany", exact: true })
          .click();
        await page.getByLabel("Search for your bank").fill("C24 Bank");
        await button("C24").click();
        await shot("04-c24");
        await button("Choose ledger account").click();
        // No ledger account carries the C24 name: the wizard offers one inline, prefilled.
        await button("Create a new bank ledger account").click();
        expect(await page.getByLabel("Account name").inputValue()).toBe(
          "Bank C24",
        );
        expect(await page.getByLabel("Account code").inputValue()).toBe("1211");
        await shot("04b-create-ledger");
        await button("Create and use").click();
        await page
          .getByRole("combobox", { name: "Ledger bank account" })
          .getByText("1211 · Bank C24")
          .waitFor();
        await shot("04c-created-ledger");
        // Going back keeps the wizard; nothing is asked twice.
        await button("Back to bank").click();
        await page.getByLabel("Search for your bank").fill("Revolut");
        await button("Revolut").click();
        await shot("05-revolut");
        await button("Choose ledger account").click();
        // The ledger account named after the bank is preselected.
        await page
          .getByRole("combobox", { name: "Ledger bank account" })
          .getByText("1210 · Bank Revolut")
          .waitFor();
        await page
          .getByText("Suggested because the name matches your bank.")
          .waitFor();
        await shot("06-ledger");
        await button("Start bank authorization").click();
        await page
          .getByText(t("redirectNotRegistered"), { exact: true })
          .waitFor();
        await button("Start bank authorization").click();
        const bankLink = page.getByRole("link", {
          name: "Continue to your bank",
          exact: true,
        });
        await bankLink.waitFor();
        expect(await bankLink.getAttribute("href")).toBe(
          "https://tilisy.enablebanking.com/ais/test-consent",
        );
        await shot("07-authorize");
        await bankLink.click();
        const approve = page.getByRole("link", { name: "Approve read access" });
        await approve.waitFor();
        await shot("08-test-bank");
        await approve.click();
        // Back from the bank: the feed is already bound and the first import runs by itself.
        await page.getByText("Bank connected", { exact: true }).waitFor();
        await button("Review now (3)").waitFor();
        await shot("09-imported");
        const [mapping] = await db
          .select()
          .from(bankFeedMappings)
          .where(eq(bankFeedMappings.companyId, companyId));
        expect(mapping?.accountId).toBe(accountId);
        expect(transactionReads).toBeGreaterThan(0);
        expect(
          await db
            .select()
            .from(bankStatementLines)
            .where(eq(bankStatementLines.companyId, companyId)),
        ).toHaveLength(0);
        await button("Review now (3)").click();
        const card = page
          .locator("[data-review-card]")
          .filter({ visible: true });
        await card.waitFor();
        const decideCurrent = async (): Promise<string> => {
          const name = (await card.locator("p").first().textContent()) ?? "";
          if (name === supplier) {
            // The supplier is suggested from the bank text and remembered with the decision.
            await card.getByRole("button", { name: supplier }).waitFor();
            await shot("10-review-supplier");
            await card.press("b");
          } else if (name === "Private groceries") {
            await card.press("p");
          } else {
            await card.getByLabel("Remember for next time").click();
            await card.getByLabel("Recognize by").fill("Unrecognized");
            await shot("11-review-alias");
            await card.getByRole("button", { name: /^Business/ }).click();
          }
          await page
            .locator("[data-review-status]")
            .filter({ hasText: name })
            .first()
            .waitFor();
          // The next card replaces this one (or the inbox is empty).
          await page.waitForFunction((decidedName) => {
            const current = [
              ...document.querySelectorAll("[data-review-card]"),
            ].find((el) => el.checkVisibility());
            return current?.querySelector("p")?.textContent !== decidedName;
          }, name);
          return name;
        };
        const decided = [
          await decideCurrent(),
          await decideCurrent(),
          await decideCurrent(),
        ];
        expect(decided.toSorted()).toEqual(
          [supplier, "Private groceries", "Unrecognized shop"].toSorted(),
        );
        await page
          .getByText("Nothing left to review", { exact: true })
          .waitFor();
        await shot("12-review-done");
        if (!mapping) {
          expect(mapping).toBeDefined();
          return;
        }
        const rules = await BankPrivacyRepository.get(
          { connectionId: mapping.consentAccountId },
          userId,
          locale,
          logger,
        );
        expect(rules.success && rules.data.rules).toEqual(
          expect.arrayContaining([
            {
              field: "counterparty",
              match: "equals",
              literal: supplier,
              result: "business",
              supplierId: vendorId,
            },
            {
              field: "counterparty",
              match: "contains",
              literal: "Unrecognized",
              result: "business",
            },
          ]),
        );
        const lines = await db
          .select()
          .from(bankStatementLines)
          .where(eq(bankStatementLines.companyId, companyId));
        expect(lines.map((line) => line.counterparty).toSorted()).toEqual(
          [supplier, "Unrecognized shop"].toSorted(),
        );
        expect(
          lines.find((line) => line.counterparty === supplier)?.matchedAt,
        ).toBeTruthy();
        expect(
          JSON.stringify(
            await db
              .select({
                state: bankPrivacyReview.state,
                evidence: bankPrivacyReview.evidenceEncrypted,
              })
              .from(bankPrivacyReview)
              .where(eq(bankPrivacyReview.mappingId, mapping.id)),
          ),
        ).not.toContain('"evidence":"');
        // Matching: the open line gets the reconciliation screen, booked to an expense account.
        await f.gotoReady(
          `/tools/bank-statement-lines?arg.companyId=${companyId}&arg.accountId=${accountId}`,
          () => waitForToolsShell(page),
        );
        await button(bankT("workList.start", { count: "1" })).click();
        const reconcile = page
          .locator("[data-reconcile-line]")
          .filter({ visible: true });
        await reconcile.waitFor();
        await reconcile.getByText("Unrecognized shop").waitFor();
        await page
          .getByText(bankT("workList.overview", { open: 1, done: 1, total: 2 }), {
            exact: true,
          })
          .waitFor();
        await button(bankT("reconcile.moreOptions")).click();
        await button(bankT("reconcile.createDrawing")).waitFor();
        await button(bankT("reconcile.moreOptions")).click();
        await shot("13-reconcile");
        await page
          .getByRole("combobox", { name: bankT("reconcile.bookTo"), exact: true })
          .click();
        await page
          .getByRole("option", {
            name: "Office supplies, postage and other costs Office supplies",
            exact: true,
          })
          .click();
        await shot("14-reconcile-book");
        await button(bankT("reconcile.book")).click();
        await button(bankT("reconcile.openEntry")).waitFor();
        await button(bankT("reconcile.undoBooking")).waitFor();
        await page
          .getByText(bankT("workList.overview", { open: 0, done: 2, total: 2 }), {
            exact: true,
          })
          .waitFor();
        await shot("15-reconciled");
        const [booked] = await db
          .select()
          .from(bankStatementLines)
          .where(
            and(
              eq(bankStatementLines.companyId, companyId),
              eq(bankStatementLines.counterparty, "Unrecognized shop"),
            ),
          );
        expect(booked?.matchedAt).toBeTruthy();
        await db
          .update(companyMembers)
          .set({ role: CompanyMemberRole.VIEWER })
          .where(
            and(
              eq(companyMembers.companyId, companyId),
              eq(companyMembers.userId, userId),
            ),
          );
        const denied = await BankPrivacyRepository.post(
          {
            connectionId: mapping.consentAccountId,
            identity: "0".repeat(64),
            disposition: "private",
            always: false,
          },
          userId,
          locale,
          logger,
        );
        expect(!denied.success && denied.errorType.errorCode).toBe(403);
      },
      240_000,
    );
  }
});
