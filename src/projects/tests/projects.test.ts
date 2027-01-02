/**
 * Projects rules on a real database: a time and materials project at 90 an
 * hour, a task board with completedAt, timesheets with the 24 hour day limit,
 * invoicing billable hours into one draft (495.00 net), locked billed hours,
 * hours that become billable again after the invoice is voided,
 * profitability from employee cost, and company and role isolation.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, isNotNull } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { hashHttpRefusalGroup } from "next-vibe/logger/fingerprint-identity";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { CompanyMemberRole } from "@/companies/enum";
import employeeCreate from "@/hr/employee/create/definition";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import invoiceVoid from "@/payment/invoice/[invoiceId]/void/definition";

import { timesheetEntries } from "../db";
import {
  InvoiceGrouping,
  ProjectBillingMode,
  ProjectInvoiceMode,
  ProjectsScope,
  ProjectTaskStatus,
  TimesheetBillingState,
  TimesheetPeriod,
} from "../enum";
import projectGet from "../project/[projectId]/get/definition";
import projectInvoice from "../project/[projectId]/invoice/definition";
import projectCreate from "../project/create/definition";
import projectList from "../project/list/definition";
import taskGet from "../task/[taskId]/get/definition";
import taskMove from "../task/[taskId]/move/definition";
import taskCreate from "../task/create/definition";
import taskList from "../task/list/definition";
import timesheetDelete from "../timesheet/[entryId]/delete/definition";
import timesheetUpdate from "../timesheet/[entryId]/update/definition";
import timesheetCreate from "../timesheet/create/definition";
import timesheetList from "../timesheet/list/definition";
import { createProjectsCompany, deleteProjectsCompany } from "./fixture";

const TIMEOUT = 60_000;
const DAY = new Date("2026-11-16T00:00:00.000Z");
const NEXT_DAY = new Date("2026-11-17T00:00:00.000Z");

describe("projects", () => {
  let owner: JwtPrivatePayloadType;
  let member: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let memberEmail = "";
  let companyId = "";
  let partnerId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    memberEmail = `projects-member-${tag}@example.com`;
    const users = await Promise.all([
      createTestUser(memberEmail, "Projects Member"),
      createTestUser(`projects-viewer-${tag}@example.com`, "Projects Viewer"),
      createTestUser(`projects-outsider-${tag}@example.com`, "Projects Outsider"),
    ]);
    for (const created of users) {
      expect(created.success).toBe(true);
      if (created.success) {
        const id = created.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, v, o] = users;
    if (!m?.success || !v?.success || !o?.success) {
      return;
    }
    member = m.data.user;
    viewer = v.data.user;
    outsider = o.data.user;

    const created = await createProjectsCompany({
      ownerUserId: owner.id,
      name: `Projects test ${tag}`,
      members: [
        { userId: member.id, role: CompanyMemberRole.MEMBER },
        { userId: viewer.id, role: CompanyMemberRole.VIEWER },
      ],
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    companyId = created.companyId;
    partnerId = created.partnerId;
    cleanups.unshift(() => deleteProjectsCompany(created.companyId));
    const foreign = await createProjectsCompany({
      ownerUserId: outsider.id,
      name: `Projects foreign ${tag}`,
    });
    if (foreign) {
      cleanups.unshift(() => deleteProjectsCompany(foreign.companyId));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  // Shared state built up by the ordered cases below.
  let employeeId = "";
  let projectId = "";
  let designTaskId = "";
  let buildTaskId = "";
  let billedEntryId = "";
  let invoiceId = "";
  let projectDimensionId = "";

  it(
    "opens a time and materials project with a PROJECT dimension",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Mia Hoffmann",
          loginEmail: memberEmail,
          hourlyCost: 40,
        },
        user: owner,
      });
      expect(employee.success).toBe(true);
      employeeId = employee.success ? employee.data.employee.id : "";

      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Website relaunch",
          code: "WEB-1",
          partnerId,
          managerEmployeeId: employeeId,
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 90,
          budgetHours: 40,
          createDimension: true,
        },
        user: member,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      projectId = created.data.project.id;
      projectDimensionId = created.data.project.dimensionId ?? "";
      const [dimension] = await db
        .select()
        .from(accountingDimensions)
        .where(
          eq(accountingDimensions.id, created.data.project.dimensionId ?? ""),
        );
      expect(dimension?.dimensionType).toBe("PROJECT");
      expect(dimension?.code).toBe("WEB-1");

      const duplicate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: { companyId, name: "Copy", code: "WEB-1" },
        user: owner,
      });
      expect(!duplicate.success && duplicate.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );

      const mine = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectList.GET,
        data: { companyId, scope: ProjectsScope.MINE, page: 1, pageSize: 50 },
        user: member,
      });
      expect(mine.success && mine.data.projects.map((p) => p.id)).toEqual([
        projectId,
      ]);
    },
    TIMEOUT,
  );

  it(
    "keeps a task board; moving to DONE sets completedAt",
    async () => {
      const design = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: {
          projectId,
          title: "Design",
          assigneeEmployeeId: employeeId,
          plannedHours: 4,
        },
        user: member,
      });
      const build = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: { projectId, title: "Build" },
        user: member,
      });
      expect(design.success && build.success).toBe(true);
      designTaskId = design.success ? design.data.task.id : "";
      buildTaskId = build.success ? build.data.task.id : "";

      const done = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskMove.POST,
        urlPathParams: { taskId: designTaskId },
        data: { status: ProjectTaskStatus.DONE },
        user: member,
      });
      expect(done.success && done.data.task.completedAt).toBeTruthy();
      const reopened = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskMove.POST,
        urlPathParams: { taskId: designTaskId },
        data: { status: ProjectTaskStatus.IN_PROGRESS },
        user: member,
      });
      expect(reopened.success && reopened.data.task.completedAt).toBeNull();
      const doneAgain = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskMove.POST,
        urlPathParams: { taskId: designTaskId },
        data: { status: ProjectTaskStatus.DONE },
        user: member,
      });
      expect(doneAgain.success).toBe(true);

      const board = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskList.GET,
        data: {
          companyId,
          projectId,
          scope: ProjectsScope.MINE,
          page: 1,
          pageSize: 50,
        },
        user: member,
      });
      expect(board.success && board.data.tasks).toMatchObject([
        { id: designTaskId, status: ProjectTaskStatus.DONE },
      ]);
    },
    TIMEOUT,
  );

  it(
    "logs own hours and refuses more than 24 hours a day",
    async () => {
      const log = (
        data: Parameters<typeof sendTestRequest<typeof timesheetCreate.POST>>[0]["data"],
        user: JwtPrivatePayloadType = member,
      ) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data,
          user,
        });
      const first = await log({
        projectId,
        taskId: designTaskId,
        entryDate: DAY,
        hours: 3,
        description: "Wireframes",
      });
      expect(first.success && first.data.entry).toMatchObject({
        employeeId,
        hours: 3,
        billable: true,
      });
      billedEntryId = first.success ? first.data.entry.id : "";
      const second = await log({
        projectId,
        taskId: buildTaskId,
        entryDate: NEXT_DAY,
        hours: 2.5,
        description: "Templates",
      });
      const internal = await log({
        projectId,
        entryDate: NEXT_DAY,
        hours: 1,
        description: "Team call",
        billable: false,
      });
      expect(second.success && internal.success).toBe(true);

      const tooMuch = await log({
        projectId,
        entryDate: DAY,
        hours: 22,
        description: "Overtime",
      });
      expect(!tooMuch.success && tooMuch.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const forSomeoneElse = await log({
        projectId,
        employeeId: crypto.randomUUID(),
        hours: 1,
        description: "Not mine",
      });
      expect(!forSomeoneElse.success && forSomeoneElse.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const byViewer = await log(
        { projectId, hours: 1, description: "Read only" },
        viewer,
      );
      expect(!byViewer.success && byViewer.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const toInvoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetList.GET,
        data: {
          companyId,
          scope: ProjectsScope.MINE,
          period: TimesheetPeriod.ALL,
          billingState: TimesheetBillingState.TO_INVOICE,
          page: 1,
          pageSize: 50,
        },
        user: member,
      });
      expect(toInvoice.success && toInvoice.data.totalHours).toBe(5.5);
    },
    TIMEOUT,
  );

  it(
    "invoices billable hours into one draft: 3 x 90 + 2.5 x 90 = 495.00 net",
    async () => {
      const byMember = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          mode: ProjectInvoiceMode.HOURS,
          grouping: InvoiceGrouping.PER_TASK,
          taxRate: 0.19,
        },
        user: member,
      });
      expect(!byMember.success && byMember.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          mode: ProjectInvoiceMode.HOURS,
          grouping: InvoiceGrouping.PER_TASK,
          taxRate: 0.19,
        },
        user: owner,
      });
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      invoiceId = result.data.invoice.invoiceId;
      expect(result.data.invoice).toMatchObject({
        hours: 5.5,
        entryCount: 2,
        lineCount: 2,
        netAmount: 495,
        taxAmount: 94.05,
        total: 589.05,
      });
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(invoice).toMatchObject({
        status: InvoiceStatus.DRAFT,
        partnerId,
        companyId,
        amount: "589.05",
      });
      const lines = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoiceId))
        .orderBy(paymentInvoiceLines.sortOrder);
      expect(
        lines.map((line) => [line.description, line.quantity, line.unitPrice]),
      ).toEqual([
        ["Website relaunch: Design", 3, 90],
        ["Website relaunch: Build", 2.5, 90],
      ]);
      // Each line carries the project's dimension, so the P&L by dimension
      // shows the revenue once the invoice is sent.
      expect(projectDimensionId).not.toBe("");
      expect(lines.map((line) => line.dimensionId)).toEqual([
        projectDimensionId,
        projectDimensionId,
      ]);

      const marked = await db
        .select()
        .from(timesheetEntries)
        .where(
          and(
            eq(timesheetEntries.projectId, projectId),
            isNotNull(timesheetEntries.invoiceId),
          ),
        );
      expect(marked).toHaveLength(2);
      expect(marked.every((entry) => entry.invoiceId === invoiceId)).toBe(true);
      expect(
        new Set(marked.map((entry) => entry.invoiceLineId)).size,
      ).toBe(2);

      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectInvoice.POST,
        urlPathParams: { projectId },
        data: {
          mode: ProjectInvoiceMode.HOURS,
          grouping: InvoiceGrouping.PER_TASK,
          taxRate: 0.19,
        },
        user: owner,
      });
      expect(!again.success && again.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "locks invoiced hours",
    async () => {
      const edit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: billedEntryId },
        data: { hours: 4 },
        user: member,
      });
      expect(!edit.success && edit.errorType).toBe(ErrorResponseTypes.CONFLICT);
      expect(!edit.success && edit.message).toContain("AR-");
      const remove = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetDelete.DELETE,
        urlPathParams: { entryId: billedEntryId },
        user: owner,
      });
      expect(!remove.success && remove.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "shows profitability: the 495 draft is not revenue yet, 6.5 h x 40 cost = -260",
    async () => {
      const asOwner = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: owner,
      });
      expect(asOwner.success && asOwner.data).toMatchObject({
        tasksOpen: 1,
        tasksTotal: 2,
        hoursLogged: 6.5,
        billableHours: 5.5,
        toInvoiceHours: 0,
        invoicedHours: 5.5,
        invoicedAmount: 495,
        // Revenue counts only issued (open or paid) invoices; the draft
        // from the invoice step does not earn anything yet.
        profitability: {
          revenue: 0,
          cost: 260,
          margin: -260,
          costUnknownHours: 0,
        },
      });
      expect(asOwner.success && asOwner.data.invoices).toHaveLength(1);
      const asMember = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: member,
      });
      expect(asMember.success && asMember.data.profitability).toBeUndefined();
    },
    TIMEOUT,
  );

  it(
    "makes hours billable again when the invoice is voided",
    async () => {
      const voided = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceVoid.POST,
        urlPathParams: { invoiceId },
        user: owner,
      });
      expect(voided.success).toBe(true);
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: owner,
      });
      expect(project.success && project.data).toMatchObject({
        toInvoiceHours: 5.5,
        toInvoiceAmount: 495,
        invoicedHours: 0,
        invoicedAmount: 0,
      });
      const edit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: billedEntryId },
        data: { description: "Wireframes, two variants" },
        user: member,
      });
      expect(edit.success).toBe(true);
      const rebill = await sendTestRequest({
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
      expect(rebill.success && rebill.data.invoice).toMatchObject({
        lineCount: 1,
        hours: 5.5,
        netAmount: 495,
      });
    },
    TIMEOUT,
  );

  it(
    "refuses other companies and read-only members",
    async () => {
      const foreignRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: outsider,
      });
      expect(!foreignRead.success && foreignRead.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const readTaskAsOutsider = (taskId: string) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: taskGet.GET,
          urlPathParams: { taskId },
          user: outsider,
        });
      const missingTaskId = crypto.randomUUID();
      const missingTask = await readTaskAsOutsider(missingTaskId);
      const hiddenTask = await readTaskAsOutsider(designTaskId);
      expect(!missingTask.success && missingTask.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      expect(hiddenTask).toEqual(missingTask);
      expect(JSON.stringify(missingTask)).not.toContain(missingTaskId);
      expect(httpFailureSource(missingTask)).toMatchObject({
        denialCode: "projects-record-missing",
        evidence: {
          recordTargetTag: hashHttpRefusalGroup("projects-record-target", [
            "task",
            missingTaskId,
          ]),
        },
      });
      expect(httpFailureSource(hiddenTask)).toMatchObject({
        denialCode: "projects-record-company-access-denied",
      });
      expect(httpFailureSource(hiddenTask)?.evidence).toBeUndefined();
      const foreignTask = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: { projectId, title: "Intrusion" },
        user: outsider,
      });
      expect(!foreignTask.success && foreignTask.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const foreignList = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectList.GET,
        data: { companyId, scope: ProjectsScope.ALL, page: 1, pageSize: 50 },
        user: outsider,
      });
      expect(!foreignList.success && foreignList.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const viewerTask = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: taskCreate.POST,
        data: { projectId, title: "Read only" },
        user: viewer,
      });
      expect(!viewerTask.success && viewerTask.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const viewerRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectGet.GET,
        urlPathParams: { projectId },
        user: viewer,
      });
      expect(viewerRead.success && viewerRead.data.canWrite).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "lets only admins and the project manager put an hourly rate on hours",
    async () => {
      const support = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Support retainer",
          billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
          hourlyRate: 60,
        },
        user: owner,
      });
      expect(support.success).toBe(true);
      if (!support.success) {
        return;
      }
      const supportId = support.data.project.id;
      const log = (user: JwtPrivatePayloadType, hourlyRate?: number) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data: {
            projectId: supportId,
            employeeId,
            entryDate: NEXT_DAY,
            hours: 1,
            description: "Ticket triage",
            hourlyRate,
          },
          user,
        });

      // Not this project's manager: own hours yes, own rate no.
      const raised = await log(member, 500);
      expect(!raised.success && raised.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const plain = await log(member);
      expect(plain.success).toBe(true);
      if (!plain.success) {
        return;
      }
      const update = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: plain.data.entry.id },
        data: { hourlyRate: 500 },
        user: member,
      });
      expect(!update.success && update.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      // The owner may set it.
      const byOwner = await log(owner, 75);
      expect(byOwner.success).toBe(true);
      // Correcting own hours without a rate stays allowed.
      const managed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: plain.data.entry.id },
        data: { description: "Ticket triage, done" },
        user: member,
      });
      expect(managed.success).toBe(true);
    },
    TIMEOUT,
  );
  it("uses one personnel record for concurrent entries by the owner", async () => {
      const ownerEntries = await Promise.all(
        ["Shop setup", "Stock check"].map((description) =>
          sendTestRequest({
            endpoint: timesheetCreate.POST,
            toolExecutionContext: undefined,
            data: { projectId, entryDate: DAY, hours: 0.75, description, billable: false },
            user: owner,
          }),
        ),
      );
      const [ownerFirst, ownerSecond] = ownerEntries;
      expect(ownerFirst?.success && ownerSecond?.success).toBe(true);
      if (ownerFirst?.success && ownerSecond?.success) {
        expect(ownerFirst.data.entry.employeeId).toBe(
          ownerSecond.data.entry.employeeId,
        );
        expect(ownerFirst.data.entry.employeeId).not.toBe(employeeId);
      }

  }, TIMEOUT);

  it(
    "records begin, end and break, notes short breaks and refuses overlaps",
    async () => {
      const log = (
        data: Parameters<
          typeof sendTestRequest<typeof timesheetCreate.POST>
        >[0]["data"],
      ) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: timesheetCreate.POST,
          data,
          user: member,
        });
      const entry = {
        projectId,
        entryDate: new Date("2026-11-23T00:00:00.000Z"),
        description: "Fitting",
        billable: false,
      };
      const long = await log({
        ...entry,
        startTime: "7:00",
        endTime: "17:30",
        breakMinutes: 15,
      });
      expect(long.success && long.data.entry).toMatchObject({
        hours: 10.25,
        startTime: "07:00",
        endTime: "17:30",
        breakMinutes: 15,
      });
      // Germany: 45 minutes over 9 hours, at most 10 hours a day.
      expect(
        long.success && long.data.entry.workingTimeNotes,
      ).toHaveLength(2);

      const overlap = await log({
        ...entry,
        startTime: "17:00",
        endTime: "18:00",
      });
      expect(!overlap.success && overlap.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const noEnd = await log({ ...entry, startTime: "18:00" });
      expect(!noEnd.success && noEnd.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
      const otherHours = await log({
        ...entry,
        hours: 3,
        startTime: "18:00",
        endTime: "19:00",
      });
      expect(!otherHours.success && otherHours.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      const id = long.success ? long.data.entry.id : "";
      const corrected = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: id },
        data: { endTime: "16:00", breakMinutes: 45 },
        user: member,
      });
      expect(corrected.success && corrected.data.entry).toMatchObject({
        hours: 8.25,
        workingTimeNotes: [],
      });
      // A night shift ends on the next day: six hours of rest remain.
      const night = await log({
        ...entry,
        entryDate: new Date("2026-11-24T00:00:00.000Z"),
        startTime: "22:00",
        endTime: "02:00",
      });
      expect(night.success && night.data.entry.hours).toBe(4);
      const early = await log({
        ...entry,
        entryDate: new Date("2026-11-25T00:00:00.000Z"),
        startTime: "08:00",
        endTime: "10:00",
      });
      expect(early.success && early.data.entry.workingTimeNotes).toHaveLength(
        1,
      );

      const cleared = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId: id },
        data: { startTime: "", endTime: "" },
        user: member,
      });
      expect(cleared.success && cleared.data.entry).toMatchObject({
        hours: 8.25,
        startTime: null,
        breakMinutes: 0,
      });
    },
    TIMEOUT,
  );
});
