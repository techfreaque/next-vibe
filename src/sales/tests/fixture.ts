/**
 * Disposable company for the sales tests: chart of accounts, an open
 * accounting period, a warehouse stocked at a known cost, a customer partner
 * and members per role. Real database; cleanup removes everything it made.
 */

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { accountingPeriods, accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { stockLevels, warehouses } from "@/inventory/db";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

/** Weighted average cost of the stocked product. */
export const STOCK_UNIT_COST = 4.5;
export const STOCK_ON_HAND = 20;

export interface SalesFixture {
  companyId: string;
  partnerId: string;
  warehouseId: string;
  goodsProductId: string;
  serviceProductId: string;
  accounts: {
    receivable: string;
    bank: string;
    inventory: string;
    vatPayable: string;
    revenue: string;
    cogs: string;
  };
}

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export async function createSalesFixture(opts: {
  ownerUserId: string;
  name: string;
  members?: { userId: string; role: MemberRole }[];
  withChart?: boolean;
}): Promise<SalesFixture | null> {
  const [company] = await db
    .insert(companies)
    .values({
      name: opts.name,
      type: CompanyType.B2B,
      ownerUserId: opts.ownerUserId,
      currency: "EUR",
      country: "DE",
      vatNumber: "DE123456789",
      taxId: "12/345/67890",
      addressLine1: "Musterstrasse 1",
      city: "Berlin",
      postalCode: "10115",
      email: "sales-test@example.com",
    })
    .returning({ id: companies.id });
  if (!company) {
    return null;
  }
  const companyId = company.id;
  await db.insert(companyMembers).values([
    {
      companyId,
      userId: opts.ownerUserId,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    },
    ...(opts.members ?? []).map((member) => ({
      companyId,
      userId: member.userId,
      role: member.role,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    })),
  ]);

  const account = async (
    code: string,
    name: string,
    type: (typeof AccountType)[keyof typeof AccountType],
    subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype],
  ): Promise<string> => {
    const [row] = await db
      .insert(accountNodes)
      .values({ companyId, code, name, type, subtype })
      .returning({ id: accountNodes.id });
    return row?.id ?? "";
  };
  const withChart = opts.withChart ?? true;
  const accounts = withChart
    ? {
        bank: await account(
          "1200",
          "Bank",
          AccountType.ASSET,
          AccountSubtype.BANK,
        ),
        receivable: await account(
          "1400",
          "Receivables",
          AccountType.ASSET,
          AccountSubtype.ACCOUNTS_RECEIVABLE,
        ),
        inventory: await account(
          "3980",
          "Inventory",
          AccountType.ASSET,
          AccountSubtype.INVENTORY,
        ),
        vatPayable: await account(
          "1776",
          "VAT payable",
          AccountType.LIABILITY,
          AccountSubtype.VAT_PAYABLE,
        ),
        revenue: await account(
          "8400",
          "Sales",
          AccountType.REVENUE,
          AccountSubtype.REVENUE_SALES,
        ),
        cogs: await account(
          "5000",
          "Cost of goods sold",
          AccountType.EXPENSE,
          AccountSubtype.COGS,
        ),
      }
    : {
        bank: "",
        receivable: "",
        inventory: "",
        vatPayable: "",
        revenue: "",
        cogs: "",
      };
  if (withChart) {
    const now = new Date();
    await db.insert(accountingPeriods).values({
      companyId,
      name: "Sales test period",
      startDate: new Date(now.getTime() - 40 * 86_400_000),
      endDate: new Date(now.getTime() + 40 * 86_400_000),
    });
  }

  const [warehouse] = await db
    .insert(warehouses)
    .values({
      companyId,
      name: "Main",
      code: "WH-1",
      isDefault: true,
      negativeStockPolicy: "BLOCK",
    })
    .returning({ id: warehouses.id });
  const [goods] = await db
    .insert(catalogProducts)
    .values({
      ownerUserId: opts.ownerUserId,
      companyId,
      name: "Steel bracket",
      type: ProductType.PHYSICAL,
      basePrice: 10,
      currency: "EUR",
    })
    .returning({ id: catalogProducts.id });
  const [service] = await db
    .insert(catalogProducts)
    .values({
      ownerUserId: opts.ownerUserId,
      companyId,
      name: "Installation",
      type: ProductType.SERVICE,
      basePrice: 50,
      currency: "EUR",
    })
    .returning({ id: catalogProducts.id });
  const [partner] = await db
    .insert(contactPartners)
    .values({
      companyId,
      name: "Acme Buyer GmbH",
      email: "buyer@example.com",
      isCustomer: true,
      addressLine1: "Kundenweg 2",
      city: "Hamburg",
      postalCode: "20095",
      country: "DE",
      vatNumber: "DE987654321",
    })
    .returning({ id: contactPartners.id });
  if (!warehouse || !goods || !service || !partner) {
    return null;
  }
  await db.insert(stockLevels).values({
    warehouseId: warehouse.id,
    productId: goods.id,
    quantityOnHand: STOCK_ON_HAND,
    unitCost: STOCK_UNIT_COST,
  });

  return {
    companyId,
    partnerId: partner.id,
    warehouseId: warehouse.id,
    goodsProductId: goods.id,
    serviceProductId: service.id,
    accounts,
  };
}

/** Delete everything the fixture and the flow created. Safe to call twice. */
export async function deleteSalesFixture(companyId: string): Promise<void> {
  const statements = [
    sql`delete from sales_order_invoices where order_id in (select id from sales_orders where company_id = ${companyId})`,
    sql`delete from sales_delivery_lines where delivery_id in (select d.id from sales_deliveries d join sales_orders o on o.id = d.order_id where o.company_id = ${companyId})`,
    sql`delete from sales_deliveries where order_id in (select id from sales_orders where company_id = ${companyId})`,
    sql`delete from sales_order_lines where order_id in (select id from sales_orders where company_id = ${companyId})`,
    sql`delete from sales_orders where company_id = ${companyId}`,
    sql`delete from stock_movements where warehouse_id in (select id from warehouses where company_id = ${companyId})`,
    sql`delete from stock_levels where warehouse_id in (select id from warehouses where company_id = ${companyId})`,
    sql`delete from warehouses where company_id = ${companyId}`,
    sql`delete from payment_invoice_receipts where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    sql`delete from payment_invoice_lines where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    sql`delete from payment_invoices where company_id = ${companyId}`,
    sql`delete from payment_estimate_lines where estimate_id in (select id from payment_estimates where company_id = ${companyId})`,
    sql`delete from payment_estimates where company_id = ${companyId}`,
    sql`delete from journal_entry_lines where journal_entry_id in (select id from journal_entries where company_id = ${companyId})`,
    sql`delete from journal_entries where company_id = ${companyId}`,
    sql`delete from accounting_periods where company_id = ${companyId}`,
    sql`delete from account_nodes where company_id = ${companyId}`,
    sql`delete from catalog_products where company_id = ${companyId}`,
    sql`delete from contact_partners where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}
