/**
 * Workflow from customer to invoice: a customer contact, a project billed by
 * the hour, two tasks, hours from two employees (one with an own rate), one
 * draft invoice per employee, checked through the invoice get endpoint.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { contactPartners } from "@/contacts/db";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import employeeCreate from "@/hr/employee/create/definition";
import invoiceGet from "@/payment/invoice/[invoiceId]/get/definition";

import {
  InvoiceGrouping,
  ProjectBillingMode,
  ProjectInvoiceMode,
  ProjectsScope,
  TimesheetBillingState,
  TimesheetPeriod,
} from "../enum";
import projectGet from "../project/[projectId]/get/definition";
import projectInvoice from "../project/[projectId]/invoice/definition";
import projectCreate from "../project/create/definition";
import taskCreate from "../task/create/definition";
import timesheetCreate from "../timesheet/create/definition";
import timesheetList from "../timesheet/list/definition";
import { createProjectsCompany, deleteProjectsCompany } from "./fixture";

const TIMEOUT = 60_000;

describe("project to invoice", () => {
  let owner: JwtPrivatePayloadType;
  let companyId = "";
  let partnerId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const created = await createProjectsCompany({
      ownerUserId: owner.id,
      name: `Projects workflow ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (created) {
      companyId = created.companyId;
      partnerId = created.partnerId;
      cleanups.push(() => deleteProjectsCompany(created.companyId));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "bills hours of two employees into one draft the invoice module shows",
    async () => {
      const [customer] = await db
        .select({ name: contactPartners.name })
        .from(contactPartners)
        .where(eq(contactPartners.id, partnerId));
      expect(customer?.name).toBe("Nordlicht Media GmbH");

      const hire = async (name: string, hourlyCost?: number): Promise<string> => {
        const response = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: employeeCreate.POST,
          data: { companyId, name, hourlyCost },
          user: owner,
        });
        expect(response.success).toBe(true);
        return response.success ? response.data.employee.id : "";
      };
      const mia = await hire("Mia Hoffmann", 40);
      const jonas = await hire("Jonas Weber");

      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Shop migration",
          partnerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 90,
        },
        user: owner,
      });
      expect(project.success).toBe(true);
      const projectId = project.success ? project.data.project.id : "";

      const task = async (title: string): Promise<string> => {
        const response = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskCreate.POST,
          data: { projectId, title },
          user: owner,
        });
        expect(response.success).toBe(true);
        return response.success ? response.data.task.id : "";
      };
      const exportTask = await task("Export old catalogue");
      const importTask = await task("Import into new shop");

      const hours: [string, string, number, string, number | undefined][] = [
        [mia, exportTask, 4, "2026-11-23", undefined],
        [mia, importTask, 2, "2026-11-24", undefined],
        [jonas, importTask, 3, "2026-11-24", 120],
      ];
      for (const [employeeId, taskId, amount, entryDate, hourlyRate] of hours) {
        const logged = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data: {
            projectId,
            taskId,
            employeeId,
            entryDate: new Date(`${entryDate}T00:00:00.000Z`),
            hours: amount,
            description: "Migration work",
            hourlyRate,
          },
          user: owner,
        });
        expect(logged.success).toBe(true);
      }

      const billed = await sendTestRequest({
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
      expect(billed.success).toBe(true);
      if (!billed.success) {
        return;
      }
      // Mia 6 h x 90 = 540, Jonas 3 h x 120 = 360: 900 net, 171 VAT.
      expect(billed.data.invoice).toMatchObject({
        hours: 9,
        entryCount: 3,
        lineCount: 2,
        netAmount: 900,
        taxAmount: 171,
        total: 1071,
      });

      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceGet.GET,
        urlPathParams: { invoiceId: billed.data.invoice.invoiceId },
        user: owner,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      expect(invoice.data.partnerId).toBe(partnerId);
      expect(Number(invoice.data.amount)).toBe(1071);
      expect(
        invoice.data.lines.map((line) => [
          line.description,
          line.quantity,
          line.unitPrice,
          line.lineTotal,
        ]),
      ).toEqual([
        ["Shop migration: Mia Hoffmann", 6, 90, 642.6],
        ["Shop migration: Jonas Weber", 3, 120, 428.4],
      ]);

      // Cost is known for Mia only: Jonas's 3 hours are flagged as unknown.
      const figures = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: owner,
      });
      // The invoice is still a draft: revenue counts once it is issued.
      expect(figures.success && figures.data.profitability).toMatchObject({
        revenue: 0,
        cost: 240,
        margin: -240,
        costUnknownHours: 3,
      });
    },
    TIMEOUT,
  );
  it(
    "preserves the period of the linked hours after saving a partial week",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Time Reviewer" },
        user: owner,
      });
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Review week",
          partnerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 80,
        },
        user: owner,
      });
      expect(employee.success && project.success).toBe(true);
      if (!employee.success || !project.success) {
        return;
      }

      const projectId = project.data.project.id;
      const records = [
        { day: "2026-12-20", description: "Older work", hours: 2, billable: true },
        { day: "2026-12-21", description: "Customer layout", hours: 1.5, billable: true },
        { day: "2026-12-26", description: "Customer review", hours: 0.5, billable: true },
        { day: "2026-12-23", description: "Internal notes", hours: 1, billable: false },
        { day: "2026-12-28", description: "Later work", hours: 2, billable: true },
      ];
      for (const record of records) {
        const created = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data: {
            projectId,
            employeeId: employee.data.employee.id,
            entryDate: new Date(record.day),
            description: record.description,
            hours: record.hours,
            billable: record.billable,
          },
          user: owner,
        });
        expect(created.success).toBe(true);
      }
      const dates = {
        fromDate: new Date("2026-12-21"),
        upToDate: new Date("2026-12-27"),
      };
      const list = (billingState?: typeof TimesheetBillingState.TO_INVOICE) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetList.GET,
          data: {
            companyId,
            projectId,
            scope: ProjectsScope.ALL,
            period: TimesheetPeriod.ALL,
            page: 1,
            pageSize: 10,
            billingState,
            ...dates,
          },
          user: owner,
        });
      const preview = await list(TimesheetBillingState.TO_INVOICE);
      expect(preview.success && preview.data).toMatchObject({
        totalHours: 2,
        periodStart: "2026-12-21",
        periodEnd: "2026-12-27",
        billingProjectId: projectId,
        entries: [
          { description: "Customer review", inDraft: false },
          { description: "Customer layout", inDraft: false },
        ],
      });
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          ...dates,
          mode: ProjectInvoiceMode.HOURS,
          grouping: InvoiceGrouping.PER_TASK,
          taxRate: 0.19,
        },
        user: owner,
      });
      expect(result.success && result.data.invoice).toMatchObject({
        hours: 2, entryCount: 2, lineCount: 2, netAmount: 160, taxAmount: 30.4, total: 190.4,
        periodStart: "2026-12-21",
        periodEnd: "2026-12-26",
      });
      if (!result.success) {
        return;
      }
      const invoiceId = result.data.invoice.invoiceId;
      const draft = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceGet.GET,
        urlPathParams: { invoiceId },
        user: owner,
      });
      expect(draft.success && draft.data).toMatchObject({
        status: InvoiceStatus.DRAFT,
        lines: [
          { description: "Review week: Customer layout" },
          { description: "Review week: Customer review" },
        ],
      });
      const savedProject = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: owner,
      });
      expect(savedProject.success && savedProject.data.invoices).toMatchObject([
        {
          invoiceId,
          status: InvoiceStatus.DRAFT,
          hours: 2,
          periodStart: "2026-12-21",
          periodEnd: "2026-12-26",
        },
      ]);
      const recheck = await list();
      expect(recheck.success && recheck.data.entries).toMatchObject([
        { description: "Customer review", inDraft: true, invoiceId },
        { description: "Internal notes", inDraft: false, invoiceId: null },
        { description: "Customer layout", inDraft: true, invoiceId },
      ]);
      const remaining = await list(TimesheetBillingState.TO_INVOICE);
      expect(remaining.success && remaining.data.entries).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "parallel billing runs leave one invoice and no discarded drafts",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Race Worker" },
        user: owner,
      });
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Race project",
          partnerId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 80,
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
          entryDate: new Date("2026-11-25T00:00:00.000Z"),
          hours: 5,
          description: "Race work",
        },
        user: owner,
      });
      expect(logged.success).toBe(true);
      const before = await db
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.companyId, companyId));
      const runs = await Promise.all(
        [0, 1, 2].map(() =>
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: projectInvoice.POST,
            urlPathParams: { projectId },
            data: {
              mode: ProjectInvoiceMode.HOURS,
              grouping: InvoiceGrouping.PER_EMPLOYEE,
              taxRate: 0.19,
            },
            user: owner,
          }),
        ),
      );
      expect(runs.filter((run) => run.success)).toHaveLength(1);
      const after = await db
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.companyId, companyId));
      expect(after.length - before.length).toBe(1);
    },
    TIMEOUT,
  );
});
