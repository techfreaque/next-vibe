/**
 * Unit, position number, section and the project link survive the whole way:
 * quote, accepted order, invoice from the order and its e-invoice XML.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import invoiceXmlDefinition from "@/payment/invoice/[invoiceId]/e-invoice/definition";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { projects } from "@/projects/db";
import { SalesInvoiceMode } from "@/sales/enum";
import sendDefinition from "@/payment/invoice/[invoiceId]/send/definition";
import orderGetDefinition from "@/sales/order/[orderId]/get/definition";
import orderInvoiceDefinition from "@/sales/order/[orderId]/invoice/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { paymentEstimates, paymentInvoiceLines } from "../../db";
import acceptDefinition from "../[estimateId]/accept/definition";
import duplicateDefinition from "../[estimateId]/duplicate/definition";
import getDefinition from "../[estimateId]/get/definition";
import createDefinition from "../create/definition";
import { estimateDraftLineSchema } from "../shared/draft-fields";

const TIMEOUT = 90_000;
const SHAPE = { unit: "HUR", positionNumber: "01.001", section: "Bathroom" };

describe("line shape and project from quote to e-invoice", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let other: SalesFixture;
  let projectId = "";
  let foreignProjectId = "";

  const quote = (project: string) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: createDefinition.POST,
      user: admin,
      data: {
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        projectId: project,
        lines: [
          estimateDraftLineSchema.parse({
            description: "Install fittings",
            quantity: 3,
            unitPrice: 60,
            taxRate: 0.19,
            ...SHAPE,
          }),
        ],
      },
    });

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const [own, foreign] = await Promise.all(
      ["own", "other"].map((label) =>
        createSalesFixture({
          ownerUserId: admin.id,
          name: `Line shape ${label} ${crypto.randomUUID().slice(0, 8)}`,
        }),
      ),
    );
    expect(own && foreign).toBeTruthy();
    if (!own || !foreign) {
      return;
    }
    fixture = own;
    other = foreign;
    // What a German e-invoice asks for beyond the sales fixture.
    await db
      .update(companies)
      .set({ phone: "+49 30 000000" })
      .where(eq(companies.id, own.companyId));
    await db
      .update(contactPartners)
      .set({ customerPaymentTermsDays: 14 })
      .where(eq(contactPartners.id, own.partnerId));
    const jobs = await db
      .insert(projects)
      .values([
        { companyId: own.companyId, name: "Bathroom Miller" },
        { companyId: foreign.companyId, name: "Somebody else's job" },
      ])
      .returning({ id: projects.id });
    projectId = jobs[0]?.id ?? "";
    foreignProjectId = jobs[1]?.id ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const company of [fixture, other]) {
      if (!company) {
        continue;
      }
      await db.execute(
        sql`delete from projects where company_id = ${company.companyId}`,
      );
      await deleteSalesFixture(company.companyId);
    }
  }, TIMEOUT);

  it(
    "refuses a project of another company",
    async () => {
      const refused = await quote(foreignProjectId);
      expect(refused.success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "keeps shape and project on every copy",
    async () => {
      const created = await quote(projectId);
      expect(created.success ? true : created.message).toBe(true);
      if (!created.success) {
        return;
      }
      const estimateId = created.data.estimate.id;

      const copy = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: duplicateDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(copy.success ? true : copy.message).toBe(true);
      const copies = await db
        .select({ projectId: paymentEstimates.projectId })
        .from(paymentEstimates)
        .where(eq(paymentEstimates.companyId, fixture.companyId));
      expect(copies.map((row) => row.projectId)).toEqual([
        projectId,
        projectId,
      ]);

      const accepted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: acceptDefinition.POST,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(accepted.success ? true : accepted.message).toBe(true);
      const shown = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: getDefinition.GET,
        urlPathParams: { estimateId },
        user: admin,
      });
      expect(shown.success).toBe(true);
      if (!shown.success) {
        return;
      }
      expect(shown.data.projectName).toBe("Bathroom Miller");
      expect(shown.data.lines[0]).toMatchObject(SHAPE);

      const order = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderGetDefinition.GET,
        urlPathParams: { orderId: shown.data.orderId ?? "" },
        user: admin,
      });
      expect(order.success).toBe(true);
      if (!order.success) {
        return;
      }
      expect(order.data.projectName).toBe("Bathroom Miller");
      expect(order.data.lines[0]).toMatchObject(SHAPE);

      const invoiced = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderInvoiceDefinition.POST,
        urlPathParams: { orderId: order.data.id },
        data: { mode: SalesInvoiceMode.DELIVERED },
        user: admin,
      });
      expect(invoiced.success ? true : invoiced.message).toBe(true);
      if (!invoiced.success) {
        return;
      }
      const { invoiceId } = invoiced.data.invoice;
      const [line] = await db
        .select()
        .from(paymentInvoiceLines)
        .where(eq(paymentInvoiceLines.invoiceId, invoiceId));
      expect(line).toMatchObject(SHAPE);

      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: sendDefinition.POST,
        urlPathParams: { invoiceId },
        user: admin,
        data: {},
      });
      expect(sent.success ? true : sent.message).toBe(true);
      const xml = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceXmlDefinition.GET,
        urlPathParams: { invoiceId },
        user: admin,
        data: {},
      });
      expect(xml.success ? true : xml.message).toBe(true);
      if (!xml.success) {
        return;
      }
      expect(xml.data.missingFields).toEqual([]);
      expect(xml.data.xml).toContain('unitCode="HUR"');
    },
    TIMEOUT,
  );
});
