/**
 * Project and timesheet guards (ERP review M25): billing terms need an
 * invoicing role, closing through update runs the unbilled-hours check,
 * hours of a closed project stay as closed and 0.001 h is refused.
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

import { CompanyMemberRole } from "@/companies/enum";
import employeeCreate from "@/hr/employee/create/definition";

import { projects } from "../db";
import { ProjectBillingMode, ProjectStatus } from "../enum";
import projectUpdate from "../project/[projectId]/update/definition";
import projectCreate from "../project/create/definition";
import timesheetDelete from "../timesheet/[entryId]/delete/definition";
import timesheetUpdate from "../timesheet/[entryId]/update/definition";
import timesheetCreate from "../timesheet/create/definition";
import { createProjectsCompany, deleteProjectsCompany } from "./fixture";

const TIMEOUT = 60_000;

describe("project guards", () => {
  let owner: JwtPrivatePayloadType;
  let member: JwtPrivatePayloadType;
  let companyId = "";
  let partnerId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const memberUser = await createTestUser(
      `projects-guard-member-${tag}@example.com`,
      "Projects Guard Member",
    );
    expect(memberUser.success).toBe(true);
    if (!memberUser.success) {
      return;
    }
    member = memberUser.data.user;
    cleanups.push(() => deleteTestUser(memberUser.data.user.id));
    const created = await createProjectsCompany({
      ownerUserId: owner.id,
      name: `Projects guards ${tag}`,
      members: [{ userId: member.id, role: CompanyMemberRole.MEMBER }],
    });
    expect(created).not.toBeNull();
    if (created) {
      companyId = created.companyId;
      partnerId = created.partnerId;
      cleanups.unshift(() => deleteProjectsCompany(created.companyId));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it(
    "guards rates, closing, closed hours and tiny hours",
    async () => {
      const employee = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: employeeCreate.POST,
        data: { companyId, name: "Guard Worker" },
        user: owner,
      });
      const project = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectCreate.POST,
        data: {
          companyId,
          name: "Guarded project",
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
      const employeeId = employee.data.employee.id;

      const rate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectUpdate.PATCH,
        urlPathParams: { projectId },
        data: { hourlyRate: 10 },
        user: member,
      });
      expect(!rate.success && rate.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );

      const tiny = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetCreate.POST,
        data: {
          projectId,
          employeeId,
          entryDate: new Date("2026-12-01T00:00:00.000Z"),
          hours: 0.001,
          description: "Blink",
        },
        user: owner,
      });
      expect(tiny.success).toBe(false);

      const logged = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetCreate.POST,
        data: {
          projectId,
          employeeId,
          entryDate: new Date("2026-12-01T00:00:00.000Z"),
          hours: 3,
          description: "Work",
        },
        user: owner,
      });
      expect(logged.success).toBe(true);
      if (!logged.success) {
        return;
      }
      const entryId = logged.data.entry.id;

      const closing = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: projectUpdate.PATCH,
        urlPathParams: { projectId },
        data: { status: ProjectStatus.DONE },
        user: owner,
      });
      expect(!closing.success && closing.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );

      // Closed (by the close action) with the hours still on it.
      await db
        .update(projects)
        .set({ status: ProjectStatus.DONE })
        .where(eq(projects.id, projectId));
      const edit = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetUpdate.PATCH,
        urlPathParams: { entryId },
        data: { hours: 5 },
        user: owner,
      });
      expect(!edit.success && edit.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const removal = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: timesheetDelete.DELETE,
        urlPathParams: { entryId },
        user: owner,
      });
      expect(!removal.success && removal.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );
});
