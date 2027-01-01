/**
 * HR rules on a real database: department tree, employees with managers,
 * private fields per role, default time off types, allocations, requests
 * with overlap and balance checks, approval rights and company isolation.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { CompanyMemberRole } from "@/companies/enum";

import { hrEmployees, hrTimeOffRequests, hrTimeOffTypes } from "../db";
import departmentCreate from "../department/create/definition";
import departmentUpdate from "../department/[departmentId]/update/definition";
import employeeArchive from "../employee/[employeeId]/archive/definition";
import employeeGet from "../employee/[employeeId]/get/definition";
import employeeUpdate from "../employee/[employeeId]/update/definition";
import employeeCreate from "../employee/create/definition";
import employeeList from "../employee/list/definition";
import { HrStatusFilter, TimeOffRequestStatus, TimeOffUnit } from "../enum";
import hrFigures from "../figures/definition";
import allocationCreate from "../time-off/allocation/create/definition";
import balanceDefinition from "../time-off/balance/definition";
import requestApprove from "../time-off/request/[requestId]/approve/definition";
import requestSubmit from "../time-off/request/[requestId]/submit/definition";
import requestCreate from "../time-off/request/create/definition";
import typeUpdate from "../time-off/type/[typeId]/update/definition";
import typeList from "../time-off/type/list/definition";
import { createHrCompany, deleteHrCompany } from "./fixture";

const TIMEOUT = 60_000;
const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
// 2027-03-01 is a Monday: a Mon-Fri week is 5 working days.
const YEAR = 2027;

describe("hr", () => {
  let owner: JwtPrivatePayloadType;
  let manager: JwtPrivatePayloadType;
  let worker: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let accountant: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let managerEmail = "";
  let workerEmail = "";
  let companyId = "";
  let foreignCompanyId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    managerEmail = `hr-manager-${tag}@example.com`;
    workerEmail = `hr-worker-${tag}@example.com`;
    const users = await Promise.all([
      createTestUser(managerEmail, "HR Manager"),
      createTestUser(workerEmail, "HR Worker"),
      createTestUser(`hr-viewer-${tag}@example.com`, "HR Viewer"),
      createTestUser(`hr-outsider-${tag}@example.com`, "HR Outsider"),
      createTestUser(`hr-accountant-${tag}@example.com`, "HR Accountant"),
    ]);
    for (const created of users) {
      expect(created.success).toBe(true);
      if (created.success) {
        const id = created.data.user.id;
        cleanups.push(() => deleteTestUser(id));
      }
    }
    const [m, w, v, o, a] = users;
    if (!m?.success || !w?.success || !v?.success || !o?.success || !a?.success) {
      return;
    }
    manager = m.data.user;
    worker = w.data.user;
    viewer = v.data.user;
    outsider = o.data.user;
    accountant = a.data.user;

    const created = await createHrCompany({
      ownerUserId: owner.id,
      name: `HR test ${tag}`,
      members: [
        { userId: manager.id, role: CompanyMemberRole.MEMBER },
        { userId: worker.id, role: CompanyMemberRole.MEMBER },
        { userId: viewer.id, role: CompanyMemberRole.VIEWER },
        { userId: accountant.id, role: CompanyMemberRole.ACCOUNTANT },
      ],
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    companyId = created;
    cleanups.unshift(() => deleteHrCompany(created));
    const foreign = await createHrCompany({
      ownerUserId: outsider.id,
      name: `HR foreign ${tag}`,
    });
    if (foreign) {
      foreignCompanyId = foreign;
      cleanups.unshift(() => deleteHrCompany(foreign));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  // Shared state built up by the ordered cases below.
  let operationsId = "";
  let warehouseId = "";
  let managerEmployeeId = "";
  let workerEmployeeId = "";
  let paidTypeId = "";
  let sickTypeId = "";

  it(
    "builds a department tree with a cost dimension and refuses cycles",
    async () => {
      const operations = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentCreate.POST,
        data: {
          companyId,
          name: "Operations",
          code: "OPS",
          createDimension: true,
        },
        user: owner,
      });
      expect(operations.success).toBe(true);
      if (!operations.success) {
        return;
      }
      operationsId = operations.data.department.id;
      expect(operations.data.department.dimensionId).not.toBeNull();
      const [dimension] = await db
        .select()
        .from(accountingDimensions)
        .where(
          eq(
            accountingDimensions.id,
            operations.data.department.dimensionId ?? "",
          ),
        );
      expect(dimension?.dimensionType).toBe("DEPARTMENT");
      expect(dimension?.code).toBe("OPS");

      const warehouse = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentCreate.POST,
        data: { companyId, name: "Warehouse", parentId: operationsId },
        user: owner,
      });
      expect(warehouse.success).toBe(true);
      if (!warehouse.success) {
        return;
      }
      warehouseId = warehouse.data.department.id;

      const cycle = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentUpdate.PATCH,
        urlPathParams: { departmentId: operationsId },
        data: { parentId: warehouseId },
        user: owner,
      });
      expect(cycle.success).toBe(false);
      expect(!cycle.success && cycle.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      const byMember = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: departmentCreate.POST,
        data: { companyId, name: "Shadow IT" },
        user: worker,
      });
      expect(!byMember.success && byMember.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );

  it(
    "adds employees with a manager and one employee per login",
    async () => {
      const boss = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Jonas Klein",
          employeeNumber: "E-1",
          departmentId: operationsId,
          loginEmail: managerEmail,
        },
        user: owner,
      });
      expect(boss.success).toBe(true);
      if (!boss.success) {
        return;
      }
      managerEmployeeId = boss.data.employee.id;

      const anna = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: {
          companyId,
          name: "Anna Weber",
          employeeNumber: "E-2",
          jobTitle: "Warehouse lead",
          departmentId: warehouseId,
          managerId: managerEmployeeId,
          loginEmail: workerEmail,
          iban: "DE89 3704 0044 0532 0130 00",
          hourlyCost: 32.5,
          notes: "Company car",
        },
        user: owner,
      });
      expect(anna.success).toBe(true);
      if (!anna.success) {
        return;
      }
      workerEmployeeId = anna.data.employee.id;

      const sameLogin = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Duplicate", loginEmail: managerEmail },
        user: owner,
      });
      expect(!sameLogin.success && sameLogin.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const sameNumber = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Duplicate", employeeNumber: "E-2" },
        user: owner,
      });
      expect(!sameNumber.success && sameNumber.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );

      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeList.GET,
        data: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: viewer,
      });
      expect(list.success).toBe(true);
      if (!list.success) {
        return;
      }
      const row = list.data.employees.find((e) => e.id === workerEmployeeId);
      expect(row).toMatchObject({
        departmentName: "Warehouse",
        managerName: "Jonas Klein",
        hasLogin: true,
      });
      expect(list.data.canWrite).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "protects employee financial details, HR notes and login addresses",
    async () => {
      const read = (user: JwtPrivatePayloadType) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: employeeGet.GET,
          urlPathParams: { employeeId: workerEmployeeId },
          user,
        });
      const asOwner = await read(owner);
      expect(asOwner.success && asOwner.data).toMatchObject({
        canSeePrivate: true,
        iban: "DE89370400440532013000",
        hourlyCost: 32.5,
        notes: "Company car",
        loginEmail: workerEmail,
        canRequestTimeOff: true,
      });
      for (const user of [worker, manager, viewer]) {
        const result = await read(user);
        expect(result.success).toBe(true);
        expect(result.success && result.data).toMatchObject({
          name: "Anna Weber",
          canSeePrivate: false,
          iban: null,
          hourlyCost: null,
          notes: null,
          loginEmail: user.id === worker.id ? workerEmail : null,
          canRequestTimeOff: user.id === worker.id,
        });
      }
      const asAccountant = await read(accountant);
      expect(asAccountant.success && asAccountant.data).toMatchObject({
        canSeePrivate: true,
        iban: "DE89370400440532013000",
        hourlyCost: 32.5,
        notes: null,
        loginEmail: null,
        canRequestTimeOff: false,
      });
      const denied = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeUpdate.PATCH,
        urlPathParams: { employeeId: workerEmployeeId },
        user: manager,
        data: { hourlyCost: 1, notes: "Unauthorised edit" },
      });
      expect(denied.success || denied.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    },
    TIMEOUT,
  );

  it(
    "creates the default time off types exactly once",
    async () => {
      for (let round = 0; round < 2; round += 1) {
        const types = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: typeList.GET,
          data: {
            companyId,
            status: HrStatusFilter.ALL,
            page: 1,
            pageSize: 50,
          },
          user: worker,
        });
        expect(types.success).toBe(true);
        if (!types.success) {
          return;
        }
        expect(types.data.types.map((type) => type.code)).toEqual([
          "PAID_LEAVE",
          "SICK_LEAVE",
          "UNPAID_LEAVE",
        ]);
        expect(types.data.types[0]?.name).toBe("Paid leave");
        paidTypeId = types.data.types[0]?.id ?? "";
        sickTypeId = types.data.types[1]?.id ?? "";
      }
      const stored = await db
        .select({ name: hrTimeOffTypes.name })
        .from(hrTimeOffTypes)
        .where(eq(hrTimeOffTypes.companyId, companyId));
      expect(stored).toHaveLength(3);
      // Stored as translation keys, translated at display time.
      expect(stored.map((row) => row.name)).toContain(
        "defaultTypes.paidLeave",
      );
    },
    TIMEOUT,
  );

  it(
    "allocates 25 days, counts a Mon-Fri week as 5 and lets the manager approve",
    async () => {
      const byMember = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          year: YEAR,
          amount: 25,
        },
        user: worker,
      });
      expect(!byMember.success && byMember.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const allocation = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          year: YEAR,
          amount: 25,
        },
        user: owner,
      });
      expect(allocation.success).toBe(true);

      const forSomeoneElse = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: managerEmployeeId,
          typeId: paidTypeId,
          startDate: day(`${YEAR}-03-01`),
          endDate: day(`${YEAR}-03-05`),
        },
        user: worker,
      });
      expect(!forSomeoneElse.success && forSomeoneElse.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          startDate: day(`${YEAR}-03-01`),
          endDate: day(`${YEAR}-03-05`),
          reason: "Spring break",
        },
        user: worker,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      expect(created.data.request).toMatchObject({
        amount: 5,
        status: TimeOffRequestStatus.DRAFT,
      });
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

      const selfApproved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestApprove.POST,
        urlPathParams: { requestId },
        data: {},
        user: worker,
      });
      expect(!selfApproved.success && selfApproved.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const byViewer = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestApprove.POST,
        urlPathParams: { requestId },
        data: {},
        user: viewer,
      });
      expect(!byViewer.success && byViewer.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const approved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestApprove.POST,
        urlPathParams: { requestId },
        data: { decisionNote: "Enjoy" },
        user: manager,
      });
      expect(approved.success && approved.data.request).toMatchObject({
        status: TimeOffRequestStatus.APPROVED,
        decisionNote: "Enjoy",
      });

      const balance = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: balanceDefinition.GET,
        data: { employeeId: workerEmployeeId, year: YEAR },
        user: worker,
      });
      expect(balance.success).toBe(true);
      if (!balance.success) {
        return;
      }
      expect(
        balance.data.balances.find((row) => row.typeId === paidTypeId),
      ).toMatchObject({ allocated: 25, taken: 5, pending: 0, remaining: 20 });
    },
    TIMEOUT,
  );

  it(
    "counts people and time off with the rights of the lists behind them",
    async () => {
      const today = new Date().toISOString().slice(0, 10);
      const [request] = await db
        .insert(hrTimeOffRequests)
        .values([
          { companyId, employeeId: workerEmployeeId, typeId: paidTypeId, startDate: today, endDate: today, amount: "1", status: TimeOffRequestStatus.APPROVED },
          { companyId, employeeId: workerEmployeeId, typeId: paidTypeId, startDate: `${YEAR}-10-04`, endDate: `${YEAR}-10-04`, amount: "1", status: TimeOffRequestStatus.SUBMITTED },
        ])
        .returning({ id: hrTimeOffRequests.id });
      expect(request).toBeTruthy();
      const read = async (user: JwtPrivatePayloadType, company = companyId) => {
        const answer = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: hrFigures.GET,
          data: { companyId: company },
          user,
        });
        return answer.success ? answer.data : undefined;
      };
      const all = await read(owner);
      const active = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeList.GET,
        data: { companyId, status: HrStatusFilter.ACTIVE, page: 1, pageSize: 50 },
        user: owner,
      });
      const headcount = active.success ? active.data.total : -1;
      const sum = (rows?: { cells: Record<string, string | number | boolean | null> }[]) =>
        rows?.reduce((total, { cells }) => total + Number(cells["people"]), 0);
      expect(sum(all?.peopleByDepartment?.rows)).toBe(headcount);
      expect(sum(all?.peopleByType?.rows)).toBe(headcount);
      expect(all).toMatchObject({
        absentToday: { current: { value: 1 } },
        requestsToApprove: { current: { value: 1 } },
      });
      expect(all?.absentTodayList?.rows).toHaveLength(1);

      // The manager sees and decides for the team, the worker sees only the own day.
      const team = await read(manager);
      expect(team).toMatchObject({ absentToday: { current: { value: 1 } }, requestsToApprove: { current: { value: 1 } } });
      expect(team?.absentToday?.note).toBeTruthy();
      const own = await read(worker);
      expect([own?.absentToday?.current.value, own?.requestsToApprove]).toEqual([1, undefined]);

      // Someone without a team gets no number that would read as "nobody is away".
      const seen = await read(viewer);
      expect(sum(seen?.peopleByType?.rows)).toBe(headcount);
      expect([seen?.absentToday, seen?.absentTodayList, seen?.requestsToApprove]).toEqual([undefined, undefined, undefined]);
      expect(await read(outsider)).toBeUndefined();
      const empty = await read(outsider, foreignCompanyId);
      expect([empty?.peopleByType?.rows, empty?.absentToday?.current.value]).toEqual([[], 0]);

      await db.delete(hrTimeOffRequests).where(
        and(eq(hrTimeOffRequests.companyId, companyId), inArray(hrTimeOffRequests.startDate, [today, `${YEAR}-10-04`])),
      );
    },
    TIMEOUT,
  );

  it(
    "refuses overlapping and over-balance requests",
    async () => {
      const overlap = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: sickTypeId,
          startDate: day(`${YEAR}-03-04`),
          endDate: day(`${YEAR}-03-08`),
        },
        user: worker,
      });
      expect(!overlap.success && overlap.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      // Six weeks = 30 working days, 20 are left.
      const tooLong = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          startDate: day(`${YEAR}-04-05`),
          endDate: day(`${YEAR}-05-14`),
        },
        user: worker,
      });
      expect(!tooLong.success && tooLong.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect(!tooLong.success && tooLong.message).toContain("20");
    },
    TIMEOUT,
  );

  it(
    "takes sick leave without an allocation and approves at once without approval",
    async () => {
      const noApproval = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: typeUpdate.PATCH,
        urlPathParams: { typeId: sickTypeId },
        data: { requiresApproval: false },
        user: owner,
      });
      expect(noApproval.success).toBe(true);
      const sick = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: sickTypeId,
          startDate: day(`${YEAR}-06-07`),
          endDate: day(`${YEAR}-06-13`),
        },
        user: worker,
      });
      expect(sick.success && sick.data.request.amount).toBe(5);
      if (!sick.success) {
        return;
      }
      const submitted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestSubmit.POST,
        urlPathParams: { requestId: sick.data.request.id },
        user: worker,
      });
      expect(submitted.success && submitted.data.request.status).toBe(
        TimeOffRequestStatus.APPROVED,
      );
      const [type] = await db
        .select({ name: hrTimeOffTypes.name })
        .from(hrTimeOffTypes)
        .where(
          and(
            eq(hrTimeOffTypes.id, sickTypeId),
            eq(hrTimeOffTypes.companyId, companyId),
          ),
        );
      // Changing the rules leaves the translatable default name alone.
      expect(type?.name).toBe("defaultTypes.sickLeave");
    },
    TIMEOUT,
  );

  it(
    "keeps other companies out",
    async () => {
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeGet.GET,
        urlPathParams: { employeeId: workerEmployeeId },
        user: outsider,
      });
      expect(!read.success && read.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeList.GET,
        data: {
          companyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: outsider,
      });
      expect(!list.success && list.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const ownList = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeList.GET,
        data: {
          companyId: foreignCompanyId,
          status: HrStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
        user: outsider,
      });
      expect(ownList.success && ownList.data.employees).toEqual([]);
      const allocate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: allocationCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          year: YEAR,
          amount: 5,
        },
        user: outsider,
      });
      expect(!allocate.success && allocate.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
    },
    TIMEOUT,
  );


  it(
    "checks the balance again on approval after a corrective allocation",
    async () => {
      const remaining = async (): Promise<number> => {
        const balance = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: balanceDefinition.GET,
          data: { employeeId: workerEmployeeId, year: YEAR },
          user: owner,
        });
        return balance.success
          ? (balance.data.balances.find((row) => row.typeId === paidTypeId)
              ?.remaining ?? 0)
          : 0;
      };
      const allocate = (amount: number) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: allocationCreate.POST,
          data: { employeeId: workerEmployeeId, typeId: paidTypeId, year: YEAR, amount },
          user: owner,
        });
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          startDate: day(`${YEAR}-09-07`),
          endDate: day(`${YEAR}-09-11`),
        },
        user: worker,
      });
      expect(created.success).toBe(true);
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
      expect(submitted.success).toBe(true);
      // Take back all but 2 free days (the balance already holds the 5
      // pending ones): the 5-day request no longer fits.
      const cut = (await remaining()) + 5 - 2;
      expect((await allocate(-cut)).success).toBe(true);
      const approve = () =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: requestApprove.POST,
          urlPathParams: { requestId },
          data: {},
          user: manager,
        });
      const refused = await approve();
      expect(refused.success).toBe(false);
      expect((await allocate(cut)).success).toBe(true);
      const approved = await approve();
      expect(approved.success && approved.data.request.status).toBe(
        TimeOffRequestStatus.APPROVED,
      );
    },
    TIMEOUT,
  );
  it(
    "refuses cross-year leave, drafts of an archived type and a unit change in use",
    async () => {
      const crossYear = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: paidTypeId,
          startDate: day(`${YEAR}-12-27`),
          endDate: day(`${YEAR + 1}-01-07`),
        },
        user: worker,
      });
      expect(crossYear.success).toBe(false);

      const unitChange = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: typeUpdate.PATCH,
        urlPathParams: { typeId: paidTypeId },
        data: { unit: TimeOffUnit.HOURS },
        user: owner,
      });
      expect(unitChange.success).toBe(false);

      const draft = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: sickTypeId,
          startDate: day(`${YEAR}-10-04`),
          endDate: day(`${YEAR}-10-05`),
        },
        user: worker,
      });
      expect(draft.success).toBe(true);
      if (!draft.success) {
        return;
      }
      const setActive = (isActive: boolean) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: typeUpdate.PATCH,
          urlPathParams: { typeId: sickTypeId },
          data: { isActive },
          user: owner,
        });
      expect((await setActive(false)).success).toBe(true);
      const submit = () =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: requestSubmit.POST,
          urlPathParams: { requestId: draft.data.request.id },
          user: worker,
        });
      expect((await submit()).success).toBe(false);
      expect((await setActive(true)).success).toBe(true);
      expect((await submit()).success).toBe(true);
    },
    TIMEOUT,
  );
  it(
    "takes last year's rest over once, and never more than is left",
    async () => {
      const grant = (
        year: number,
        amount: number,
        carryFromYear?: number,
      ): ReturnType<typeof sendTestRequest<typeof allocationCreate.POST>> =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: allocationCreate.POST,
          data: {
            employeeId: managerEmployeeId,
            typeId: paidTypeId,
            year,
            amount,
            carryFromYear,
          },
          user: owner,
        });
      const rowOf = async (
        year: number,
      ): Promise<{
        remaining: number | null;
        lastYearLeft: number;
        why: string;
        left: string;
      }> => {
        const read = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: balanceDefinition.GET,
          data: { employeeId: managerEmployeeId, year },
          user: owner,
        });
        const row = read.success
          ? read.data.balances.find(({ typeId }) => typeId === paidTypeId)
          : undefined;
        return row ?? expect.unreachable("no balance");
      };
      const balanceOf = async (
        year: number,
      ): Promise<{ remaining: number | null; lastYearLeft: number }> => {
        const { remaining, lastYearLeft } = await rowOf(year);
        return { remaining, lastYearLeft };
      };
      const whyOf = async (year: number): Promise<string> =>
        (await rowOf(year)).why;
      const [old, next] = [YEAR + 3, YEAR + 4];
      // Nothing entered and everything used are both 0, and read differently.
      expect(await rowOf(old)).toMatchObject({
        remaining: 0,
        left: "No allowance entered yet",
        allowanceEntered: false,
      });
      expect((await grant(old, 17)).success).toBe(true);
      expect((await grant(next, 24)).success).toBe(true);
      expect(await balanceOf(next)).toEqual({
        remaining: 24,
        lastYearLeft: 17,
      });

      const tooMuch = await grant(next, 18, old);
      expect(!tooMuch.success && tooMuch.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect((await grant(next, 17, old)).success).toBe(true);
      expect(await balanceOf(next)).toEqual({ remaining: 41, lastYearLeft: 0 });
      expect(await rowOf(old)).toMatchObject({
        remaining: 0,
        left: "0 days",
        allowanceEntered: true,
      });
      expect((await grant(next, 17, old)).success).toBe(false);
      // A year whose days all moved on still had an allowance.
      expect(await whyOf(old)).toBe(
        `17 days allowance, 17 days carried over to ${next}`,
      );
      expect(await whyOf(next)).toBe(
        `24 days allowance, 17 days carried over from ${old}`,
      );
    },
    TIMEOUT,
  );
  it(
    "refuses to archive a manager of active employees and names them",
    async () => {
      const archived = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeArchive.POST,
        urlPathParams: { employeeId: managerEmployeeId },
        data: {},
        user: owner,
      });
      expect(!archived.success && archived.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect(!archived.success && archived.message).toContain("Anna Weber");

      const worker2 = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeArchive.POST,
        urlPathParams: { employeeId: workerEmployeeId },
        data: { endDate: day(`${YEAR}-12-31`) },
        user: owner,
      });
      expect(worker2.success && worker2.data.employee.isActive).toBe(false);
      const afterReportsLeft = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeArchive.POST,
        urlPathParams: { employeeId: managerEmployeeId },
        data: {},
        user: owner,
      });
      expect(afterReportsLeft.success).toBe(true);
    },
    TIMEOUT,
  );
  it(
    "bounds hourly leave by its days and checks one changed date and new references",
    async () => {
      const [hourly] = await db
        .insert(hrTimeOffTypes)
        .values({
          companyId,
          name: "Doctor visit",
          code: "DOC",
          unit: TimeOffUnit.HOURS,
          requiresAllocation: false,
        })
        .returning({ id: hrTimeOffTypes.id });
      const tooMany = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: requestCreate.POST,
        data: {
          employeeId: workerEmployeeId,
          typeId: hourly?.id ?? "",
          startDate: day(`${YEAR}-11-07`),
          endDate: day(`${YEAR}-11-07`),
          hours: 2000,
        },
        user: worker,
      });
      expect(!tooMany.success && tooMany.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      const started = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeUpdate.PATCH,
        urlPathParams: { employeeId: workerEmployeeId },
        data: { startDate: day(`${YEAR}-01-01`) },
        user: owner,
      });
      expect(started.success).toBe(true);
      // Only an end date, before the stored start date.
      const ended = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeUpdate.PATCH,
        urlPathParams: { employeeId: workerEmployeeId },
        data: { endDate: day(`${YEAR - 1}-06-30`) },
        user: owner,
      });
      expect(!ended.success && ended.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      // An archived employee cannot become someone's manager.
      const former = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Former Lead" },
        user: owner,
      });
      expect(former.success).toBe(true);
      if (!former.success) {
        return;
      }
      await db
        .update(hrEmployees)
        .set({ isActive: false })
        .where(eq(hrEmployees.id, former.data.employee.id));
      const reassigned = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeUpdate.PATCH,
        urlPathParams: { employeeId: workerEmployeeId },
        data: { managerId: former.data.employee.id },
        user: owner,
      });
      expect(!reassigned.success && reassigned.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    },
    TIMEOUT,
  );
});
