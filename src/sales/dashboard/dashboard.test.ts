/**
 * The sales overview on a real database: whose layout is shown, who may change
 * it, and that the numbers on it are the ones of its source.
 */

import assert from "node:assert/strict";

import { afterAll, beforeAll, expect, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { senseDashboards } from "next-vibe/dataflow/dashboard/db";
import saveDefinition from "next-vibe/dataflow/dashboard/save/definition";
import type {
  DashboardView,
  SenseBlock,
} from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { paymentEstimates } from "@/payment/db";
import { EstimateStatus } from "@/payment/enum";

import dashboardDefinition from "./definition";
import { salesDashboard } from "./layout";

const TIMEOUT = 60_000;
const people = new Map<string, JwtPrivatePayloadType>();
let company = "";

function person(name: string): JwtPrivatePayloadType {
  const user = people.get(name);
  expect(user).toBeDefined();
  return user!;
}

async function open(name: string): Promise<DashboardView> {
  const result = await sendTestRequest({
    endpoint: dashboardDefinition.GET,
    data: { companyId: company },
    user: person(name),
    toolExecutionContext: undefined,
  });
  assert(result.success);
  return result.data.view;
}

function save(
  name: string,
  blocks: SenseBlock[] | null,
  forCompany = false,
): ReturnType<typeof sendTestRequest<typeof saveDefinition.PUT>> {
  return sendTestRequest({
    endpoint: saveDefinition.PUT,
    data: {
      dashboard: salesDashboard.dashboard,
      companyId: company,
      forCompany,
      blocks,
    },
    user: person(name),
    toolExecutionContext: undefined,
  });
}

const quotes: SenseBlock = {
  id: "quotes",
  source: { tool: "sales-figures", figure: "openQuotes" },
  display: "tile",
  width: 6,
  steps: [{ kind: "limit", when: "above", value: 1 }],
};
const months: SenseBlock = {
  id: "months",
  source: { tool: "sales-figures", figure: "salesByMonth" },
  display: "line",
  width: 12,
};

beforeAll(async () => {
  for (const name of ["owner", "viewer", "stranger"]) {
    const created = await createTestUser(
      `sense-${name}-${crypto.randomUUID()}@example.com`,
    );
    expect(created.success).toBe(true);
    if (created.success) {
      people.set(name, created.data.user);
    }
  }
  const [row] = await db
    .insert(companies)
    .values({
      name: "Sense test company",
      type: CompanyType.B2B,
      ownerUserId: person("owner").id,
      currency: "EUR",
    })
    .returning({ id: companies.id });
  company = row.id;
  await db.insert(companyMembers).values(
    (["owner", "viewer"] as const).map((name) => ({
      companyId: company,
      userId: person(name).id,
      role:
        name === "owner" ? CompanyMemberRole.OWNER : CompanyMemberRole.VIEWER,
      invitedByUserId: person("owner").id,
      isActive: true,
    })),
  );
  await db.insert(paymentEstimates).values(
    ["1", "2"].map((number): typeof paymentEstimates.$inferInsert => ({
      companyId: company,
      estimateNumber: `SENSE-${number}`,
      status: EstimateStatus.SENT,
      currency: "EUR",
      total: 50,
    })),
  );
}, TIMEOUT);

afterAll(async () => {
  await db
    .delete(senseDashboards)
    .where(eq(senseDashboards.companyId, company));
  await db
    .delete(paymentEstimates)
    .where(eq(paymentEstimates.companyId, company));
  await db.delete(companyMembers).where(eq(companyMembers.companyId, company));
  await db.delete(companies).where(inArray(companies.id, [company]));
  for (const { id } of people.values()) {
    await deleteTestUser(id);
  }
}, TIMEOUT);

test(
  "own layout wins over the company's, and that over the shipped one",
  async () => {
    const shipped = await open("viewer");
    expect(shipped.origin).toBe("default");
    expect(shipped.actions).toEqual([]);
    expect(shipped.links).toContainEqual(
      expect.objectContaining({ tool: "contacts-partners" }),
    );
    expect((await open("owner")).actions.at(-1)).toMatchObject({
      tool: "contacts-partner-create",
      data: { companyId: company, isCustomer: true },
      created: { tool: "contacts-partner", param: "partnerId" },
    });
    expect(shipped.blocks.map(({ id }) => id)).toEqual(
      salesDashboard.blocks.map(({ id }) => id),
    );

    expect(await save("owner", [quotes, months], true)).toMatchObject({
      success: true,
      data: { origin: "company" },
    });
    expect(await save("viewer", [months])).toMatchObject({
      data: { origin: "own" },
    });
    expect((await open("viewer")).blocks.map(({ id }) => id)).toEqual([
      "months",
    ]);
    expect((await open("owner")).blocks.map(({ id }) => id)).toEqual([
      "quotes",
      "months",
    ]);

    // Reset falls back to the company's layout, not to the shipped one.
    expect(await save("viewer", null)).toMatchObject({
      data: { origin: "company" },
    });
  },
  TIMEOUT,
);

test(
  "a block carries the number of its source and warns above its limit",
  async () => {
    const [block] = (await open("viewer")).blocks;
    expect(block).toMatchObject({
      id: "quotes",
      alert: true,
      result: { kind: "scalar", current: { value: 2 } },
    });
  },
  TIMEOUT,
);

test(
  "nobody changes more than they may",
  async () => {
    // A viewer sets no layout for everyone.
    expect(await save("viewer", [months], true)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    // Somebody outside the company neither reads nor writes.
    expect((await save("stranger", [months])).success).toBe(false);
    // A block names a figure of this dashboard in a display that fits it.
    for (const wrong of [
      { ...quotes, source: { tool: "users-list", figure: "users" } },
      { ...quotes, display: "table" as const },
    ]) {
      expect(await save("viewer", [wrong])).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  },
  TIMEOUT,
);
