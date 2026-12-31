/**
 * CRM pipeline rules on a real database: default stages, stage probability
 * on move, won via the won stage, lost needs a reason, reopen, activities,
 * the analysis matching the opportunity rows, cross-company and read-only
 * access.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, count, eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { senseDashboards } from "next-vibe/dataflow/dashboard/db";
import saveDashboard from "next-vibe/dataflow/dashboard/save/definition";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { CompanyMemberRole } from "@/companies/enum";

import activityDone from "../activity/[activityId]/done/definition";
import activityUpdate from "../activity/[activityId]/update/definition";
import activityCreate from "../activity/create/definition";
import activityList from "../activity/list/definition";
import { contactPartners } from "@/contacts/db";
import { paymentEstimates } from "@/payment/db";

import { crmOpportunities, crmStages } from "../db";
import { CrmActivityDue, CrmActivityKind, OpportunityStatus } from "../enum";
import figures from "../figures/definition";
import { CRM_PIPELINE_FIGURES_ALIAS } from "../figures/constants";
import opportunityGet from "../opportunity/[opportunityId]/get/definition";
import opportunityLost from "../opportunity/[opportunityId]/lost/definition";
import opportunityMove from "../opportunity/[opportunityId]/move/definition";
import opportunityQuote from "../opportunity/[opportunityId]/quote/definition";
import opportunityReopen from "../opportunity/[opportunityId]/reopen/definition";
import opportunityUpdate from "../opportunity/[opportunityId]/update/definition";
import opportunityCreate from "../opportunity/create/definition";
import pipeline from "../opportunity/list/definition";
import { CRM_PIPELINE_DASHBOARD_ALIAS } from "../report/pipeline/constants";
import pipelineReport from "../report/pipeline/definition";
import stageArchive from "../stage/[stageId]/archive/definition";
import stageCreate from "../stage/create/definition";
import stageList from "../stage/list/definition";
import { createCrmCompany, deleteCrmCompany } from "./fixture";

const TIMEOUT = 60_000;
const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);

function dayOffset(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

describe("CRM pipeline", () => {
  let admin: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let member: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let companyId = "";
  let foreignCompanyId = "";
  const cleanups: (() => Promise<void>)[] = [];
  const stageIds: Record<string, string> = {};
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const viewerUser = await createTestUser(
      `crm-viewer-${tag}@example.com`,
      "CRM Viewer",
    );
    const memberUser = await createTestUser(
      `crm-member-${tag}@example.com`,
      "CRM Member",
    );
    expect(memberUser.success).toBe(true);
    if (!memberUser.success) {
      return;
    }
    member = memberUser.data.user;
    cleanups.push(() => deleteTestUser(memberUser.data.user.id));
    const outsiderUser = await createTestUser(
      `crm-outsider-${tag}@example.com`,
      "CRM Outsider",
    );
    expect(viewerUser.success && outsiderUser.success).toBe(true);
    if (!viewerUser.success || !outsiderUser.success) {
      return;
    }
    viewer = viewerUser.data.user;
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(viewerUser.data.user.id));
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));
    const created = await createCrmCompany({
      ownerUserId: admin.id,
      name: `CRM test ${tag}`,
      members: [
        { userId: viewer.id, role: CompanyMemberRole.VIEWER },
        { userId: member.id, role: CompanyMemberRole.MEMBER },
      ],
    });
    const foreign = await createCrmCompany({
      ownerUserId: outsider.id,
      name: `CRM foreign ${tag}`,
    });
    expect(created && foreign).toBeTruthy();
    if (!created || !foreign) {
      return;
    }
    companyId = created;
    foreignCompanyId = foreign;
    cleanups.unshift(() => deleteCrmCompany(created));
    cleanups.unshift(() => deleteCrmCompany(foreign));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const createOpportunity = (
    title: string,
    expectedRevenue: number,
    user: JwtPrivatePayloadType = admin,
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: opportunityCreate.POST,
      data: { companyId, title, expectedRevenue, currency: "EUR" },
      user,
    });

  const move = (opportunityId: string, stageId: string, probability?: number) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: opportunityMove.POST,
      urlPathParams: { opportunityId },
      data: { stageId, probability },
      user: admin,
    });

  it(
    "creates the default stages once, named in the viewer's locale",
    async () => {
      const first = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageList.GET,
        data: { companyId },
        user: admin,
      });
      const second = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageList.GET,
        data: { companyId },
        user: viewer,
      });
      expect(first.success && second.success).toBe(true);
      if (!first.success || !second.success) {
        return;
      }
      expect(
        first.data.stages.map((stage) => [stage.name, stage.probability]),
      ).toEqual([
        ["New", 10],
        ["Qualified", 25],
        ["Proposal sent", 50],
        ["Negotiation", 75],
        ["Won", 100],
      ]);
      expect(first.data.stages.at(-1)?.isWonStage).toBe(true);
      expect(second.data.stages.map((stage) => stage.id)).toEqual(
        first.data.stages.map((stage) => stage.id),
      );
      expect(second.data.canWrite).toBe(false);
      const [rows] = await db
        .select({ value: count() })
        .from(crmStages)
        .where(eq(crmStages.companyId, companyId));
      expect(rows?.value).toBe(5);
      const [stored] = await db
        .select({ nameKey: crmStages.nameKey, name: crmStages.name })
        .from(crmStages)
        .where(eq(crmStages.id, first.data.stages[0]?.id ?? ""));
      expect(stored).toEqual({ nameKey: "stages.new", name: null });
      for (const [index, key] of [
        "new",
        "qualified",
        "proposal",
        "negotiation",
        "won",
      ].entries()) {
        stageIds[key] = first.data.stages[index]?.id ?? "";
      }
    },
    TIMEOUT,
  );

  it(
    "moves apply the stage probability unless it was set by hand",
    async () => {
      const a = await createOpportunity("Office chairs", 1000);
      const b = await createOpportunity("Standing desks", 2000);
      const c = await createOpportunity("Meeting room", 3000);
      expect(a.success && b.success && c.success).toBe(true);
      if (!a.success || !b.success || !c.success) {
        return;
      }
      expect(a.data.opportunity).toMatchObject({
        stageId: stageIds.new,
        stageName: "New",
        probability: 10,
        status: OpportunityStatus.OPEN,
      });
      ids.a = a.data.opportunity.id;
      ids.b = b.data.opportunity.id;
      ids.c = c.data.opportunity.id;

      // The board drops a card on a column by its name, in any case.
      const moved = await move(ids.a, "qualified");
      expect(moved.success && moved.data.opportunity.probability).toBe(25);

      const manual = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityUpdate.PATCH,
        urlPathParams: { opportunityId: ids.b },
        data: { probability: 60 },
        user: admin,
      });
      expect(manual.success).toBe(true);
      const kept = await move(ids.b, stageIds.proposal ?? "");
      expect(kept.success && kept.data.opportunity).toMatchObject({
        stageName: "Proposal sent",
        probability: 60,
      });
      const explicit = await move(ids.b, stageIds.proposal ?? "", 55);
      expect(explicit.success && explicit.data.opportunity.probability).toBe(
        55,
      );
    },
    TIMEOUT,
  );

  it(
    "wins a deal moved into the won stage",
    async () => {
      const won = await move(ids.c ?? "", stageIds.won ?? "");
      expect(won.success && won.data.opportunity).toMatchObject({
        status: OpportunityStatus.WON,
        probability: 100,
      });
      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId: ids.c ?? "" },
        user: admin,
      });
      expect(record.success && record.data.wonAt).toBeTruthy();
    },
    TIMEOUT,
  );

  it(
    "refuses lost without a reason, accepts it with one, and reopens",
    async () => {
      const d = await createOpportunity("Lamps", 500);
      expect(d.success).toBe(true);
      if (!d.success) {
        return;
      }
      ids.d = d.data.opportunity.id;
      const noReason = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityLost.POST,
        urlPathParams: { opportunityId: ids.d },
        data: { lostReason: "   " },
        user: admin,
      });
      expect(noReason.success).toBe(false);

      const lost = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityLost.POST,
        urlPathParams: { opportunityId: ids.d },
        data: { lostReason: "Price too high" },
        user: admin,
      });
      expect(lost.success && lost.data.opportunity).toMatchObject({
        status: OpportunityStatus.LOST,
        probability: 0,
      });
      const movedLost = await move(ids.d, stageIds.qualified ?? "");
      expect(movedLost.success).toBe(false);

      // A second lost deal, reopened: it returns OPEN to its stage.
      const e = await createOpportunity("Shelves", 800);
      expect(e.success).toBe(true);
      if (!e.success) {
        return;
      }
      ids.e = e.data.opportunity.id;
      await move(ids.e, stageIds.negotiation ?? "");
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityLost.POST,
        urlPathParams: { opportunityId: ids.e },
        data: { lostReason: "Bought elsewhere" },
        user: admin,
      });
      const reopened = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityReopen.POST,
        urlPathParams: { opportunityId: ids.e },
        user: admin,
      });
      expect(reopened.success && reopened.data.opportunity).toMatchObject({
        status: OpportunityStatus.OPEN,
        stageName: "Negotiation",
        probability: 75,
      });
      const again = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityReopen.POST,
        urlPathParams: { opportunityId: ids.e },
        user: admin,
      });
      expect(!again.success && again.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "shows the next activity, flags overdue ones and marks them done",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityCreate.POST,
        data: {
          opportunityId: ids.a ?? "",
          kind: CrmActivityKind.CALL,
          summary: "Call about the offer",
          dueDate: day(dayOffset(-2)),
        },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pipeline.GET,
        data: { companyId, page: 1, pageSize: 80 },
        user: admin,
      });
      expect(list.success).toBe(true);
      if (!list.success) {
        return;
      }
      const row = list.data.opportunities.find((item) => item.id === ids.a);
      expect(row).toMatchObject({
        nextActivityDate: dayOffset(-2),
        nextActivityOverdue: true,
      });

      const overdue = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityList.GET,
        data: {
          companyId,
          mine: true,
          due: CrmActivityDue.OVERDUE,
          page: 1,
          pageSize: 50,
        },
        user: admin,
      });
      expect(
        overdue.success &&
          overdue.data.activities.map((activity) => activity.id),
      ).toEqual([created.data.activity.id]);
      const today = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityList.GET,
        data: { companyId, due: CrmActivityDue.TODAY, page: 1, pageSize: 50 },
        user: admin,
      });
      expect(today.success && today.data.total).toBe(0);

      const activityId = created.data.activity.id;
      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityUpdate.GET,
        urlPathParams: { activityId },
        user: admin,
      });
      expect(read.success && read.data.companyId).toBe(companyId);

      const foreign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityUpdate.GET,
        urlPathParams: { activityId },
        user: outsider,
      });
      expect(foreign.success).toBe(false);

      const invalid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityUpdate.PATCH,
        urlPathParams: { activityId },
        data: { assignedUserId: outsider.id },
        user: admin,
      });
      expect(invalid.success).toBe(false);

      const reassigned = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityUpdate.PATCH,
        urlPathParams: { activityId },
        data: { assignedUserId: member.id },
        user: admin,
      });
      expect(
        reassigned.success && reassigned.data.activity.assignedUserId,
      ).toBe(member.id);

      const done = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityDone.POST,
        urlPathParams: { activityId: created.data.activity.id },
        user: admin,
      });
      expect(done.success && done.data.activity.doneAt).toBeTruthy();
      const twice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: activityDone.POST,
        urlPathParams: { activityId: created.data.activity.id },
        user: admin,
      });
      expect(!twice.success && twice.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId: ids.a ?? "" },
        user: admin,
      });
      expect(record.success && record.data.activities[0]?.doneAt).toBeTruthy();
    },
    TIMEOUT,
  );

  it(
    "computes the analysis from the opportunity rows",
    async () => {
      const today = dayOffset(0);
      const data = { companyId, from: day(today), to: day(today) };
      const [report, dashboard, open] = await Promise.all([
        sendTestRequest({ toolExecutionContext: undefined, endpoint: figures.GET, data, user: viewer }),
        sendTestRequest({ toolExecutionContext: undefined, endpoint: pipelineReport.GET, data, user: viewer }),
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: pipeline.GET,
          data: { companyId, status: OpportunityStatus.OPEN, page: 1, pageSize: 80 },
          user: viewer,
        }),
      ]);
      expect(report.success && dashboard.success && open.success).toBe(true);
      if (!report.success || !dashboard.success || !open.success) {
        return;
      }

      const stage = (name: string) => report.data.byStage?.rows.find(({ cells }) => cells.stage === name)?.cells;
      expect(stage("New")).toMatchObject({ count: 0, expected: null });
      expect(stage("Qualified")).toMatchObject({ count: 1, expected: 1000, weighted: 250 });
      expect(stage("Proposal sent")).toMatchObject({ count: 1, expected: 2000, weighted: 1100 });
      expect(stage("Negotiation")).toMatchObject({ count: 1, expected: 800, weighted: 600 });
      expect(report.data.openCount?.current.value).toBe(open.data.opportunities.length);
      expect(report.data.openRevenue?.current.value).toBe(3800);
      expect(report.data.openWeighted?.current.value).toBe(1950);
      expect(report.data.wonCount?.current.value).toBe(1);
      expect(report.data.lostCount?.current.value).toBe(1);
      expect(report.data.winRate?.current.value).toBe(0.5);
      expect(report.data.wonRevenue?.current.value).toBe(3000);
      expect(report.data.avgDaysToWin?.current.value).not.toBeNull();
      const owner = report.data.byOwner?.rows.find(({ key }) => key === `${admin.id}:EUR`);
      expect(owner?.cells).toMatchObject({ open: 3, won: 1, lost: 1, rate: 0.5 });
      expect(dashboard.data.view.range).toEqual({ from: day(today).toISOString(), to: day(dayOffset(1)).toISOString() });
      expect(dashboard.data.view.blocks.find(({ id }) => id === "openCount")?.result).toEqual(report.data.openCount);
      expect(dashboard.data.view.blocks.find(({ id }) => id === "byOwner")?.result).toEqual(report.data.byOwner);
      expect(dashboard.data.view.blocks.some(({ id }) => id === "websiteRevenue")).toBe(false);

      const historical = await sendTestRequest({
        endpoint: pipelineReport.GET,
        data: { ...data, from: day(dayOffset(-2)), to: day(dayOffset(-1)), ownerUserId: admin.id },
        user: viewer,
        toolExecutionContext: undefined,
      });
      expect(historical.success && historical.data.view.blocks.find(({ id }) => id === "wonCount")?.result).toMatchObject({ current: { value: 0 } });
      expect(historical.success && historical.data.view.blocks.find(({ id }) => id === "openCount")?.result).toMatchObject({ current: { value: 3 } });

      const anotherSalesperson = await sendTestRequest({
        endpoint: pipelineReport.GET,
        data: { ...data, ownerUserId: member.id },
        user: viewer,
        toolExecutionContext: undefined,
      });
      expect(anotherSalesperson.success && anotherSalesperson.data.view.blocks.find(({ id }) => id === "openCount")?.result).toMatchObject({ current: { value: 0 } });
    },
    TIMEOUT,
  );

  it("enforces pipeline source and layout permissions for editable blocks", async () => {
    cleanups.unshift(async () => {
      await db.delete(senseDashboards).where(eq(senseDashboards.companyId, companyId));
    });
    const data = { companyId };
    for (const endpoint of [pipelineReport.GET, figures.GET] as const) {
      expect(await sendTestRequest({ endpoint, data, user: outsider, toolExecutionContext: undefined })).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const edit = await sendTestRequest({
      endpoint: pipelineReport.GET,
      data: { ...data, editing: true },
      user: viewer,
      toolExecutionContext: undefined,
    });
    expect(edit.success && edit.data.view.figures).toContainEqual(
      expect.objectContaining({ tool: CRM_PIPELINE_FIGURES_ALIAS, figure: "wonRevenue", shape: "scalar" }),
    );
    expect(edit.success && edit.data.view.canShare).toBe(false);
    expect(edit.success && edit.data.view.blocks.every(({ result }) => result === null)).toBe(true);
    const blocks = [{
      id: "my-won-revenue",
      source: { tool: CRM_PIPELINE_FIGURES_ALIAS, figure: "wonRevenue" },
      display: "tile" as const,
      width: 6 as const,
    }];
    const save = (user: JwtPrivatePayloadType, forCompany: boolean, reset = false) => sendTestRequest({
      endpoint: saveDashboard.PUT,
      data: { ...data, dashboard: CRM_PIPELINE_DASHBOARD_ALIAS, forCompany, blocks: reset ? null : blocks },
      user,
      toolExecutionContext: undefined,
    });
    expect(await save(outsider, false)).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(await save(viewer, true)).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(await save(viewer, false)).toMatchObject({ success: true, data: { origin: "own" } });
    const reopen = await sendTestRequest({ endpoint: pipelineReport.GET, data, user: viewer, toolExecutionContext: undefined });
    expect(reopen.success && reopen.data.view).toMatchObject({
      origin: "own",
      blocks: [{ ...blocks[0], result: { kind: "scalar", current: { value: 3000 } } }],
    });
    expect(await save(viewer, false, true)).toMatchObject({ success: true, data: { origin: "default" } });
  }, TIMEOUT);

  it("adds up each stage per currency over the whole filter, not the loaded page", async () => {
    const stages = await sendTestRequest({ toolExecutionContext: undefined, endpoint: stageList.GET, data: { companyId: foreignCompanyId }, user: outsider });
    const stageId = (stages.success && stages.data.stages[0]?.id) || "";
    for (const [currency, expectedRevenue] of [["EUR", 100.1], ["EUR", 200.2], ["USD", 50]] as const) {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityCreate.POST,
        data: { companyId: foreignCompanyId, title: `Sum ${currency}`, expectedRevenue, currency, stageId },
        user: outsider,
      });
      expect(created.success).toBe(true);
    }
    const read = (data: { search?: string; figures?: string[] }) =>
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pipeline.GET,
        data: { companyId: foreignCompanyId, page: 1, pageSize: 1, ...data },
        user: outsider,
      });
    const list = await read({});
    expect(list.success && list.data.opportunities).toHaveLength(1);
    expect(list.success && list.data.stageTotals).toEqual({
      [stageId]: [{ currency: "EUR", amount: "300.30" }, { currency: "USD", amount: "50.00" }],
    });
    expect(list.success && Object.values(list.data.stageCounts)).toEqual([3]);
    expect(list.success && list.data.dashboardView?.blocks[0]?.result).toMatchObject({
      kind: "records",
      rows: [
        { cells: { currency: "EUR", "sum.expected": "300.30" } },
        { cells: { currency: "USD", "sum.expected": "50.00" } },
      ],
    });
    const filtered = await read({ search: "Sum USD", figures: ["collectionSummary"] });
    expect(filtered.success && filtered.data.collectionSummary?.rows).toHaveLength(1);
    const empty = await read({ search: "no such deal" });
    expect(empty.success && [empty.data.stageTotals, empty.data.dashboardView?.blocks[0]?.result]).toMatchObject([{}, { kind: "records", rows: [] }]);
  }, TIMEOUT);

  it(
    "refuses archiving a stage with open deals and keeps the pipeline usable",
    async () => {
      const inUse = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageArchive.POST,
        urlPathParams: { stageId: stageIds.qualified ?? "" },
        user: admin,
      });
      expect(!inUse.success && inUse.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageCreate.POST,
        data: { companyId, name: "Demo booked", probability: 40 },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      expect(created.data.stage.sequence).toBe(60);
      const archived = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageArchive.POST,
        urlPathParams: { stageId: created.data.stage.id },
        user: admin,
      });
      expect(archived.success && archived.data.stage.isActive).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "keeps companies apart and viewers read-only",
    async () => {
      const foreignRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId: ids.a ?? "" },
        user: outsider,
      });
      // Another company's record answers like a missing one.
      expect(!foreignRead.success && foreignRead.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const foreignMove = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityMove.POST,
        urlPathParams: { opportunityId: ids.a ?? "" },
        data: { stageId: stageIds.new ?? "" },
        user: outsider,
      });
      expect(foreignMove.success).toBe(false);
      const foreignList = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pipeline.GET,
        data: { companyId, page: 1, pageSize: 80 },
        user: outsider,
      });
      expect(!foreignList.success && foreignList.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      // A stage of another company cannot be used for a move.
      const ownList = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stageList.GET,
        data: { companyId: foreignCompanyId },
        user: outsider,
      });
      expect(ownList.success).toBe(true);
      const foreignStage = ownList.success ? ownList.data.stages[0]?.id : "";
      const crossStage = await move(ids.a ?? "", foreignStage ?? "");
      expect(crossStage.success).toBe(false);

      const viewerCreate = await createOpportunity("Viewer deal", 10, viewer);
      expect(!viewerCreate.success && viewerCreate.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const viewerMove = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityMove.POST,
        urlPathParams: { opportunityId: ids.a ?? "" },
        data: { stageId: stageIds.new ?? "" },
        user: viewer,
      });
      expect(!viewerMove.success && viewerMove.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const viewerRead = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId: ids.a ?? "" },
        user: viewer,
      });
      expect(viewerRead.success && viewerRead.data.canWrite).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "a member without document rights gets no quote and nothing is written",
    async () => {
      const name = `Quote guard ${crypto.randomUUID().slice(0, 8)}`;
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityCreate.POST,
        data: { companyId, title: name, companyName: name, currency: "EUR" },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const opportunityId = created.data.opportunity.id;
      const quoted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityQuote.POST,
        urlPathParams: { opportunityId },
        user: member,
      });
      expect(!quoted.success && quoted.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const [opportunity] = await db
        .select({ partnerId: crmOpportunities.partnerId })
        .from(crmOpportunities)
        .where(eq(crmOpportunities.id, opportunityId));
      expect(opportunity?.partnerId ?? null).toBeNull();
      const [contacts] = await db
        .select({ total: count() })
        .from(contactPartners)
        .where(eq(contactPartners.name, name));
      expect(contacts?.total).toBe(0);
    },
    TIMEOUT,
  );
  it(
    "concurrent quotes create one contact and one estimate",
    async () => {
      const name = `Quote race ${crypto.randomUUID().slice(0, 8)}`;
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityCreate.POST,
        data: { companyId, title: name, companyName: name, currency: "EUR" },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const opportunityId = created.data.opportunity.id;
      const results = await Promise.all(
        [0, 1, 2].map(() =>
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: opportunityQuote.POST,
            urlPathParams: { opportunityId },
            user: admin,
          }),
        ),
      );
      expect(results.filter((result) => result.success)).toHaveLength(1);
      const [contacts] = await db
        .select({ total: count() })
        .from(contactPartners)
        .where(eq(contactPartners.name, name));
      expect(contacts?.total).toBe(1);
      const [estimates] = await db
        .select({ total: count() })
        .from(paymentEstimates)
        .where(
          and(
            eq(paymentEstimates.companyId, companyId),
            eq(paymentEstimates.title, name),
          ),
        );
      expect(estimates?.total).toBe(1);
    },
    TIMEOUT,
  );
  it(
    "records a call and schedules its next call exactly once",
    async () => {
      const record = await createOpportunity("Proof inquiry", 0);
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      const opportunityId = record.data.opportunity.id;
      const create = (data: typeof activityCreate.POST.types.RequestOutput) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: activityCreate.POST,
          data,
          user: admin,
        });
      const dueDate = day(dayOffset(0));
      const planned = await create({
        opportunityId,
        kind: CrmActivityKind.CALL,
        summary: "First call",
        dueDate,
      });
      expect(planned.success).toBe(true);
      if (!planned.success) {
        return;
      }

      const todayCalls = () => sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: figures.GET,
        data: { companyId, figures: ["todayCalls"] },
        user: admin,
      });
      const before = await todayCalls();
      expect(before.success && before.data.todayCalls?.rows).toContainEqual(
        expect.objectContaining({
          key: planned.data.activity.id,
          cells: expect.objectContaining({
            summary: "Proof inquiry · First call",
          }),
        }),
      );

      const call = {
        opportunityId,
        completedActivityId: planned.data.activity.id,
        completedCallNote: "Asked for the price of delivery.",
        summary: "Call with delivery price",
        dueDate: day(dayOffset(1)),
      };
      const recorded = await create(call);
      expect(recorded.success && recorded.data).toMatchObject({
        recordedCall: true,
        activity: { dueDate: dayOffset(1), doneAt: null },
      });
      const retry = await create(call);
      expect(!retry.success && retry.errorType).toBe(ErrorResponseTypes.CONFLICT);

      const detail = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: opportunityGet.GET,
        urlPathParams: { opportunityId },
        user: admin,
      });
      expect(detail.success && detail.data.activities).toHaveLength(2);
      expect(detail.success && detail.data.activities).toContainEqual(
        expect.objectContaining({
          id: planned.data.activity.id,
          note: call.completedCallNote,
          doneAt: expect.any(String),
        }),
      );
      const after = await todayCalls();
      expect(after.success && after.data.todayCalls?.rows).not.toContainEqual(
        expect.objectContaining({ key: planned.data.activity.id }),
      );
    },
    TIMEOUT,
  );


});
