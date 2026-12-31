import { expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { readSupplierBankGaps } from "@/finance/supplier-evidence/awaiting-bank";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import { paymentBills } from "@/payment/db";
import { BillListStatus, BillStatus } from "@/payment/enum";

import { BillListRepository } from "./repository";

test("bill list joins UUID settlements and separates paid receipts from payable bills", async () => {
  const admin = await resolveTestAdminUser();
  const logger = createEndpointLogger(false, defaultLocale);
  const companyId = crypto.randomUUID();
  const vendorId = crypto.randomUUID();
  const receiptId = crypto.randomUUID();
  const payableId = crypto.randomUUID();
  const billDate = new Date("2026-12-16T00:00:00Z");
  const dueDate = new Date("2027-01-15T00:00:00Z");
  const supplierName = "Supplier receipt fixture";
  try {
    await db.insert(companies).values({
      id: companyId,
      ownerUserId: admin.id,
      name: supplierName,
      type: CompanyType.B2B,
      currency: "EUR",
    });
    await db.insert(companyMembers).values({
      companyId,
      userId: admin.id,
      role: CompanyMemberRole.OWNER,
    });
    await db.insert(contactPartners).values({
      id: vendorId,
      companyId,
      name: supplierName,
      isVendor: true,
    });
    const bill = { companyId, vendorId, supplierName, billDate, dueDate, currency: "EUR" } satisfies Partial<typeof paymentBills.$inferInsert>;
    await db.insert(paymentBills).values([
      { ...bill, id: receiptId, total: 40, status: BillStatus.DRAFT },
      { ...bill, id: payableId, total: 12, status: BillStatus.APPROVED },
    ]);
    await db.insert(supplierEvidenceRecords).values({
      id: crypto.randomUUID(),
      companyId,
      vendorId,
      sourceScope: `vendor:${vendorId}:fund`,
      externalReference: "RECEIPT-1",
      digest: "fixture",
      kind: "fundBill",
      date: billDate,
      grossAmount: "40.0000",
      taxAmount: "0",
      currency: "EUR",
      description: supplierName,
      debitAccountId: crypto.randomUUID(),
      billId: receiptId,
      recordedByUserId: admin.id,
    });

    const request = { companyId, page: 1, pageSize: 1 };
    const all = await BillListRepository.listBills(admin.id, request, logger);
    expect(all).toMatchObject({
      success: true,
      data: {
        totalCount: 2,
        collectionTotals: [{ currency: "EUR", amount: expect.stringMatching(/^52(?:\.0+)?$/u) }],
        collectionOpenTotals: [{ currency: "EUR", amount: expect.stringMatching(/^12(?:\.0+)?$/u) }],
      },
    });
    const waiting = await BillListRepository.listBills(
      admin.id,
      { ...request, status: BillListStatus.AWAITING_BANK },
      logger,
    );
    expect(waiting).toMatchObject({
      success: true,
      data: { bills: [{ id: receiptId, status: BillListStatus.AWAITING_BANK, dueDate: null, openAmount: 0 }] },
    });
    const unpaid = await BillListRepository.listBills(
      admin.id,
      { ...request, unpaid: true },
      logger,
    );
    expect(unpaid).toMatchObject({
      success: true,
      data: { totalCount: 1, bills: [{ id: payableId, dueDate, openAmount: 12 }] },
    });
    // Bun runs tests in UTC, a developer's or customer's server may not.
    const timeZone = process.env.TZ;
    process.env.TZ = "Europe/Berlin";
    try {
      expect(new Date(2026, 0, 1).toISOString()).toBe("2025-12-31T23:00:00.000Z");
      expect(
        await BillListRepository.listBills(admin.id, { ...request, unpaid: true }, logger),
      ).toMatchObject({ success: true, data: { bills: [{ id: payableId, dueDate }] } });
    } finally {
      process.env.TZ = timeZone ?? "UTC";
    }
    for (const [due, totalCount] of [
      ["2099-01-01T00:00:00Z", 0],
      ["2020-01-01T00:00:00Z", 1],
    ] as const) {
      await db
        .update(paymentBills)
        .set({ dueDate: new Date(due) })
        .where(eq(paymentBills.id, payableId));
      expect(
        await BillListRepository.listBills(admin.id, { ...request, overdue: true }, logger),
      ).toMatchObject({ success: true, data: { totalCount } });
    }
    const draft = await BillListRepository.listBills(
      admin.id,
      { ...request, status: BillStatus.DRAFT },
      logger,
    );
    expect(draft).toMatchObject({ success: true, data: { totalCount: 0 } });
    expect(await readSupplierBankGaps(new Date("2026-12-21T23:59:59Z"), [companyId])).toEqual([]);
    expect(await readSupplierBankGaps(new Date("2026-12-22T00:00:00Z"), [companyId])).toMatchObject([
      { supplier: supplierName, receiptCount: 1, oldest: "2026-12-16" },
    ]);
  } finally {
    await db.delete(supplierEvidenceRecords).where(eq(supplierEvidenceRecords.companyId, companyId));
    await db.delete(paymentBills).where(eq(paymentBills.companyId, companyId));
    await db.delete(contactPartners).where(eq(contactPartners.companyId, companyId));
    await db.delete(companies).where(eq(companies.id, companyId));
  }
});
