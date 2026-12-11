/**
 * Workspace attention on a real database: company counts for a plain member,
 * platform items only for platform admins, nothing for other companies.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import type { AttentionItemKey } from "./constants";
import definition from "./definition";

const TIMEOUT = 60_000;
const PLATFORM_KEYS: readonly AttentionItemKey[] = [
  "unresolvedErrors",
  "openSupportTickets",
  "subscriptionsCanceledToday",
];

describe("workspace attention", () => {
  let admin: JwtPrivatePayloadType;
  let member: JwtPrivatePayloadType;
  let companyId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await createTestUser(
      `attention-member-${tag}@example.com`,
      "Attention Member",
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    member = created.data.user;
    cleanups.push(() => deleteTestUser(member.id));

    const [company] = await db
      .insert(companies)
      .values({
        name: `Attention test ${tag}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
        country: "DE",
        email: "attention-test@example.com",
      })
      .returning({ id: companies.id });
    if (!company) {
      return;
    }
    companyId = company.id;
    cleanups.unshift(async () => {
      await db
        .delete(paymentInvoices)
        .where(eq(paymentInvoices.companyId, companyId));
      await db
        .delete(companyMembers)
        .where(eq(companyMembers.companyId, companyId));
      await db.delete(companies).where(eq(companies.id, companyId));
    });
    await db.insert(companyMembers).values([
      {
        companyId,
        userId: admin.id,
        role: CompanyMemberRole.OWNER,
        invitedByUserId: admin.id,
        isActive: true,
      },
      {
        companyId,
        userId: member.id,
        role: CompanyMemberRole.VIEWER,
        invitedByUserId: admin.id,
        isActive: true,
      },
    ]);

    const longAgo = new Date("2020-01-15T00:00:00.000Z");
    const later = new Date("2100-01-15T00:00:00.000Z");
    await db.insert(paymentInvoices).values([
      {
        companyId,
        providerInvoiceId: `attention-${tag}-1`,
        amount: "100.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: longAgo,
      },
      {
        companyId,
        providerInvoiceId: `attention-${tag}-2`,
        amount: "50.50",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: longAgo,
      },
      // Not overdue yet, and a draft: neither counts.
      {
        companyId,
        providerInvoiceId: `attention-${tag}-3`,
        amount: "70.00",
        currency: "EUR",
        status: InvoiceStatus.OPEN,
        dueDate: later,
      },
      {
        companyId,
        providerInvoiceId: `attention-${tag}-4`,
        amount: "70.00",
        currency: "EUR",
        status: InvoiceStatus.DRAFT,
        dueDate: longAgo,
      },
    ]);
    await db.insert(paymentBills).values([
      {
        companyId,
        supplierName: "Paper Supplier",
        billDate: longAgo,
        status: BillStatus.RECEIVED,
        total: 40,
      },
      {
        companyId,
        supplierName: "Paper Supplier",
        billDate: longAgo,
        status: BillStatus.APPROVED,
        total: 25,
      },
      {
        companyId,
        supplierName: "Paper Supplier",
        billDate: longAgo,
        status: BillStatus.PAID,
        total: 99,
      },
    ]);
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "counts open company work for a member and hides platform items",
    async () => {
      const response = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: definition.GET,
        data: { companyId },
        user: member,
      });
      expect(response.success).toBe(true);
      if (!response.success) {
        return;
      }
      const { items } = response.data;
      expect(response.data.selectedCompanyId).toBe(companyId);
      expect(items.find((item) => item.key === "overdueInvoices")).toEqual({
        key: "overdueInvoices",
        count: 2,
        amount: 150.5,
        currency: "EUR",
        alias: "payment-invoice-list",
        args: { companyId, status: "overdue" },
      });
      expect(items.find((item) => item.key === "billsToApprove")).toEqual({
        key: "billsToApprove",
        count: 1,
        alias: "payment-bill-list",
        args: { companyId, status: BillStatus.RECEIVED },
      });
      expect(items.find((item) => item.key === "billsToPay")).toMatchObject({
        count: 1,
        amount: 25,
        currency: "EUR",
      });
      // Nothing booked or drafted in this company: those rows stay hidden.
      expect(items.map((item) => item.key)).not.toContain(
        "draftJournalEntries",
      );
      // A viewer cannot manage documents, so the mailbox queue is not theirs.
      expect(items.map((item) => item.key)).not.toContain("mailBillsToReview");
      for (const key of PLATFORM_KEYS) {
        expect(items.map((item) => item.key)).not.toContain(key);
      }
      expect(items.every((item) => item.count > 0)).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "gives a platform admin the same company counts",
    async () => {
      const response = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: definition.GET,
        data: { companyId },
        user: admin,
      });
      expect(response.success).toBe(true);
      if (!response.success) {
        return;
      }
      expect(
        response.data.items.find((item) => item.key === "overdueInvoices")
          ?.count,
      ).toBe(2);
      expect(response.data.items.every((item) => item.count > 0)).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "refuses a company the caller does not belong to",
    async () => {
      const response = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: definition.GET,
        data: { companyId: crypto.randomUUID() },
        user: member,
      });
      expect(response.success).toBe(false);
      expect(!response.success && response.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );
});
