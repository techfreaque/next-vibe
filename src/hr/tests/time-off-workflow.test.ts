/**
 * Time off from start to finish on a fresh company, only through endpoints:
 * department, manager and employee, default types, allocation, request,
 * submit, the manager's "to approve" list, approval, and the employee
 * record's balance for this year.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import departmentCreate from "../department/create/definition";
import departmentList from "../department/list/definition";
import employeeGet from "../employee/[employeeId]/get/definition";
import employeeCreate from "../employee/create/definition";
import {
  HrStatusFilter,
  TeamDayState,
  TimeOffRequestScope,
  TimeOffRequestStatus,
  WorkWeekday,
} from "../enum";
import { nextWeekBounds } from "../shared/work-calendar";
import allocationCreate from "../time-off/allocation/create/definition";
import allocationList from "../time-off/allocation/list/definition";
import balance from "../time-off/balance/definition";
import { leaveBalanceFigure } from "../time-off/balance/figures";
import { HR_TIME_OFF_ALIAS } from "../time-off/request/list/constants";
import requestApprove from "../time-off/request/[requestId]/approve/definition";
import requestCancel from "../time-off/request/[requestId]/cancel/definition";
import requestRefuse from "../time-off/request/[requestId]/refuse/definition";
import requestSubmit from "../time-off/request/[requestId]/submit/definition";
import requestCreate from "../time-off/request/create/definition";
import requestList from "../time-off/request/list/definition";
import teamWeek from "../time-off/team/definition";
import typeList from "../time-off/type/list/definition";
import { createHrCompany, deleteHrCompany } from "./fixture";

const TIMEOUT = 90_000;

/** First Monday after the January holidays and the Friday after it. */
function firstWeek(): { monday: string; friday: string; year: number } {
  const year = new Date().getUTCFullYear();
  const day = new Date(Date.UTC(year, 0, 7));
  while (day.getUTCDay() !== 1) {
    day.setUTCDate(day.getUTCDate() + 1);
  }
  const monday = day.toISOString().slice(0, 10);
  day.setUTCDate(day.getUTCDate() + 4);
  return { monday, friday: day.toISOString().slice(0, 10), year };
}

describe("time off workflow", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let managerEmail = "";
  let workerEmail = "";
  let companyId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    managerEmail = `hr-flow-manager-${tag}@example.com`;
    workerEmail = `hr-flow-worker-${tag}@example.com`;
    const [m, w] = await Promise.all([
      createTestUser(managerEmail, "Flow Manager"),
      createTestUser(workerEmail, "Flow Worker"),
    ]);
    if (m?.success) {
      const id = m.data.user.id;
      cleanups.push(() => deleteTestUser(id));
    }
    if (w?.success) {
      const id = w.data.user.id;
      cleanups.push(() => deleteTestUser(id));
    }
    expect(m.success && w.success).toBe(true);
    if (!m.success || !w.success) {
      return;
    }
    manager = m.data.user;
    worker = w.data.user;
    const created = await createHrCompany({
      ownerUserId: owner.id,
      name: `HR flow ${tag}`,
      members: [
        { userId: manager.id, role: CompanyMemberRole.MEMBER },
        { userId: worker.id, role: CompanyMemberRole.MEMBER },
      ],
    });
    expect(created).not.toBeNull();
    if (created) {
      companyId = created;
      cleanups.unshift(() => deleteHrCompany(created));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "runs department, people, allocation, request and approval end to end",
    async () => {
      const { monday, friday, year } = firstWeek();

      // 1. Department with a cost dimension.
      const department = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentCreate.POST,
        data: {
          companyId,
          name: "Logistics",
          code: "LOG",
          createDimension: true,
        },
        user: owner,
      });
      expect(department.success).toBe(true);
      if (!department.success) {
        return;
      }
      const departmentId = department.data.department.id;

      // 2. Manager and employee, both with a login.
      const boss = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Mara Boss",
          departmentId,
          loginEmail: managerEmail,
        },
        user: owner,
      });
      expect(boss.success).toBe(true);
      if (!boss.success) {
        return;
      }
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Tom Driver",
          jobTitle: "Driver",
          departmentId,
          managerId: boss.data.employee.id,
          loginEmail: workerEmail,
          workEmail: workerEmail,
          weeklyHours: 40,
        },
        user: owner,
      });
      expect(employee.success).toBe(true);
      if (!employee.success) {
        return;
      }
      const employeeId = employee.data.employee.id;

      const departments = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentList.GET,
        data: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: worker,
      });
      expect(
        departments.success && departments.data.departments[0],
      ).toMatchObject({
        name: "Logistics",
        managerName: null,
        employeeCount: 2,
      });

      // 3. Default types appear on the first look.
      const types = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: typeList.GET,
        data: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: owner,
      });
      expect(types.success).toBe(true);
      if (!types.success) {
        return;
      }
      const paid = types.data.types.find((type) => type.code === "PAID_LEAVE");
      expect(paid?.requiresAllocation).toBe(true);
      if (!paid) {
        return;
      }

      // 4. 25 days paid leave for this year.
      const allocated = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationCreate.POST,
        data: { employeeId, typeId: paid.id, year, amount: 25 },
        user: owner,
      });
      expect(allocated.success).toBe(true);
      const allocations = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationList.GET,
        data: { companyId, year, page: 1, pageSize: 50 },
        user: worker,
      });
      expect(allocations.success && allocations.data.allocations).toHaveLength(
        1,
      );

      // 5. The employee requests a week and submits it.
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId,
          typeId: paid.id,
          startDate: new Date(monday),
          endDate: new Date(friday),
        },
        user: worker,
      });
      expect(created.success && created.data.request.amount).toBe(5);
      if (!created.success) {
        return;
      }
      const requestId = created.data.request.id;
      const submitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestSubmit.POST,
        urlPathParams: { requestId },
        user: worker,
      });
      expect(submitted.success && submitted.data.request.status).toBe(
        TimeOffRequestStatus.SUBMITTED,
      );

      // 6. It waits in the manager's "to approve" list, not in the worker's.
      const toApprove = (user: JwtPrivatePayloadType) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: requestList.GET,
          data: {
            companyId,
            scope: TimeOffRequestScope.TO_APPROVE,
            search: workerEmail,
            page: 1,
            pageSize: 50,
          },
          user,
        });
      const managerQueue = await toApprove(manager);
      expect(managerQueue.success && managerQueue.data.requests).toHaveLength(
        1,
      );
      expect(
        managerQueue.success && managerQueue.data.requests[0],
      ).toMatchObject({
        id: requestId,
        canDecide: true,
        canCancel: false,
      });
      const workerQueue = await toApprove(worker);
      expect(workerQueue.success && workerQueue.data.requests).toHaveLength(0);

      // 6b. The same manager with only VIEWER rights may not decide.
      const managerMembership = and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, manager.id),
      );
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.VIEWER })
        .where(managerMembership);
      const viewerApprove = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestApprove.POST,
        urlPathParams: { requestId },
        data: {},
        user: manager,
      });
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.MEMBER })
        .where(managerMembership);
      expect(viewerApprove.success).toBe(false);

      // 7. The manager approves; the balance and the record follow.
      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestApprove.POST,
        urlPathParams: { requestId },
        data: {},
        user: manager,
      });
      expect(approved.success && approved.data.request.status).toBe(
        TimeOffRequestStatus.APPROVED,
      );
      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeGet.GET,
        urlPathParams: { employeeId },
        user: worker,
      });
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      expect(record.data.daysTakenThisYear).toBe(5);
      expect(
        record.data.balances.find((row) => row.typeId === paid.id),
      ).toMatchObject({
        allocated: 25,
        taken: 5,
        remaining: 20,
      });
      expect(record.data.managerName).toBe("Mara Boss");

      const foundBalance = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: balance.GET,
        data: { companyId, year, search: "driver", figures: ["leaveBalances"] },
        user: owner,
      });
      expect(
        foundBalance.success &&
          [...new Set(foundBalance.data.balances.map((row) => row.employeeName))],
      ).toEqual(["Tom Driver"]);
      expect(
        foundBalance.success &&
          foundBalance.data.balances.find((row) => row.typeId === paid.id),
      ).toMatchObject({ allocated: 25, taken: 5, pending: 0, remaining: 20 });

      expect(
        foundBalance.success &&
          leaveBalanceFigure(foundBalance.data, 1, "de-DE").rows
            .find((row) => row.key === `${employeeId}-${paid.id}`)?.actions,
      ).toContainEqual(
        expect.objectContaining({
          tool: HR_TIME_OFF_ALIAS,
          data: { companyId, employeeId, typeId: paid.id, year: String(year) },
        }),
      );

      for (const [filterYear, expected] of [[year, [requestId]], [year + 1, []]] as const) {
        const used = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: requestList.GET,
          data: {
            companyId,
            employeeId,
            typeId: paid.id,
            year: String(filterYear),
            status: TimeOffRequestStatus.APPROVED,
            scope: TimeOffRequestScope.ALL,
            page: 1,
            pageSize: 50,
          },
          user: owner,
        });
        expect(used.success && used.data.requests.map(({ id }) => id)).toEqual([...expected]);
      }

      const grants = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationList.GET,
        data: { companyId, employeeId, year, typeId: paid.id, page: 1, pageSize: 50 },
        user: owner,
      });
      expect(grants.success && grants.data.allocations).toMatchObject([
        { employeeId, year, typeId: paid.id, amount: 25 },
      ]);
      const wrongType = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationList.GET,
        data: { companyId, employeeId, year, typeId: crypto.randomUUID(), page: 1, pageSize: 50 },
        user: owner,
      });
      expect(wrongType.success && wrongType.data.total).toBe(0);

      // The team view says who is there: Tom is away, his manager is not.
      const team = async (day: string, teamId: string, viewer = owner) =>
        await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: teamWeek.GET,
          data: { companyId, day: new Date(day), departmentId: teamId },
          user: viewer,
        });
      const onDay = (
        answer: Awaited<ReturnType<typeof team>>,
        day: string,
        id: string,
      ) =>
        answer.success
          ? answer.data.people
              .find((person) => person.employeeId === id)
              ?.days.find((entry) => entry.date === day)
          : undefined;
      for (const day of [monday, friday]) {
        const week = await team(day, departmentId);
        expect(onDay(week, day, employeeId)).toMatchObject({
          state: TeamDayState.AWAY,
          until: friday,
        });
        expect(onDay(week, day, boss.data.employee.id)?.state).toBe(
          TeamDayState.THERE,
        );
      }
      const saturday = new Date(friday);
      saturday.setUTCDate(saturday.getUTCDate() + 1);
      const weekend = saturday.toISOString().slice(0, 10);
      expect(
        onDay(await team(weekend, departmentId), weekend, employeeId)?.state,
      ).toBe(TeamDayState.FREE);
      const otherTeam = await team(monday, crypto.randomUUID());
      expect(otherTeam.success && otherTeam.data.people).toEqual([]);
      // An employee sees only themselves, not who else is on leave.
      const ownView = await team(monday, departmentId, worker);
      expect(
        ownView.success &&
          ownView.data.people.map((person) => person.employeeId),
      ).toEqual([employeeId]);

      // 8. A second request is refused, a third cancelled: both free the days.
      const second = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId,
          typeId: paid.id,
          startDate: new Date(`${year}-12-28`),
          endDate: new Date(`${year}-12-29`),
        },
        user: worker,
      });
      expect(second.success).toBe(true);
      if (!second.success) {
        return;
      }
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestSubmit.POST,
        urlPathParams: { requestId: second.data.request.id },
        user: worker,
      });
      const refused = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestRefuse.POST,
        urlPathParams: { requestId: second.data.request.id },
        data: { decisionNote: "Year-end inventory" },
        user: manager,
      });
      expect(refused.success && refused.data.request.status).toBe(
        TimeOffRequestStatus.REFUSED,
      );
      const cancelled = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCancel.POST,
        urlPathParams: { requestId },
        user: worker,
      });
      expect(cancelled.success && cancelled.data.request.status).toBe(
        TimeOffRequestStatus.CANCELLED,
      );
      const after = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeGet.GET,
        urlPathParams: { employeeId },
        user: owner,
      });
      expect(
        after.success &&
          after.data.balances.find((row) => row.typeId === paid.id),
      ).toMatchObject({ taken: 0, pending: 0, remaining: 25 });

      const mine = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestList.GET,
        data: {
          companyId,
          scope: TimeOffRequestScope.MINE,
          page: 1,
          pageSize: 50,
        },
        user: worker,
      });
      expect(
        mine.success && mine.data.requests.map((request) => request.status),
      ).toEqual([TimeOffRequestStatus.REFUSED, TimeOffRequestStatus.CANCELLED]);
    },
    TIMEOUT,
  );

  it(
    "counts a weekend roster and excludes a scheduled day off",
    async () => {
      const { monday, year } = firstWeek();
      const saturday = new Date(`${monday}T00:00:00Z`);
      saturday.setUTCDate(saturday.getUTCDate() + 5);
      const sunday = new Date(saturday);
      sunday.setUTCDate(sunday.getUTCDate() + 1);
      const nextMonday = new Date(sunday);
      nextMonday.setUTCDate(nextMonday.getUTCDate() + 1);
      const day = (date: Date): string => date.toISOString().slice(0, 10);

      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Care Shift Worker",
          workWeek: [WorkWeekday.MONDAY, WorkWeekday.SATURDAY],
          extraWorkDays: [day(sunday)],
          daysOff: [day(nextMonday)],
        },
        user: owner,
      });
      expect(employee.success).toBe(true);
      if (!employee.success) {
        return;
      }
      const employeeId = employee.data.employee.id;
      const types = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: typeList.GET,
        data: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: owner,
      });
      expect(types.success).toBe(true);
      const paid =
        types.success &&
        types.data.types.find((type) => type.code === "PAID_LEAVE");
      expect(paid).toBeTruthy();
      if (!paid) {
        return;
      }
      const leave = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId,
          typeId: paid.id,
          startDate: saturday,
          endDate: nextMonday,
          recordNow: true,
          maximumNewAllowance: 2,
        },
        user: owner,
      });
      expect(leave.success && leave.data.request.amount).toBe(2);

      expect(leave.success && leave.data.addedAllowance).toBe(2);

      const allocations = await sendTestRequest({
        endpoint: allocationList.GET,
        toolExecutionContext: undefined,
        data: { companyId, employeeId, year, page: 1, pageSize: 10 },
        user: owner,
      });
      expect(allocations.success && allocations.data.allocations.map(({ amount }) => amount)).toEqual([2]);

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeGet.GET,
        urlPathParams: { employeeId },
        user: owner,
      });
      expect(record.success).toBe(true);
      if (record.success) {
        expect(record.data.workWeek).toEqual([
          WorkWeekday.MONDAY,
          WorkWeekday.SATURDAY,
        ]);
        expect(record.data.extraWorkDays).toEqual([day(sunday)]);
        expect(record.data.daysOff).toEqual([day(nextMonday)]);
      }
    },
    TIMEOUT,
  );
  it(
    "records an approved absence for an employee and finds overlapping confirmed dates next week",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Next Week Worker", weeklyHours: 32 },
        user: owner,
      });
      const types = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: typeList.GET,
        data: { companyId, status: HrStatusFilter.ACTIVE, page: 1, pageSize: 50 },
        user: owner,
      });
      const unpaid = types.success && types.data.types.find((type) => type.code === "UNPAID_LEAVE");
      expect(employee.success && Boolean(unpaid)).toBe(true);
      if (!employee.success || !unpaid) {
        return;
      }

      const employeeId = employee.data.employee.id;
      const { start } = nextWeekBounds();
      const lastSunday = new Date(`${start}T00:00:00Z`);
      lastSunday.setUTCDate(lastSunday.getUTCDate() - 1);
      const tuesday = new Date(`${start}T00:00:00Z`);
      tuesday.setUTCDate(tuesday.getUTCDate() + 1);
      const recorded = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId,
          typeId: unpaid.id,
          startDate: lastSunday,
          endDate: new Date(`${start}T00:00:00Z`),
          recordNow: true,
        },
        user: owner,
      });
      expect(recorded.success && recorded.data.request).toMatchObject({
        amount: 1,
        status: TimeOffRequestStatus.APPROVED,
      });
      const draft = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: { employeeId, typeId: unpaid.id, startDate: tuesday },
        user: owner,
      });
      expect(draft.success && draft.data.request.status).toBe(TimeOffRequestStatus.DRAFT);

      const nextWeek = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestList.GET,
        data: { companyId, employeeId, scope: TimeOffRequestScope.ALL, nextWeek: true, page: 1, pageSize: 50 },
        user: owner,
      });
      expect(nextWeek.success).toBe(true);
      if (nextWeek.success && recorded.success) {
        expect(nextWeek.data.requests.map((request) => request.id)).toEqual([
          recorded.data.request.id,
        ]);
      }
    },
    TIMEOUT,
  );
});
