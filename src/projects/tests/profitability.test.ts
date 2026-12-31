/**
 * Project profitability counts earned revenue only: drafts do not count,
 * credit notes reduce it, foreign-currency invoices are translated at the
 * rate booked on their journal entry (company currency, like the employee
 * cost), and fixed-price milestone invoices count for their project.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { exchangeRates } from "@/chart-of-accounts/db";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { hrEmployees } from "@/hr/db";
import employeeCreate from "@/hr/employee/create/definition";
import creditNoteCreate from "@/payment/credit-note/create/definition";
import invoiceSend from "@/payment/invoice/[invoiceId]/send/definition";
import { createSalesFixture, deleteSalesFixture } from "@/sales/tests/fixture";

import {
  InvoiceGrouping,
  ProjectBillingMode,
  ProjectInvoiceMode,
  ProjectsScope,
} from "../enum";
import projectFigures from "../figures/definition";
import projectGet from "../project/[projectId]/get/definition";
import projectInvoice from "../project/[projectId]/invoice/definition";
import projectCreate from "../project/create/definition";
import projectList from "../project/list/definition";
import taskCreate from "../task/create/definition";
import timesheetCreate from "../timesheet/create/definition";

const TIMEOUT = 90_000;

function isoDay(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

describe("project profitability", () => {
  let owner: JwtPrivatePayloadType;
  let companyId = "";
  let partnerId = "";

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const fixture = await createSalesFixture({
      ownerUserId: owner.id,
      name: `Project profit ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(fixture).not.toBeNull();
    companyId = fixture?.companyId ?? "";
    partnerId = fixture?.partnerId ?? "";
    // 1 EUR = 1.25 USD, so 1 USD = 0.80 EUR.
    await db.insert(exchangeRates).values(
      [-3, -2, -1, 0].map((offset) => ({
        baseCurrency: "EUR",
        quoteCurrency: "USD",
        rate: 1.25,
        rateDate: isoDay(offset),
        source: "MANUAL" as const,
        companyId,
      })),
    );
  }, TIMEOUT);

  afterAll(async () => {
    if (!companyId) {
      return;
    }
    for (const statement of [
      sql`delete from exchange_rates where company_id = ${companyId}`,
      sql`delete from timesheet_entries where company_id = ${companyId}`,
      sql`delete from projects where company_id = ${companyId}`,
      sql`delete from journal_line_dimensions where company_id = ${companyId}`,
      sql`delete from hr_employees where company_id = ${companyId}`,
    ]) {
      await db.execute(statement).catch(() => undefined);
    }
    await deleteSalesFixture(companyId);
    await db
      .execute(sql`delete from accounting_dimensions where company_id = ${companyId}`)
      .catch(() => undefined);
  }, TIMEOUT);

  const readProfit = async (
    projectId: string,
  ): Promise<{
    revenue: number;
    cost: number;
    margin: number;
    currency: string;
    invoiceCount: number;
  } | null> => {
    const response = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectGet.GET,
      urlPathParams: { projectId },
      user: owner,
    });
    expect(response.success).toBe(true);
    if (!response.success || !response.data.profitability) {
      return null;
    }
    return {
      revenue: response.data.profitability.revenue,
      cost: response.data.profitability.cost,
      margin: response.data.profitability.margin,
      currency: response.data.profitability.currency,
      invoiceCount: response.data.invoices.length,
    };
  };

  const send = async (invoiceId: string): Promise<void> => {
    const sent = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceSend.POST,
      data: {},
      urlPathParams: { invoiceId },
      user: owner,
    });
    if (!sent.success) {
      // oxlint-disable-next-line no-console -- surface the reason in the test log
      console.error("invoice send failed", sent.message);
    }
    expect(sent.success).toBe(true);
  };

  it(
    "counts sent USD hours net of credit notes at the booked rate, never the draft",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Lea Brandt", hourlyCost: 40 },
        user: owner,
      });
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "US rollout",
          partnerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 100,
          currency: "USD",
        },
        user: owner,
      });
      expect(employee.success && project.success).toBe(true);
      if (!employee.success || !project.success) {
        return;
      }
      const projectId = project.data.project.id;
      const logged = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetCreate.POST,
        data: {
          projectId,
          employeeId: employee.data.employee.id,
          entryDate: new Date(`${isoDay(-1)}T00:00:00.000Z`),
          hours: 10,
          description: "Rollout work",
        },
        user: owner,
      });
      expect(logged.success).toBe(true);
      const invoiced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          mode: ProjectInvoiceMode.HOURS,
          grouping: InvoiceGrouping.PER_EMPLOYEE,
          taxRate: 0.19,
        },
        user: owner,
      });
      expect(invoiced.success).toBe(true);
      if (!invoiced.success) {
        return;
      }
      const invoiceId = invoiced.data.invoice.invoiceId;

      // A draft is not revenue.
      const draft = await readProfit(projectId);
      expect(draft?.revenue).toBe(0);
      expect(draft?.cost).toBe(400);
      expect(draft?.margin).toBe(-400);
      expect(draft?.currency).toBe("EUR");

      // A later raise does not rewrite the cost of hours already logged.
      await db
        .update(hrEmployees)
        .set({ hourlyCost: "60" })
        .where(eq(hrEmployees.id, employee.data.employee.id));
      expect((await readProfit(projectId))?.cost).toBe(400);

      // Sent: 1,000 USD net at 0.80 = 800 EUR.
      await send(invoiceId);
      const open = await readProfit(projectId);
      expect(open?.revenue).toBe(800);
      expect(open?.margin).toBe(400);

      // A 250 USD net credit note takes 200 EUR off.
      const credited = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: creditNoteCreate.POST,
        data: {
          invoiceId,
          companyId,
          reason: "Two and a half hours goodwill",
          lineItems: [
            {
              description: "Goodwill",
              quantity: 1,
              unitPrice: 250,
              taxRate: 19,
            },
          ],
        },
        user: owner,
      });
      if (!credited.success) {
        // oxlint-disable-next-line no-console -- surface the reason in the test log
        console.error("credit note failed", credited.message);
      }
      expect(credited.success).toBe(true);
      const afterCredit = await readProfit(projectId);
      expect(afterCredit?.revenue).toBe(600);
      expect(afterCredit?.margin).toBe(200);
    },
    TIMEOUT,
  );

  it(
    "counts fixed-price milestone invoices for their project",
    async () => {
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Website relaunch",
          partnerId,
          billingMode: ProjectBillingMode.FIXED_PRICE,
          fixedPrice: 5000,
        },
        user: owner,
      });
      expect(project.success).toBe(true);
      if (!project.success) {
        return;
      }
      const projectId = project.data.project.id;
      const invoiced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          mode: ProjectInvoiceMode.MILESTONE,
          grouping: InvoiceGrouping.PER_EMPLOYEE,
          taxRate: 0.19,
          milestoneAmount: 1500,
          milestoneDescription: "Design approved",
        },
        user: owner,
      });
      expect(invoiced.success).toBe(true);
      if (!invoiced.success) {
        return;
      }
      const draft = await readProfit(projectId);
      expect(draft?.revenue).toBe(0);
      expect(draft?.invoiceCount).toBe(1);
      await send(invoiced.data.invoice.invoiceId);
      const open = await readProfit(projectId);
      expect(open?.revenue).toBe(1500);
      expect(open?.margin).toBe(1500);
    },
    TIMEOUT,
  );

  it(
    "shows the same numbers as figures, per currency, period and role",
    async () => {
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Support",
          partnerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 90,
        },
        user: owner,
      });
      const free = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Without Cost" },
        user: owner,
      });
      const list = (search?: string) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: projectList.GET,
          data: {
            companyId,
            search,
            scope: ProjectsScope.ALL,
            page: 1,
            pageSize: 1,
          },
          user: owner,
        });
      const usd = await list("US rollout");
      const usdId = usd.success ? (usd.data.projects[0]?.id ?? "") : "";
      expect(project.success && free.success && usdId).toBeTruthy();
      if (!project.success || !free.success) {
        return;
      }
      for (const [projectId, hours] of [[usdId, 2], [project.data.project.id, 3]] as const) {
        const logged = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data: {
            projectId,
            employeeId: free.data.employee.id,
            entryDate: new Date(`${isoDay(0)}T00:00:00.000Z`),
            hours,
            description: "Not billed yet",
          },
          user: owner,
        });
        expect(logged.success).toBe(true);
      }
      const task = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: { projectId: usdId, title: "Late", deadline: new Date(`${isoDay(-2)}T00:00:00.000Z`) },
        user: owner,
      });
      expect(task.success).toBe(true);

      const read = (user: JwtPrivatePayloadType, range?: { from: Date; to: Date }) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: projectFigures.GET,
          data: { companyId, range },
          user,
        });
      const all = await read(owner);
      expect(all.success).toBe(true);
      if (!all.success) {
        return;
      }
      const euro = { kind: "money", currency: "EUR" };
      expect(all.data).toMatchObject({
        openTasks: { current: { value: 1 } },
        overdueTasks: { current: { value: 1 } },
        hoursLogged: { current: { value: 15 } },
        hoursToInvoice: { current: { value: 5 } },
        amountToInvoice: {
          unit: euro,
          current: { value: 270 },
          more: [{ value: 200, unit: { currency: "USD" } }],
        },
        invoicedHoursAmount: { unit: { currency: "USD" }, current: { value: 1000 } },
        revenue: { unit: euro, current: { value: 2100 } },
        cost: { unit: euro, current: { value: 400 } },
        margin: { unit: euro, current: { value: 1700 } },
      });
      expect(all.data.cost?.note).toContain("5 h");
      const detail = await readProfit(usdId);
      const row = all.data.byProject?.rows.find(({ key }) => key === usdId);
      expect(row?.cells).toMatchObject({
        revenue: detail?.revenue,
        cost: detail?.cost,
        margin: detail?.margin,
        unknownHours: 2,
        overdueTasks: 1,
        currency: "USD",
        companyCurrency: "EUR",
      });

      // Only today: the ten billed hours of yesterday are out, open amounts stay.
      const today = await read(owner, {
        from: new Date(`${isoDay(0)}T00:00:00.000Z`),
        to: new Date(`${isoDay(1)}T00:00:00.000Z`),
      });
      expect(today.success && today.data).toMatchObject({
        hoursLogged: { current: { value: 5 } },
        cost: { current: { value: 0 } },
        amountToInvoice: { current: { value: 270 } },
      });

      // The list sums every match, not the one project on its page.
      const summary = await list();
      expect(summary.success && summary.data.toInvoiceTotals).toEqual([
        { currency: "EUR", amount: "270.00" },
        { currency: "USD", amount: "200.00" },
      ]);
      expect(summary.success && summary.data.projects).toHaveLength(1);

      const other = await createTestUser(`project-figures-${crypto.randomUUID().slice(0, 8)}@example.com`, "Project Viewer");
      expect(other.success).toBe(true);
      if (!other.success) {
        return;
      }
      const viewer = other.data.user;
      try {
        const outsider = await read(viewer);
        expect(outsider.success).toBe(false);
        await db.insert(companyMembers).values({
          companyId,
          userId: viewer.id,
          role: CompanyMemberRole.VIEWER,
          invitedByUserId: owner.id,
          isActive: true,
        });
        const seen = await read(viewer);
        expect(seen.success && seen.data.hoursLogged?.current.value).toBe(15);
        expect(seen.success && [seen.data.revenue, seen.data.cost, seen.data.margin]).toEqual([undefined, undefined, undefined]);
        expect(seen.success && seen.data.byProject?.rows.some(({ cells }) => "cost" in cells)).toBe(false);
      } finally {
        await deleteTestUser(viewer.id);
      }
    },
    TIMEOUT,
  );
});
