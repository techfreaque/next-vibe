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
import { warehouses } from "@/inventory/db";
import { paymentEstimates } from "@/payment/db";
import billsDefinition from "@/payment/bill/list/definition";
import instalmentsDefinition from "@/payment/credit-control/instalments/definition";
import creditLimitsDefinition from "@/payment/credit-control/limits/definition";
import { EstimateStatus } from "@/payment/enum";
import invoicesDefinition from "@/payment/invoice/list/definition";
import vendorCreditsDefinition from "@/payment/vendor-credit/list/definition";
import tillOrdersDefinition from "@/pos/order/list/definition";

import ordersDefinition from "../order/list/definition";
import dashboardDefinition from "./definition";
import { salesDashboard } from "./layout";

const TIMEOUT = 60_000;
const people = new Map<string, JwtPrivatePayloadType>();
let company = "";
/** Owned by the stranger. */
let otherCompany = "";

function person(name: string): JwtPrivatePayloadType {
  const user = people.get(name);
  expect(user).toBeDefined();
  return user!;
}

async function open(
  name: string,
  { companyId = company, editing }: { companyId?: string; editing?: true } = {},
): Promise<DashboardView> {
  const result = await sendTestRequest({
    endpoint: dashboardDefinition.GET,
    data: { companyId, editing },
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
  companyId = company,
): ReturnType<typeof sendTestRequest<typeof saveDefinition.PUT>> {
  return sendTestRequest({
    endpoint: saveDefinition.PUT,
    data: {
      dashboard: salesDashboard.dashboard,
      companyId,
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

/** From another app than sales. */
const warehouseCount: SenseBlock = {
  id: "warehouses",
  source: { tool: "inventory-figures", figure: "warehouses" },
  display: "tile",
  width: 3,
};
/** Its source is for administrators of the installation only. */
const adminOnly: SenseBlock = {
  id: "monthly-profit",
  source: { tool: "finance-monthly-profit", figure: "resultByCurrency" },
  display: "table",
  width: 6,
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
  const [other] = await db
    .insert(companies)
    .values({
      name: "Sense other company",
      type: CompanyType.B2B,
      ownerUserId: person("stranger").id,
      currency: "EUR",
    })
    .returning({ id: companies.id });
  otherCompany = other.id;
  await db.insert(companyMembers).values({
    companyId: otherCompany,
    userId: person("stranger").id,
    role: CompanyMemberRole.OWNER,
    invitedByUserId: person("stranger").id,
    isActive: true,
  });
  await db.insert(warehouses).values(
    [company, otherCompany, otherCompany].map((companyId, index) => ({
      companyId,
      name: `Sense warehouse ${index}`,
      code: `SENSE-${index}`,
    })),
  );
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
  const both = [company, otherCompany];
  await db
    .delete(senseDashboards)
    .where(inArray(senseDashboards.companyId, both));
  await db
    .delete(warehouses)
    .where(inArray(warehouses.companyId, both));
  await db
    .delete(paymentEstimates)
    .where(eq(paymentEstimates.companyId, company));
  await db
    .delete(companyMembers)
    .where(inArray(companyMembers.companyId, both));
  await db.delete(companies).where(inArray(companies.id, both));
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

test(
  "the owner sets the layout of a list for everyone, a viewer does not",
  async () => {
    for (const [name, canShare] of [
      ["owner", true],
      ["viewer", false],
    ] as const) {
      const request = {
        data: { companyId: company },
        user: person(name),
        toolExecutionContext: undefined,
      };
      const orders = await sendTestRequest({
        endpoint: ordersDefinition.GET,
        ...request,
      });
      const lists = await Promise.all([
        sendTestRequest({ endpoint: billsDefinition.GET, ...request }),
        sendTestRequest({ endpoint: invoicesDefinition.GET, ...request }),
        sendTestRequest({ endpoint: vendorCreditsDefinition.GET, ...request }),
        sendTestRequest({ endpoint: creditLimitsDefinition.GET, ...request }),
        sendTestRequest({ endpoint: instalmentsDefinition.GET, ...request }),
        sendTestRequest({ endpoint: tillOrdersDefinition.GET, ...request }),
      ]);
      expect([
        orders.success && orders.data.view?.canShare,
        ...lists.map(
          (list) => list.success && list.data.dashboardView?.canShare,
        ),
      ]).toEqual([canShare, ...lists.map(() => canShare)]);
    }
  },
  TIMEOUT,
);

test(
  "a figure of another app stays on the page and counts only its own company",
  async () => {
    expect((await save("viewer", [quotes, warehouseCount])).success).toBe(true);
    expect((await save("stranger", [warehouseCount], false, otherCompany)).success).toBe(
      true,
    );
    const mine = await open("viewer");
    expect(mine.blocks.map(({ id }) => id)).toEqual(["quotes", "warehouses"]);
    expect(mine.blocks[1]).toMatchObject({
      heading: "Warehouses · Inventory",
      result: { kind: "scalar", current: { value: 1 } },
    });
    expect(
      (await open("stranger", { companyId: otherCompany })).blocks,
    ).toMatchObject([{ result: { current: { value: 2 } } }]);
    // The other company does not open for a viewer of this one.
    expect(
      (await save("viewer", [warehouseCount], false, otherCompany)).success,
    ).toBe(false);
    expect(await save("viewer", null)).toMatchObject({ success: true });
  },
  TIMEOUT,
);

test(
  "the picker offers what the viewer may read and what fits here",
  async () => {
    const { figures = [] } = await open("viewer", { editing: true });
    const names = figures.map(({ tool, figure }) => `${tool}:${figure}`);
    expect(new Set(names).size).toBe(names.length);
    // Its own sources lead, the other apps follow.
    expect(figures[0]).toMatchObject({ tool: "sales-figures" });
    const firstForeign = figures.findIndex(({ foreign }) => foreign);
    expect(figures.slice(firstForeign).every(({ foreign }) => foreign)).toBe(
      true,
    );
    for (const offered of [
      "inventory-figures:warehouses",
      "accounting-figures:cashBalance",
      "tax-figures:vatDue",
      "sales-orders:matchingOrders",
    ]) {
      expect(names).toContain(offered);
    }
    for (const kept of [
      // Only for administrators.
      "finance-monthly-profit:resultByCurrency",
      // The total of one page of the list.
      "sales-orders:visibleOrderValue",
      "payment-invoice-list:collectionSummary",
      // Figures of the whole installation.
      "credit-figures:creditsSpent",
      "campaign-figures:sent",
    ]) {
      expect(names).not.toContain(kept);
    }
  },
  TIMEOUT,
);

test(
  "a figure without the right to read it is neither stored nor shown",
  async () => {
    expect(await save("viewer", [adminOnly])).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    // An administrator may have shared it with the company.
    await db.insert(senseDashboards).values({
      dashboard: salesDashboard.dashboard,
      companyId: otherCompany,
      userId: null,
      blocks: [adminOnly, warehouseCount],
    });
    expect((await save("stranger", null, false, otherCompany)).success).toBe(
      true,
    );
    const view = await open("stranger", { companyId: otherCompany });
    expect(view.origin).toBe("company");
    expect(view.blocks.map(({ id }) => id)).toEqual(["warehouses"]);
  },
  TIMEOUT,
);
