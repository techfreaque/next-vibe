/**
 * Partner Create Endpoint
 * POST: add a customer, vendor, person or address to a company's address book
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PartnerAddressType, PartnerKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { partnerErrorTypes } from "../shared/errors";
import {
  partnerEditableFields,
  partnerInvoiceAddressFields,
  partnerKindField,
  partnerSummaryResponse,
} from "../shared/fields";

const PartnerCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contacts", "partner", "create"],
  aliases: ["contacts-partner-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "contacts",
  subCategory: "Contacts: Partners",
  icon: "user-plus" as const,
  tags: ["tags.contacts" as const, "tags.partner" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: PartnerCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      kind: partnerKindField,
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 8,
        schema: z
          .string({
            error: (issue) =>
              issue.input === undefined ? "fields.name.required" : undefined,
          })
          .trim()
          .min(1, "fields.name.required")
          .max(255),
      }),
      ...partnerEditableFields,
      ...partnerInvoiceAddressFields,

      partner: partnerSummaryResponse,
    },
  }),

  errorTypes: partnerErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        kind: PartnerKind.COMPANY,
        name: "Northwind Trading GmbH",
        code: "C-1001",
        email: "billing@example.com",
        vatNumber: "DE123456789",
        addressLine1: "Hauptstraße 12",
        postalCode: "10115",
        city: "Berlin",
        country: "DE",
        isCustomer: true,
        customerPaymentTermsDays: 14,
        iban: "DE89370400440532013000",
      },
      invoiceAddress: {
        companyId: "00000000-0000-4000-8000-000000000001",
        kind: PartnerKind.COMPANY,
        name: "Northwind Accounts Payable",
        parentId: "00000000-0000-4000-8000-000000000010",
        addressType: PartnerAddressType.INVOICE,
        email: "ap@example.com",
        addressLine1: "Postfach 4410",
        postalCode: "10117",
        city: "Berlin",
        country: "DE",
      },
    },
    responses: {
      default: {
        partner: {
          id: "00000000-0000-4000-8000-000000000010",
          companyId: "00000000-0000-4000-8000-000000000001",
          name: "Northwind Trading GmbH",
          kind: PartnerKind.COMPANY,
          parentId: null,
          code: "C-1001",
          email: "billing@example.com",
          isCustomer: true,
          isVendor: false,
          isActive: true,
          updatedAt: "2026-12-07T10:00:00.000Z",
        },
      },
      invoiceAddress: {
        partner: {
          id: "00000000-0000-4000-8000-000000000011",
          companyId: "00000000-0000-4000-8000-000000000001",
          name: "Northwind Accounts Payable",
          kind: PartnerKind.COMPANY,
          parentId: "00000000-0000-4000-8000-000000000010",
          code: null,
          email: "ap@example.com",
          isCustomer: false,
          isVendor: false,
          isActive: true,
          updatedAt: "2026-12-07T10:00:00.000Z",
        },
      },
    },
  },
});

export type PartnerCreateRequestOutput = typeof POST.types.RequestOutput;
export type PartnerCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
