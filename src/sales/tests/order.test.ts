/**
 * Sales order rules on a real database:
 * totals with discount and mixed tax, per-company numbering, DRAFT-only edits,
 * cancel rules, cross-company access and read-only viewers.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { CompanyMemberRole } from "@/companies/enum";

import { SalesOrderStatus } from "../enum";
import cancelDefinition from "../order/[orderId]/cancel/definition";
import confirmDefinition from "../order/[orderId]/confirm/definition";
import deliverDefinition from "../order/[orderId]/deliver/definition";
import getDefinition from "../order/[orderId]/get/definition";
import lineAddDefinition from "../order/[orderId]/lines/add/definition";
import lineRemoveDefinition from "../order/[orderId]/lines/remove/definition";
import updateDefinition from "../order/[orderId]/update/definition";
import createDefinition from "../order/create/definition";
import listDefinition from "../order/list/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "./fixture";

const TIMEOUT = 60_000;
const year = new Date().getUTCFullYear();

describe("sales orders", () => {
  let admin: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let foreign: SalesFixture;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const viewerUser = await createTestUser(
      `sales-viewer-${tag}@example.com`,
      "Sales Viewer",
    );
    const outsiderUser = await createTestUser(
      `sales-outsider-${tag}@example.com`,
      "Sales Outsider",
    );
    expect(viewerUser.success && outsiderUser.success).toBe(true);
    if (!viewerUser.success || !outsiderUser.success) {
      return;
    }
    viewer = viewerUser.data.user;
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(viewerUser.data.user.id));
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));

    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Sales test ${tag}`,
      members: [{ userId: viewer.id, role: CompanyMemberRole.VIEWER }],
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    cleanups.unshift(() => deleteSalesFixture(created.companyId));

    const other = await createSalesFixture({
      ownerUserId: outsider.id,
      name: `Sales foreign ${tag}`,
      withChart: false,
    });
    expect(other).not.toBeNull();
    if (!other) {
      return;
    }
    foreign = other;
    cleanups.unshift(() => deleteSalesFixture(other.companyId));
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const createOrder = (
    user: JwtPrivatePayloadType,
    companyId: string,
    partnerId: string,
    lines: {
      productId?: string;
      description: string;
      quantity: number;
      unitPrice: number;
      discountPercent: number;
      taxRate: number;
    }[],
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: createDefinition.POST,
      data: { companyId, partnerId, lines },
      user,
    });

  it(
    "computes totals per line with the discount before tax and numbers orders per company",
    async () => {
      const first = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [
          {
            productId: fixture.goodsProductId,
            description: "Steel bracket",
            quantity: 3,
            unitPrice: 9.99,
            discountPercent: 15,
            taxRate: 0.19,
          },
          {
            productId: fixture.serviceProductId,
            description: "Installation",
            quantity: 1,
            unitPrice: 50,
            discountPercent: 0,
            taxRate: 0.07,
          },
        ],
      );
      expect(first.success).toBe(true);
      if (!first.success) {
        return;
      }
      // 9.99 less 15% = 8.4915 per unit; 3 units = 25.47 net, 4.84 VAT.
      // 50.00 net at 7% = 3.50 VAT.
      expect(first.data.order).toMatchObject({
        orderNumber: `SO-${year}-0001`,
        status: SalesOrderStatus.DRAFT,
        currency: "EUR",
        subtotal: 75.47,
        taxAmount: 8.34,
        total: 83.81,
      });

      const second = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [],
      );
      const foreignFirst = await createOrder(
        outsider,
        foreign.companyId,
        foreign.partnerId,
        [],
      );
      expect(second.success && second.data.order.orderNumber).toBe(
        `SO-${year}-0002`,
      );
      expect(foreignFirst.success && foreignFirst.data.order.orderNumber).toBe(
        `SO-${year}-0001`,
      );
    },
    TIMEOUT,
  );

  it(
    "prices a catalog line during order creation when the unit price is blank",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: createDefinition.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          lines: [
            {
              productId: fixture.goodsProductId,
              description: "Steel bracket",
              quantity: 2,
              discountPercent: 0,
              taxRate: 0,
            },
          ],
        },
        user: admin,
      });
      expect(result.success && result.data.order.total).toBe(20);
    },
    TIMEOUT,
  );

  it(
    "allows header and line edits only while the order is a draft",
    async () => {
      const created = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [
          {
            description: "Consulting",
            quantity: 2,
            unitPrice: 100,
            discountPercent: 0,
            taxRate: 0.19,
          },
        ],
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const orderId = created.data.order.id;

      const updated = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateDefinition.PATCH,
        urlPathParams: { orderId },
        data: { customerReference: "PO-4711", paymentTermsDays: 30 },
        user: admin,
      });
      expect(updated.success).toBe(true);

      const added = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAddDefinition.POST,
        urlPathParams: { orderId },
        data: {
          description: "Travel",
          quantity: 1,
          unitPrice: 40,
          discountPercent: 10,
          taxRate: 0.19,
        },
        user: admin,
      });
      expect(added.success).toBe(true);
      if (!added.success) {
        return;
      }
      // 200.00 + 36.00 net, 19% on both.
      expect(added.data.order).toMatchObject({
        subtotal: 236,
        taxAmount: 44.84,
        total: 280.84,
      });

      const removed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineRemoveDefinition.POST,
        urlPathParams: { orderId },
        data: { lineId: added.data.order.lineId },
        user: admin,
      });
      expect(removed.success && removed.data.order.total).toBe(238);

      const confirmed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: confirmDefinition.POST,
        urlPathParams: { orderId },
        user: admin,
      });
      expect(confirmed.success && confirmed.data.order.status).toBe(
        SalesOrderStatus.CONFIRMED,
      );

      const lateUpdate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateDefinition.PATCH,
        urlPathParams: { orderId },
        data: { customerReference: "PO-9999" },
        user: admin,
      });
      const lateAdd = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAddDefinition.POST,
        urlPathParams: { orderId },
        data: {
          description: "Late",
          quantity: 1,
          unitPrice: 1,
          discountPercent: 0,
          taxRate: 0,
        },
        user: admin,
      });
      const lateConfirm = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: confirmDefinition.POST,
        urlPathParams: { orderId },
        user: admin,
      });
      expect(!lateUpdate.success && lateUpdate.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect(!lateAdd.success && lateAdd.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
      expect(!lateConfirm.success && lateConfirm.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "edits all lines at once, empties optional fields and keeps the old lines on a refusal",
    async () => {
      const line = { discountPercent: 0, taxRate: 0.19 };
      const created = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [
          { ...line, description: "Consulting", quantity: 2, unitPrice: 100 },
          { ...line, description: "Travel", quantity: 1, unitPrice: 40 },
        ],
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const orderId = created.data.order.id;
      const update = async (
        data: typeof updateDefinition.PATCH.types.RequestOutput,
      ): Promise<boolean> =>
        (
          await sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: updateDefinition.PATCH,
            urlPathParams: { orderId },
            data,
            user: admin,
          })
        ).success;
      const read = async (): Promise<
        typeof getDefinition.GET.types.ResponseOutput | undefined
      > => {
        const order = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: getDefinition.GET,
          urlPathParams: { orderId },
          user: admin,
        });
        return order.success ? order.data : undefined;
      };

      expect(
        await update({
          commitmentDate: new Date("2026-12-30T00:00:00.000Z"),
          paymentTermsDays: 21,
          lines: [
            { ...line, description: "Consulting", quantity: 3, unitPrice: 100 },
          ],
        }),
      ).toBe(true);
      expect(await read()).toMatchObject({
        subtotal: 300,
        total: 357,
        paymentTermsDays: 21,
        lines: [{ description: "Consulting", quantity: 3 }],
      });

      // A free line without a price is refused, and nothing is lost.
      expect(
        await update({
          lines: [{ ...line, description: "No price", quantity: 1 }],
        }),
      ).toBe(false);
      expect(await update({ commitmentDate: null, paymentTermsDays: null })).toBe(
        true,
      );
      expect(await read()).toMatchObject({
        total: 357,
        commitmentDate: null,
        paymentTermsDays: null,
        lines: [{ description: "Consulting", quantity: 3 }],
      });
    },
    TIMEOUT,
  );

  it(
    "cancels open orders until goods have left, then refuses",
    async () => {
      const draft = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [],
      );
      expect(draft.success).toBe(true);
      if (!draft.success) {
        return;
      }
      const cancelledDraft = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: cancelDefinition.POST,
        urlPathParams: { orderId: draft.data.order.id },
        user: admin,
      });
      expect(cancelledDraft.success && cancelledDraft.data.order.status).toBe(
        SalesOrderStatus.CANCELLED,
      );

      const shipped = await createOrder(
        admin,
        fixture.companyId,
        fixture.partnerId,
        [
          {
            productId: fixture.goodsProductId,
            description: "Steel bracket",
            quantity: 2,
            unitPrice: 10,
            discountPercent: 0,
            taxRate: 0.19,
          },
        ],
      );
      expect(shipped.success).toBe(true);
      if (!shipped.success) {
        return;
      }
      const orderId = shipped.data.order.id;
      await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: confirmDefinition.POST,
        urlPathParams: { orderId },
        user: admin,
      });
      const order = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { orderId },
        user: admin,
      });
      const lineId = order.success ? order.data.lines[0]?.id : undefined;
      expect(lineId).toBeTruthy();
      if (!lineId) {
        return;
      }
      const delivered = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: deliverDefinition.POST,
        urlPathParams: { orderId },
        data: {
          deliveryId: crypto.randomUUID(),
          lines: [{ orderLineId: lineId, quantity: 1 }],
        },
        user: admin,
      });
      expect(delivered.success).toBe(true);

      const blocked = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: cancelDefinition.POST,
        urlPathParams: { orderId },
        user: admin,
      });
      expect(!blocked.success && blocked.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "keeps other companies' orders out of reach",
    async () => {
      const foreignOrder = await createOrder(
        outsider,
        foreign.companyId,
        foreign.partnerId,
        [],
      );
      expect(foreignOrder.success).toBe(true);
      if (!foreignOrder.success) {
        return;
      }
      const peek = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { orderId: foreignOrder.data.order.id },
        user: viewer,
      });
      expect(!peek.success && peek.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const intrude = await createOrder(
        outsider,
        fixture.companyId,
        fixture.partnerId,
        [],
      );
      expect(!intrude.success && intrude.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      // A partner of another company cannot be used on our order.
      const borrowed = await createOrder(
        admin,
        fixture.companyId,
        foreign.partnerId,
        [],
      );
      expect(borrowed.success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "lets viewers read orders but not change them",
    async () => {
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: { companyId: fixture.companyId, page: 1, pageSize: 50 },
        user: viewer,
      });
      expect(list.success).toBe(true);
      if (!list.success) {
        return;
      }
      expect(list.data.canWrite).toBe(false);
      expect(list.data.total).toBeGreaterThan(0);
      const orderId = list.data.orders[0]?.id ?? "";

      const read = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { orderId },
        user: viewer,
      });
      expect(read.success && read.data.canWrite).toBe(false);

      const create = await createOrder(
        viewer,
        fixture.companyId,
        fixture.partnerId,
        [],
      );
      const cancel = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: cancelDefinition.POST,
        urlPathParams: { orderId },
        user: viewer,
      });
      expect(!create.success && create.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      expect(!cancel.success && cancel.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );
});
