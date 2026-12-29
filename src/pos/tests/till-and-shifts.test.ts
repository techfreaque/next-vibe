import { eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import { posOrders, posPayments, posSessions, posTerminals } from "../db";
import { PosOrderStatus, PosPaymentMethod, PosSessionStatus } from "../enum";
import shifts from "../session/list/definition";
import openShift from "../session/open/definition";
import updateTill from "../terminal/[terminalId]/update/definition";
import tills from "../terminal/list/definition";

describe("Tills and their shifts", () => {
  const companyId = crypto.randomUUID();
  const terminalId = crypto.randomUUID();
  const closedShift = crypto.randomUUID();
  const orderId = crypto.randomUUID();
  let user: JwtPrivatePayloadType;

  const setRole = async (
    role: typeof CompanyMemberRole.OWNER | typeof CompanyMemberRole.MEMBER,
  ): Promise<void> => {
    await db
      .update(companyMembers)
      .set({ role })
      .where(eq(companyMembers.companyId, companyId));
  };

  beforeAll(async () => {
    user = await resolveTestAdminUser();
    await db.insert(companies).values({
      id: companyId,
      ownerUserId: user.id,
      name: "Till fixture",
      type: CompanyType.B2B,
      currency: "EUR",
    });
    await db
      .insert(companyMembers)
      .values({ companyId, userId: user.id, role: CompanyMemberRole.OWNER });
    await db
      .insert(posTerminals)
      .values({ id: terminalId, companyId, name: "Counter", currency: "EUR" });
    await db.insert(posSessions).values({
      id: closedShift,
      terminalId,
      cashierUserId: user.id,
      status: PosSessionStatus.CLOSED,
      openedAt: new Date("2026-12-01T08:00:00Z"),
      closedAt: new Date("2026-12-01T16:00:00Z"),
      openingFloat: 50,
      closingFloat: 58,
    });
    await db.insert(posOrders).values({
      id: orderId,
      sessionId: closedShift,
      status: PosOrderStatus.COMPLETED,
      orderNumber: `TILL-${orderId.slice(0, 8)}`,
      currency: "EUR",
      total: 10,
    });
    await db.insert(posPayments).values({
      orderId,
      method: PosPaymentMethod.CASH,
      amount: 20,
      change: 10,
    });
  }, 60_000);

  afterAll(async () => {
    await db.delete(posPayments).where(eq(posPayments.orderId, orderId));
    await db.delete(posOrders).where(eq(posOrders.id, orderId));
    await db.delete(posSessions).where(eq(posSessions.terminalId, terminalId));
    await db.delete(posTerminals).where(eq(posTerminals.id, terminalId));
    await db.delete(companies).where(eq(companies.id, companyId));
  });

  it("shows what a shift sold and what was missing in the drawer", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: shifts.GET,
      data: { companyId },
      user,
    });
    expect(result.success && result.data).toMatchObject({
      count: 1,
      shifts: [
        { terminalName: "Counter", salesTotal: 10, cashDifference: -2 },
      ],
    });
  });

  it("renames a till and leaves the rest alone", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: updateTill.PATCH,
      urlPathParams: { terminalId },
      data: { name: "Front counter", location: "Ground floor" },
      user,
    });
    expect(result.success).toBe(true);
    const list = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: tills.GET,
      data: { companyId },
      user,
    });
    expect(list.success && list.data.terminals).toMatchObject([
      {
        name: "Front counter",
        location: "Ground floor",
        isActive: true,
        canEdit: true,
      },
    ]);
  });

  it("refuses a warehouse of nobody", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: updateTill.PATCH,
      urlPathParams: { terminalId },
      data: { warehouseId: crypto.randomUUID() },
      user,
    });
    expect(!result.success && result.errorType.errorCode).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    );
  });

  it("switches a till off only without an open shift, and then nobody opens it", async () => {
    const open = (): ReturnType<typeof sendTestRequest<typeof openShift.POST>> =>
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: openShift.POST,
        data: { details: { terminalId, openingFloat: 0 } },
        user,
      });
    const switchOff = (): ReturnType<
      typeof sendTestRequest<typeof updateTill.PATCH>
    > =>
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateTill.PATCH,
        urlPathParams: { terminalId },
        data: { isActive: false },
        user,
      });
    const first = await open();
    expect(first.success).toBe(true);
    expect((await open()).success).toBe(false);
    expect((await switchOff()).success).toBe(false);
    await db
      .update(posSessions)
      .set({ status: PosSessionStatus.CLOSED, closedAt: new Date() })
      .where(eq(posSessions.terminalId, terminalId));
    expect((await switchOff()).success).toBe(true);
    expect((await open()).success).toBe(false);
  });

  it("lets cashiers see tills but not change them", async () => {
    await setRole(CompanyMemberRole.MEMBER);
    const list = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: tills.GET,
      data: { companyId },
      user,
    });
    const write = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: updateTill.PATCH,
      urlPathParams: { terminalId },
      data: { name: "Taken" },
      user,
    });
    await setRole(CompanyMemberRole.OWNER);
    expect(list.success && list.data.terminals[0]?.canEdit).toBe(false);
    expect(write.success).toBe(false);
  });
});
