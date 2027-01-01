/**
 * Contacts partner master: CRUD, child addresses, search, validation,
 * company isolation, VIEWER read-only, archive, the legal party snapshot
 * and the vendor link.
 *
 * Real Atlas DB. Disposable companies; cleanup registered before writes.
 */

import { and, eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { VendorCreateRepository } from "@/purchasing/vendor/create/repository";

import { contactPartners } from "../db";
import {
  PartnerAddressType,
  PartnerKind,
  PartnerRoleFilter,
  PartnerStatusFilter,
  type PartnerStatusFilterValue,
} from "../enum";
import { loadPartnerParty } from "./shared/document-party";
import archiveDefinition from "./[partnerId]/archive/definition";
import { PartnerArchiveRepository } from "./[partnerId]/archive/repository";
import getDefinition from "./[partnerId]/get/definition";
import { PartnerGetRepository } from "./[partnerId]/get/repository";
import updateDefinition from "./[partnerId]/update/definition";
import { PartnerUpdateRepository } from "./[partnerId]/update/repository";
import createDefinition from "./create/definition";
import { PartnerCreateRepository } from "./create/repository";
import listDefinition from "./list/definition";

const TIMEOUT = 60_000;
const logger = createEndpointLogger(false, defaultLocale);
const run = crypto.randomUUID().slice(0, 8);

describe("Contacts partner master", () => {
  let admin: JwtPrivatePayloadType;
  let viewerId: string | undefined;
  let viewerUser: JwtPrivatePayloadType | undefined;
  const companyId = crypto.randomUUID();
  const foreignCompanyId = crypto.randomUUID();
  let customerId = "";

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await db.insert(companies).values([
      {
        id: companyId,
        name: `Contacts Test ${run}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
        country: "DE",
      },
      {
        id: foreignCompanyId,
        name: `Contacts Foreign ${run}`,
        type: CompanyType.B2B,
        ownerUserId: admin.id,
        currency: "EUR",
      },
    ]);
    await db.insert(companyMembers).values({
      companyId,
      userId: admin.id,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: admin.id,
      isActive: true,
    });
    const viewer = await createTestUser(`contacts-viewer-${run}@example.com`);
    expect(viewer.success).toBe(true);
    if (viewer.success) {
      viewerUser = viewer.data.user;
      viewerId = viewerUser.id;
      await db.insert(companyMembers).values({
        companyId,
        userId: viewerId,
        role: CompanyMemberRole.VIEWER,
        invitedByUserId: admin.id,
        isActive: true,
      });
    }
  }, TIMEOUT);

  afterAll(async () => {
    await db
      .delete(contactPartners)
      .where(inArray(contactPartners.companyId, [companyId, foreignCompanyId]));
    await db
      .delete(companies)
      .where(inArray(companies.id, [companyId, foreignCompanyId]));
    if (viewerId) {
      await deleteTestUser(viewerId);
    }
  }, TIMEOUT);

  it(
    "creates a customer with an invoice address and finds it by name, code, email and VAT ID",
    async () => {
      const created = await sendTestRequest({
        endpoint: createDefinition.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          name: `Northwind Trading ${run}`,
          code: `C-${run}`,
          email: "billing@example.com",
          vatNumber: "de 123 456 789",
          addressLine1: "Hauptstraße 12",
          postalCode: "10115",
          city: "Berlin",
          country: "de",
          customerPaymentTermsDays: 14,
          iban: "DE89 3704 0044 0532 0130 00",
          tags: ["wholesale", " wholesale "],
        },
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      customerId = created.data.partner.id;
      expect(created.data.partner).toMatchObject({
        kind: PartnerKind.COMPANY,
        isCustomer: true,
        isVendor: false,
        isActive: true,
      });
      const [row] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.id, customerId));
      // Stored normalised: VAT and IBAN without spaces, country upper case.
      expect(row?.vatNumber).toBe("DE123456789");
      expect(row?.iban).toBe("DE89370400440532013000");
      expect(row?.country).toBe("DE");
      expect(row?.tags).toEqual(["wholesale"]);

      const child = await sendTestRequest({
        endpoint: createDefinition.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          name: "Northwind Accounts Payable",
          parentId: customerId,
          addressType: PartnerAddressType.INVOICE,
          email: "ap@example.com",
          addressLine1: "Postfach 4410",
          postalCode: "10117",
          city: "Berlin",
          country: "DE",
        },
      });
      expect(child.success).toBe(true);
      if (!child.success) {
        return;
      }
      // People and addresses are neither customers nor vendors themselves.
      expect(child.data.partner.isCustomer).toBe(false);

      const record = await sendTestRequest({
        endpoint: getDefinition.GET,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { partnerId: customerId },
      });
      expect(record.success).toBe(true);
      if (!record.success) {
        return;
      }
      expect(record.data.children).toHaveLength(1);
      expect(record.data.children[0]).toMatchObject({
        name: "Northwind Accounts Payable",
        addressType: PartnerAddressType.INVOICE,
      });
      expect(record.data.canEdit).toBe(true);
      expect(record.data.invoiceCount).toBe(0);

      for (const search of [
        `northwind trading ${run}`,
        `C-${run}`,
        "billing@example",
        "DE123456789",
      ]) {
        const list = await sendTestRequest({
          endpoint: listDefinition.GET,
          user: admin,
          toolExecutionContext: undefined,
          data: {
            companyId,
            search,
            role: PartnerRoleFilter.CUSTOMER,
            status: PartnerStatusFilter.ACTIVE,
            page: 1,
            pageSize: 50,
          },
        });
        expect(list.success).toBe(true);
        if (list.success) {
          expect(list.data.partners.map((p) => p.id)).toEqual([customerId]);
        }
      }
      const vendorsOnly = await sendTestRequest({
        endpoint: listDefinition.GET,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          role: PartnerRoleFilter.VENDOR,
          status: PartnerStatusFilter.ACTIVE,
          page: 1,
          pageSize: 50,
        },
      });
      expect(vendorsOnly.success && vendorsOnly.data.total).toBe(0);
    },
    TIMEOUT,
  );

  it(
    "keeps a separate invoice address with its contact, not as a second one",
    async () => {
      const name = `Erika Beispiel ${run}`;
      const created = await sendTestRequest({
        endpoint: createDefinition.POST,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId,
          name,
          kind: PartnerKind.PERSON,
          isCustomer: true,
          addressLine1: "Gartenweg 3",
          postalCode: "10115",
          city: "Berlin",
          country: "DE",
          invoiceEmail: `rechnung-${run}@example.com`,
          invoiceAddressLine1: "Postfach 88",
          invoicePostalCode: "20095",
          invoiceCity: "Hamburg",
        },
      });
      if (!created.success) {
        throw new Error(created.message);
      }
      const partnerId = created.data.partner.id;
      const billedTo = async (): ReturnType<typeof loadPartnerParty> =>
        loadPartnerParty(db, partnerId, companyId);
      expect(await billedTo()).toMatchObject({
        name,
        addressLine1: "Postfach 88",
        city: "Hamburg",
        country: "DE",
        email: `rechnung-${run}@example.com`,
      });

      const find = async (
        search: string,
        recordsOnly?: boolean,
      ): Promise<string[]> => {
        const list = await sendTestRequest({
          endpoint: listDefinition.GET,
          user: admin,
          toolExecutionContext: undefined,
          data: {
            companyId,
            search,
            recordsOnly,
            role: PartnerRoleFilter.ALL,
            status: PartnerStatusFilter.ACTIVE,
            page: 1,
            pageSize: 50,
          },
        });
        return list.success ? list.data.partners.map(({ id }) => id) : [];
      };
      // The contact is found by its invoice address too; a picker sees both.
      expect(await find(name)).toEqual([partnerId]);
      expect(await find(`rechnung-${run}`)).toEqual([partnerId]);
      expect(await find(name, true)).toHaveLength(2);

      const update = (
        data: typeof updateDefinition.PATCH.types.RequestOutput,
      ): ReturnType<
        typeof sendTestRequest<typeof updateDefinition.PATCH>
      > =>
        sendTestRequest({
          endpoint: updateDefinition.PATCH,
          user: admin,
          toolExecutionContext: undefined,
          urlPathParams: { partnerId },
          data,
        });
      expect(await update({ invoiceAddressLine1: "Postfach 90" })).toMatchObject(
        {
          data: {
            savedAddress: "Gartenweg 3, 10115 Berlin",
            savedInvoiceAddress: `Postfach 90, 20095 Hamburg · rechnung-${run}@example.com`,
          },
        },
      );
      expect((await billedTo())?.addressLine1).toBe("Postfach 90");

      // An edit that does not mention the address leaves it alone.
      await update({ phone: "+49 30 555 0199" });
      expect((await billedTo())?.addressLine1).toBe("Postfach 90");

      await update({
        invoiceEmail: "",
        invoiceAddressLine1: "",
        invoicePostalCode: "",
        invoiceCity: "",
      });
      expect((await billedTo())?.addressLine1).toBe("Gartenweg 3");
    },
    TIMEOUT,
  );

  it(
    "builds the legal customer party from the INVOICE address and the company's VAT ID",
    async () => {
      const party = await loadPartnerParty(db, customerId, companyId);
      expect(party).toEqual({
        name: `Northwind Trading ${run}`,
        recipient: "Northwind Accounts Payable",
        addressLine1: "Postfach 4410",
        addressLine2: null,
        city: "Berlin",
        postalCode: "10117",
        country: "DE",
        registrationNumber: null,
        taxId: null,
        vatNumber: "DE123456789",
        email: "ap@example.com",
        phone: null,
      });
      expect(await loadPartnerParty(db, customerId, foreignCompanyId)).toBe(
        null,
      );
    },
    TIMEOUT,
  );

  it(
    "rejects an EU VAT ID failing its country rule, a bad IBAN checksum and a reused reference",
    async () => {
      const badVat = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId, name: "Bad VAT", vatNumber: "SK2020123456" },
        logger,
        defaultLocale,
      );
      expect(!badVat.success && badVat.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
      // Swiss UID is outside the EU format rule and is kept as entered.
      const swiss = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId, name: "Swiss Supplier", vatNumber: "CHE-123.456.788" },
        logger,
        defaultLocale,
      );
      expect(swiss.success).toBe(true);
      const badIban = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId, name: "Bad IBAN", iban: "DE89370400440532013001" },
        logger,
        defaultLocale,
      );
      expect(!badIban.success && badIban.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
      const duplicate = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId, name: "Same code", code: `C-${run}` },
        logger,
        defaultLocale,
      );
      expect(!duplicate.success && duplicate.errorType).toBe(
        ErrorResponseTypes.CONFLICT,
      );
    },
    TIMEOUT,
  );

  it(
    "updates details and clears a field with an empty string",
    async () => {
      const updated = await sendTestRequest({
        endpoint: updateDefinition.PATCH,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { partnerId: customerId },
        data: { phone: "+49 30 555", website: "", customerPaymentTermsDays: 30 },
      });
      expect(updated.success).toBe(true);
      const [row] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.id, customerId));
      expect(row?.phone).toBe("+49 30 555");
      expect(row?.website).toBe(null);
      expect(row?.customerPaymentTermsDays).toBe(30);
      expect(row?.name).toBe(`Northwind Trading ${run}`);
    },
    TIMEOUT,
  );

  it(
    "keeps other companies' contacts invisible and their address books closed",
    async () => {
      const [foreign] = await db
        .insert(contactPartners)
        .values({ companyId: foreignCompanyId, name: `Foreign ${run}` })
        .returning({ id: contactPartners.id });
      expect(foreign).toBeDefined();
      if (!foreign) {
        return;
      }
      const read = await PartnerGetRepository.getPartner(
        admin,
        foreign.id,
        logger,
        defaultLocale,
      );
      expect(!read.success && read.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
      const update = await PartnerUpdateRepository.updatePartner(
        admin.id,
        foreign.id,
        { name: "Hijacked" },
        logger,
        defaultLocale,
      );
      expect(!update.success && update.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
      const create = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId: foreignCompanyId, name: "Planted" },
        logger,
        defaultLocale,
      );
      expect(!create.success && create.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const list = await sendTestRequest({
        endpoint: listDefinition.GET,
        user: admin,
        toolExecutionContext: undefined,
        data: {
          companyId: foreignCompanyId,
          role: PartnerRoleFilter.ALL,
          status: PartnerStatusFilter.ALL,
          page: 1,
          pageSize: 50,
        },
      });
      expect(!list.success && list.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
      // A partner of another company can never be a parent.
      const crossParent = await PartnerCreateRepository.createPartner(
        admin.id,
        { companyId, name: "Cross parent", parentId: foreign.id },
        logger,
        defaultLocale,
      );
      expect(!crossParent.success && crossParent.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    },
    TIMEOUT,
  );

  it(
    "lets a VIEWER read but not create, edit or archive",
    async () => {
      expect(viewerId).toBeDefined();
      if (!viewerId || !viewerUser) {
        return;
      }
      const read = await PartnerGetRepository.getPartner(
        viewerUser,
        customerId,
        logger,
        defaultLocale,
      );
      expect(read.success).toBe(true);
      if (read.success) {
        expect(read.data.canEdit).toBe(false);
        expect(read.data.supportTickets).toEqual([]);
      }
      const create = await PartnerCreateRepository.createPartner(
        viewerId,
        { companyId, name: "Viewer contact" },
        logger,
        defaultLocale,
      );
      expect(!create.success && create.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const update = await PartnerUpdateRepository.updatePartner(
        viewerId,
        customerId,
        { name: "Viewer rename" },
        logger,
        defaultLocale,
      );
      expect(!update.success && update.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const archive = await PartnerArchiveRepository.archivePartner(
        viewerId,
        customerId,
        { restore: false },
        logger,
        defaultLocale,
      );
      expect(!archive.success && archive.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
    },
    TIMEOUT,
  );

  it(
    "archives without deleting and restores",
    async () => {
      const archived = await sendTestRequest({
        endpoint: archiveDefinition.POST,
        user: admin,
        toolExecutionContext: undefined,
        urlPathParams: { partnerId: customerId },
        data: { restore: false },
      });
      expect(archived.success && archived.data.partner.isActive).toBe(false);
      const listFor = async (
        status: typeof PartnerStatusFilterValue,
      ): Promise<string[]> => {
        const list = await sendTestRequest({
          endpoint: listDefinition.GET,
          user: admin,
          toolExecutionContext: undefined,
          data: {
            companyId,
            search: `Northwind Trading ${run}`,
            role: PartnerRoleFilter.ALL,
            status,
            // The search also finds the company's people and addresses.
            topLevelOnly: true,
            page: 1,
            pageSize: 50,
          },
        });
        return list.success ? list.data.partners.map((p) => p.id) : [];
      };
      expect(await listFor(PartnerStatusFilter.ACTIVE)).toEqual([]);
      expect(await listFor(PartnerStatusFilter.ARCHIVED)).toEqual([customerId]);
      const restored = await PartnerArchiveRepository.archivePartner(
        admin.id,
        customerId,
        { restore: true },
        logger,
        defaultLocale,
      );
      expect(restored.success && restored.data.partner.isActive).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "stores every vendor as a vendor partner, new or from an existing contact",
    async () => {
      const vendor = await VendorCreateRepository.createVendor(
        admin.id,
        {
          companyId,
          name: `Birch Components ${run}`,
          vatNumber: "DE987654321",
          city: "Leipzig",
          defaultCurrency: "EUR",
          defaultPaymentTermsDays: 21,
        },
        logger,
        defaultLocale,
      );
      expect(vendor.success).toBe(true);
      if (!vendor.success) {
        return;
      }
      const vendorPartnerId = vendor.data.partnerIdResponse;
      // One record: the vendor id is the contact partner id.
      expect(vendorPartnerId).toBe(vendor.data.id);
      const [linked] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.id, vendorPartnerId ?? crypto.randomUUID()));
      expect(linked).toMatchObject({
        companyId,
        name: `Birch Components ${run}`,
        isVendor: true,
        vatNumber: "DE987654321",
        city: "Leipzig",
        vendorPaymentTermsDays: 21,
      });

      // The customer also supplies us: the vendor reuses the same partner.
      const fromContact = await VendorCreateRepository.createVendor(
        admin.id,
        {
          companyId,
          partnerId: customerId,
          defaultCurrency: "EUR",
          defaultPaymentTermsDays: 30,
        },
        logger,
        defaultLocale,
      );
      expect(fromContact.success).toBe(true);
      if (fromContact.success) {
        expect(fromContact.data.partnerIdResponse).toBe(customerId);
        expect(fromContact.data.nameResponse).toBe(`Northwind Trading ${run}`);
      }
      const [both] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.id, customerId));
      expect(both?.isCustomer && both.isVendor).toBe(true);

      // A second vendor create with the same VAT ID reuses the partner.
      const sameVat = await VendorCreateRepository.createVendor(
        admin.id,
        {
          companyId,
          name: `Birch Components GmbH ${run}`,
          vatNumber: "DE987654321",
          defaultCurrency: "EUR",
          defaultPaymentTermsDays: 21,
        },
        logger,
        defaultLocale,
      );
      expect(sameVat.success && sameVat.data.id).toBe(vendorPartnerId);
      const vendorRows = await db
        .select({ id: contactPartners.id })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, companyId),
            eq(contactPartners.vatNumber, "DE987654321"),
          ),
        );
      expect(vendorRows).toHaveLength(1);
    },
    TIMEOUT,
  );
});
