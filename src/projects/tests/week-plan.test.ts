/**
 * Weekly plan on a real database: several people on one job, leave, holiday
 * and a second job at the same time as clashes, copy and move of a week, and
 * that a viewer only reads.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { CompanyMemberRole } from "@/companies/enum";
import { hrEmployees, hrTimeOffRequests, hrTimeOffTypes } from "@/hr/db";
import { TimeOffRequestStatus } from "@/hr/enum";

import { projects } from "../db";
import { PlanClash, ProjectsScope } from "../enum";
import assignmentDelete from "../plan/[assignmentId]/delete/definition";
import assignmentUpdate from "../plan/[assignmentId]/update/definition";
import planAdd from "../plan/add/definition";
import planCopy from "../plan/copy-week/definition";
import planWeek from "../plan/week/definition";
import { createProjectsCompany, deleteProjectsCompany } from "./fixture";

const TIMEOUT = 60_000;
// Monday 4 January 2027; Wednesday the 6th is a holiday nowhere in the test.
const MONDAY = "2027-01-04";
const TUESDAY = "2027-01-05";
const NEXT_MONDAY = "2027-01-11";

describe("weekly plan", () => {
  let owner: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let companyId = "";
  let projectId = "";
  let otherProjectId = "";
  let anna = "";
  let ben = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const viewerUser = await createTestUser(
      `plan-viewer-${tag}@example.com`,
      "Plan Viewer",
    );
    expect(viewerUser.success).toBe(true);
    if (!viewerUser.success) {
      return;
    }
    viewer = viewerUser.data.user;
    cleanups.push(() => deleteTestUser(viewerUser.data.user.id));
    const created = await createProjectsCompany({
      ownerUserId: owner.id,
      name: `Week plan ${tag}`,
      members: [{ userId: viewer.id, role: CompanyMemberRole.VIEWER }],
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    companyId = created.companyId;
    cleanups.unshift(() => deleteProjectsCompany(created.companyId));
    const people = await db
      .insert(hrEmployees)
      .values([
        { companyId, name: "Anna", userId: owner.id },
        { companyId, name: "Ben" },
      ])
      .returning({ id: hrEmployees.id });
    anna = people[0]?.id ?? "";
    ben = people[1]?.id ?? "";
    const jobs = await db
      .insert(projects)
      .values([
        { companyId, name: "Bathroom" },
        { companyId, name: "Roof" },
      ])
      .returning({ id: projects.id });
    projectId = jobs[0]?.id ?? "";
    otherProjectId = jobs[1]?.id ?? "";
    const [type] = await db
      .insert(hrTimeOffTypes)
      .values({ companyId, name: "Paid leave", code: "PL" })
      .returning({ id: hrTimeOffTypes.id });
    await db.insert(hrTimeOffRequests).values({
      companyId,
      employeeId: ben,
      typeId: type?.id ?? "",
      startDate: TUESDAY,
      endDate: TUESDAY,
      amount: "1",
      status: TimeOffRequestStatus.APPROVED,
    });
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const week = (
    day: string,
    user: JwtPrivatePayloadType,
    scope: typeof ProjectsScope.ALL | typeof ProjectsScope.MINE = ProjectsScope.ALL,
  ): ReturnType<typeof sendTestRequest<typeof planWeek.GET>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: planWeek.GET,
      data: { companyId, day: new Date(day), scope },
      user,
    });
  const add = (
    date: string,
    project: string,
    employeeIds: string[],
    user = owner,
  ): ReturnType<typeof sendTestRequest<typeof planAdd.POST>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: planAdd.POST,
      data: {
        date: new Date(date),
        startTime: "07:00",
        endTime: "15:30",
        projectId: project,
        employeeIds,
      },
      user,
    });

  it(
    "plans people and names leave and double bookings",
    async () => {
      const both = await add(MONDAY, projectId, [anna, ben]);
      expect(both.success && both.data.added.map((row) => row.clashes)).toEqual([
        [],
        [],
      ]);
      const again = await add(MONDAY, projectId, [anna]);
      expect(again.success && again.data).toMatchObject({
        added: [],
        alreadyPlanned: 1,
      });

      const onLeave = await add(TUESDAY, projectId, [ben]);
      expect(onLeave.success && onLeave.data.added[0]?.clashes).toEqual([
        PlanClash.LEAVE,
      ]);
      const twice = await add(MONDAY, otherProjectId, [anna]);
      expect(twice.success && twice.data.added[0]?.clashes).toEqual([
        PlanClash.DOUBLE_BOOKED,
      ]);

      const plan = await week(TUESDAY, owner);
      expect(plan.success && plan.data.assignments).toHaveLength(4);
      // Both of Anna's Monday jobs and Ben's day of leave.
      expect(plan.success && plan.data.clashCount).toBe(3);
      const mine = await week(TUESDAY, owner, ProjectsScope.MINE);
      expect(mine.success && mine.data.people.map((row) => row.employeeName)).toEqual(
        ["Anna"],
      );
    },
    TIMEOUT,
  );

  it(
    "lets a viewer read and nothing else",
    async () => {
      const read = await week(MONDAY, viewer);
      expect(read.success && read.data.canWrite).toBe(false);
      const written = await add(MONDAY, projectId, [ben], viewer);
      expect(!written.success && written.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );

  it(
    "moves and removes a job and copies and moves a week",
    async () => {
      const plan = await week(MONDAY, owner);
      const double = plan.success
        ? plan.data.assignments.find((row) => row.projectId === otherProjectId)
        : undefined;
      const moved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: assignmentUpdate.PATCH,
        urlPathParams: { assignmentId: double?.id ?? "" },
        data: { date: new Date(TUESDAY) },
        user: owner,
      });
      expect(moved.success && moved.data.assignment).toMatchObject({
        date: TUESDAY,
        clashes: [],
      });
      const removed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: assignmentDelete.DELETE,
        urlPathParams: { assignmentId: double?.id ?? "" },
        user: owner,
      });
      expect(removed.success).toBe(true);

      const copy = (
        fromWeek: string,
        toWeek: string,
        move: boolean,
      ): ReturnType<typeof sendTestRequest<typeof planCopy.POST>> =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: planCopy.POST,
          data: {
            companyId,
            fromWeek: new Date(fromWeek),
            toWeek: new Date(toWeek),
            move,
          },
          user: owner,
        });
      const copied = await copy(MONDAY, NEXT_MONDAY, false);
      expect(copied.success && copied.data).toMatchObject({
        copied: 3,
        alreadyPlanned: 0,
        clashCount: 0,
      });
      const twice = await copy(MONDAY, NEXT_MONDAY, false);
      expect(twice.success && twice.data).toMatchObject({
        copied: 0,
        alreadyPlanned: 3,
      });
      const away = await copy(NEXT_MONDAY, "2027-01-18", true);
      expect(away.success && away.data.copied).toBe(3);
      const left = await week(NEXT_MONDAY, owner);
      expect(left.success && left.data.assignments).toEqual([]);
    },
    TIMEOUT,
  );
});
