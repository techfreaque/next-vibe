/**
 * Address-book guards (ERP review M22): archived partners take no new
 * invoices, hierarchies stay one level deep on update, vendors share the
 * address book's VAT ID spelling (no duplicate partner) and clearing the
 * supplier terms on the partner clears them on the vendor.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import invoiceCreate from "@/payment/invoice/create/definition";
import vendorCreate from "@/purchasing/vendor/create/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import { contactPartners } from "../db";
import { PartnerAddressType, PartnerKind } from "../enum";
import createDefinition from "./create/definition";
import updateDefinition from "./[partnerId]/update/definition";
import { loadPartnerParty } from "./shared/document-party";

const TIMEOUT = 60_000;

describe("partner guards", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Partner guards ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (created) {
      fixture = created;
    }
  }, TIMEOUT);

  afterAll(async () => {
    if (!fixture) {
      return;
    }
    await db.execute(
      sql`update contact_partners set parent_id = null where company_id = ${fixture.companyId}`,
    );
    await deleteSalesFixture(fixture.companyId);
  }, TIMEOUT);

  it(
    "refuses a new invoice for an archived customer",
    async () => {
      const [archived] = await db
        .insert(contactPartners)
        .values({
          companyId: fixture.companyId,
          name: "Closed Customer GmbH",
          isCustomer: true,
          isActive: false,
        })
        .returning({ id: contactPartners.id });
      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: archived?.id ?? "",
          lineItems: [
            { description: "Work", quantity: 1, unitPrice: 10, taxRate: 0.19 },
          ],
        },
        user: admin,
      });
      expect(invoice.success).toBe(false);
      expect(!invoice.success && invoice.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
    },
    TIMEOUT,
  );

  it(
    "refuses a parent for a company that has its own addresses",
    async () => {
      const [group, company] = await db
        .insert(contactPartners)
        .values([
          { companyId: fixture.companyId, name: "Group Holding AG" },
          { companyId: fixture.companyId, name: "Subsidiary GmbH" },
        ])
        .returning({ id: contactPartners.id });
      await db.insert(contactPartners).values({
        companyId: fixture.companyId,
        name: "Subsidiary invoices",
        kind: PartnerKind.PERSON,
        addressType: PartnerAddressType.INVOICE,
        parentId: company?.id ?? null,
      });
      const moved = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateDefinition.PATCH,
        urlPathParams: { partnerId: company?.id ?? "" },
        data: { parentId: group?.id ?? "" },
        user: admin,
      });
      expect(moved.success).toBe(false);
      expect(!moved.success && moved.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    },
    TIMEOUT,
  );

  it(
    "gives a private person an invoice address, but no contact people",
    async () => {
      const [person] = await db
        .insert(contactPartners)
        .values({
          companyId: fixture.companyId,
          name: "Erika Beispiel",
          kind: PartnerKind.PERSON,
          isCustomer: true,
          city: "Berlin",
        })
        .returning({ id: contactPartners.id });
      const parentId = person?.id ?? "";
      const add = (addressType: typeof PartnerAddressType.INVOICE | typeof PartnerAddressType.CONTACT) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: createDefinition.POST,
          data: {
            companyId: fixture.companyId,
            parentId,
            addressType,
            name: "Erika Beispiel",
            addressLine1: "Rechnungsweg 1",
            postalCode: "20095",
            city: "Hamburg",
          },
          user: admin,
        });
      const contact = await add(PartnerAddressType.CONTACT);
      expect(!contact.success && contact.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
      const invoice = await add(PartnerAddressType.INVOICE);
      expect(invoice.success ? true : invoice.message).toBe(true);
      const party = await loadPartnerParty(db, parentId, fixture.companyId);
      expect(party).toMatchObject({
        name: "Erika Beispiel",
        addressLine1: "Rechnungsweg 1",
        city: "Hamburg",
      });
    },
    TIMEOUT,
  );

  it(
    "matches a vendor to the partner with the same VAT ID however it is typed",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vendorCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Acme Buyer GmbH (supplier)",
          vatNumber: "de 987 654 321",
          defaultPaymentTermsDays: 14,
          defaultCurrency: "EUR",
        },
        user: admin,
      });
      expect(created.success ? true : created.message).toBe(true);
      const [vendor] = await db
        .select({
          id: contactPartners.id,
          vatNumber: contactPartners.vatNumber,
        })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, fixture.companyId),
            eq(contactPartners.isVendor, true),
          ),
        );
      expect(vendor?.vatNumber).toBe("DE987654321");
      // The supplier is the existing customer contact with the same VAT ID.
      expect(vendor?.id).toBe(fixture.partnerId);

      const invalid = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vendorCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Broken VAT supplier",
          vatNumber: "SK1234567890",
          defaultPaymentTermsDays: 14,
          defaultCurrency: "EUR",
        },
        user: admin,
      });
      expect(!invalid.success && invalid.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      // Clearing the supplier terms on the partner clears the vendor's.
      const cleared = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateDefinition.PATCH,
        urlPathParams: { partnerId: fixture.partnerId },
        data: { vendorPaymentTermsDays: null },
        user: admin,
      });
      expect(cleared.success ? true : cleared.message).toBe(true);
      const [after] = await db
        .select({ days: contactPartners.vendorPaymentTermsDays })
        .from(contactPartners)
        .where(eq(contactPartners.id, vendor?.id ?? ""));
      expect(after?.days).toBeNull();
    },
    TIMEOUT,
  );
});
