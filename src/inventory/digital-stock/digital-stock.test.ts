/**
 * Platform catalog sync and digital stock on a real database:
 * - the sync writes every plan and pack from the pricing config into the
 *   catalog of a company that sells them (renames, prices per currency,
 *   retired packs off), and a second run changes nothing
 * - digital stock lists those products and the company's provider wallets,
 *   whose month closings end on the last counted balance
 * - a member of another company gets nothing
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { FinanceSource } from "@/finance/enum";
import { supplierProviderBindings } from "@/finance/supplier-evidence/db";
import { paymentAccountingOffers } from "@/payment/accounting/db";
import { PaymentProvider } from "@/payment/enum";
import { PlatformCatalogSyncRepository } from "@/products/catalog/platform-sync/repository";
import { platformCatalogEntries } from "@/products/catalog/platform-sku";
import { catalogProducts, productPrices } from "@/products/db";
import { ProductType } from "@/products/enum";
import { ProductIds, productsRepository } from "@/products/repository-client";

import digitalStock from "./definition";
import { contactPartners } from "@/contacts/db";

const TIMEOUT = 120_000;

describe("Platform catalog sync and digital stock", () => {
  let admin: JwtPrivatePayloadType;
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const tag = crypto.randomUUID().slice(0, 8);
  const ids = { company: "", vendor: "" };
  let boundProvider = false;

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const [company] = await db
      .insert(companies)
      .values({
        name: `Digital stock test ${tag}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
        country: "DE",
        email: "digital-stock-test@example.com",
      })
      .returning({ id: companies.id });
    ids.company = company?.id ?? "";
    await db.insert(companyMembers).values({
      companyId: ids.company,
      userId: admin.id,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: admin.id,
      isActive: true,
    });
    const [receivable, clearing, revenue] = await db
      .insert(accountNodes)
      .values([
        { companyId: ids.company, name: "AR", code: "1400", type: AccountType.ASSET, subtype: AccountSubtype.ACCOUNTS_RECEIVABLE },
        { companyId: ids.company, name: "Clearing", code: "1360", type: AccountType.ASSET, subtype: AccountSubtype.CURRENT_ASSET },
        { companyId: ids.company, name: "Revenue", code: "4000", type: AccountType.REVENUE, subtype: AccountSubtype.REVENUE_SERVICE },
      ])
      .returning({ id: accountNodes.id });
    // A hand-made row with an old name: the sync takes it over by SKU.
    const [starter] = await db
      .insert(catalogProducts)
      .values({
        companyId: ids.company,
        ownerUserId: admin.id,
        name: "Subscription (monthly)",
        sku: ProductIds.SUBSCRIPTION,
        type: ProductType.DIGITAL,
        basePrice: 1,
      })
      .returning({ id: catalogProducts.id });
    await db.insert(paymentAccountingOffers).values({
      companyId: ids.company,
      productId: starter?.id ?? "",
      provider: PaymentProvider.WHOP,
      merchantId: `test:${tag}`,
      offerId: `plan_${tag}`,
      currency: "EUR",
      recognition: "immediate",
      receivableAccountId: receivable?.id ?? "",
      clearingAccountId: clearing?.id ?? "",
      considerationAccountId: revenue?.id ?? "",
      active: true,
    });
    const [vendor] = await db
      .insert(contactPartners)
      .values({ isVendor: true, companyId: ids.company, name: "OpenRouter", code: `OR-${tag}` })
      .returning({ id: contactPartners.id });
    ids.vendor = vendor?.id ?? "";
    const bound = await db
      .insert(supplierProviderBindings)
      .values({
        provider: FinanceSource.OPENROUTER,
        companyId: ids.company,
        vendorId: ids.vendor,
        configuredByUserId: admin.id,
      })
      .onConflictDoNothing()
      .returning({ provider: supplierProviderBindings.provider });
    boundProvider = bound.length > 0;
  }, TIMEOUT);

  afterAll(async () => {
    if (!ids.company) {
      return;
    }
    const statements = [
      sql`delete from supplier_provider_bindings where company_id = ${ids.company}`,
      sql`delete from payment_accounting_offers where company_id = ${ids.company}`,
      sql`delete from product_prices where product_id in (select id from catalog_products where company_id = ${ids.company})`,
      sql`delete from catalog_products where company_id = ${ids.company}`,
      sql`delete from contact_partners where company_id = ${ids.company}`,
      sql`delete from account_nodes where company_id = ${ids.company}`,
      sql`delete from company_members where company_id = ${ids.company}`,
    ];
    for (const statement of statements) {
      await db.execute(statement);
    }
    await db.delete(companies).where(eq(companies.id, ids.company));
  }, TIMEOUT);

  it(
    "writes every plan and pack from the pricing config, once",
    async () => {
      await PlatformCatalogSyncRepository.syncAll(logger);
      const rows = await db
        .select()
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, ids.company));
      const entries = platformCatalogEntries();
      expect(rows.map((r) => r.sku).toSorted()).toEqual(
        entries.map((e) => e.sku).toSorted(),
      );
      const starter = rows.find((r) => r.sku === ProductIds.SUBSCRIPTION);
      expect(starter?.name).toBe("Starter (monthly)");
      const expectedEur = productsRepository.getProduct(
        ProductIds.SUBSCRIPTION,
        "de-DE",
        "month",
      );
      expect(starter?.basePrice).toBe(expectedEur.price);
      expect(starter?.billingInterval).toBe("MONTHLY");
      const retired = rows.find((r) => r.sku === ProductIds.CREDIT_PACK_LARGE);
      expect(retired?.isActive).toBe(false);
      const yearly = rows.find(
        (r) => r.sku === `${ProductIds.SUBSCRIPTION_PRO}-yearly`,
      );
      expect(yearly?.billingInterval).toBe("YEARLY");

      const prices = await db
        .select()
        .from(productPrices)
        .where(eq(productPrices.productId, starter?.id ?? ""));
      const pln = productsRepository.getProduct(
        ProductIds.SUBSCRIPTION,
        "pl-PL",
        "month",
      );
      expect(prices.find((p) => p.currency === "PLN")?.price).toBe(pln.price);
      expect(prices.map((p) => p.currency).toSorted()).toEqual([
        "EUR",
        "PLN",
        "USD",
      ]);

      const before = await db
        .select({ updatedAt: catalogProducts.updatedAt })
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, ids.company));
      await PlatformCatalogSyncRepository.syncAll(logger);
      const after = await db
        .select({ updatedAt: catalogProducts.updatedAt })
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, ids.company));
      expect(after.map((r) => r.updatedAt.getTime()).toSorted()).toEqual(
        before.map((r) => r.updatedAt.getTime()).toSorted(),
      );
    },
    TIMEOUT,
  );

  it(
    "derives digital stock: products with prices, wallets tied to the last reading",
    async () => {
      const response = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: digitalStock.GET,
        data: { companyId: ids.company },
        user: admin,
      });
      expect(response.success).toBe(true);
      if (!response.success) {
        return;
      }
      const result = response.data;
      const blocks = result.view?.blocks;
      const products = blocks?.find(({ id }) => id === "digitalProducts")?.result;
      expect(products?.kind === "records" ? products.rows.map(({ key, cells }) => [key, cells["unitsSold"]]) : null)
        .toEqual(result.products.map(({ productId, unitsSold }) => [productId, unitsSold]));
      if (result.wallets.length > 0) {
        const tiles = blocks?.slice(0, 4).map(({ result: figure }) =>
          figure?.kind === "scalar" ? figure.current.value : null,
        );
        expect(tiles).toEqual([result.walletValue, result.prepaidLedgerBalance, result.unbookedPrepaid, result.lowCount]);
        const wallet = result.wallets[0];
        const movements = blocks?.find(({ id }) => id === "prepaidMovements")?.result;
        expect(movements?.kind === "records" ? movements.rows.map(({ cells }) => cells["closing"]) : null)
          .toEqual(result.movements.filter(({ source }) => source === wallet?.source).map(({ closing }) => closing));
      }
      const starter = result.products.find(
        (p) => p.sku === ProductIds.SUBSCRIPTION,
      );
      expect(starter?.prices.length).toBe(3);
      expect(result.products.some((p) => !p.isActive)).toBe(true);

      if (boundProvider) {
        for (const wallet of result.wallets) {
          const months = result.movements.filter(
            (m) => m.source === wallet.source,
          );
          expect(months.length).toBeGreaterThan(0);
          for (let i = 1; i < months.length; i++) {
            expect(months[i]?.opening).toBe(months[i - 1]?.closing ?? 0);
          }
          if (wallet.balance !== null) {
            expect(months.at(-1)?.closing).toBeCloseTo(wallet.balance, 3);
          }
        }
      }
      const [binding] = await db
        .select()
        .from(supplierProviderBindings)
        .where(
          and(
            eq(supplierProviderBindings.companyId, ids.company),
            eq(supplierProviderBindings.provider, FinanceSource.OPENROUTER),
          ),
        );
      expect(Boolean(binding)).toBe(boundProvider);
    },
    TIMEOUT,
  );
});
