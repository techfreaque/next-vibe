/**
 * Partner Get Endpoint
 * GET: one contact with its people, addresses and document counts
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { supportTicketActivitySchema } from "@/crm/activity/shared/support-tickets.schema";
import { payingRunSchema } from "@/payment/bill/payment-batch/problems";
import { BillStatusDB, InvoiceStatusDB } from "@/payment/enum";
import { SalesOrderStatusDB } from "@/sales/enum";

import {
  PartnerAddressType,
  PartnerAddressTypeDB,
  PartnerAddressTypeOptions,
  PartnerKind,
  PartnerKindDB,
  PartnerKindOptions,
  PartnerSalutationDB,
  PartnerSalutationOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { partnerErrorTypes } from "../../shared/errors";

const PartnerGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contacts", "partner", "[partnerId]", "get"],
  aliases: ["contacts-partner"],
  ui: { kind: "record", recordOf: "partner", scope: "company" },
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "contacts",
  subCategory: "Contacts: Partners",
  icon: "handshake" as const,
  tags: ["tags.contacts" as const, "tags.partner" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: PartnerGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      partnerId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId.label" as const,
        description: "fields.partnerId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        schema: z.uuid(),
      }),
      kind: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.kind.label" as const,
        options: PartnerKindOptions,
        schema: z.enum(PartnerKindDB),
      }),
      addressType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.addressType.label" as const,
        options: PartnerAddressTypeOptions,
        schema: z.enum(PartnerAddressTypeDB),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        schema: z.string().nullable(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name.label" as const,
        schema: z.string(),
      }),
      salutation: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.salutation.label" as const,
        options: PartnerSalutationOptions,
        schema: z.enum(PartnerSalutationDB).nullable(),
      }),
      firstName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.firstName.label" as const,
        schema: z.string().nullable(),
      }),
      lastName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lastName.label" as const,
        schema: z.string().nullable(),
      }),
      parentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.parentId.label" as const,
        schema: z.uuid().nullable(),
      }),
      parentName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.parentName" as const,
        schema: z.string().nullable(),
      }),
      code: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.code.label" as const,
        schema: z.string().nullable(),
      }),
      jobTitle: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.jobTitle.label" as const,
        schema: z.string().nullable(),
      }),
      email: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.email.label" as const,
        schema: z.string().nullable(),
      }),
      phone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.phone.label" as const,
        schema: z.string().nullable(),
      }),
      website: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.website.label" as const,
        schema: z.string().nullable(),
      }),
      vatNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vatNumber.label" as const,
        schema: z.string().nullable(),
      }),
      taxId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taxId.label" as const,
        schema: z.string().nullable(),
      }),
      registrationNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.registrationNumber.label" as const,
        schema: z.string().nullable(),
      }),
      eInvoiceReference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.eInvoiceReference.label" as const,
        schema: z.string().nullable(),
      }),
      addressLine1: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.addressLine1.label" as const,
        schema: z.string().nullable(),
      }),
      addressLine2: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.addressLine2.label" as const,
        schema: z.string().nullable(),
      }),
      city: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.city.label" as const,
        schema: z.string().nullable(),
      }),
      region: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.region.label" as const,
        schema: z.string().nullable(),
      }),
      postalCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postalCode.label" as const,
        schema: z.string().nullable(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country.label" as const,
        schema: z.string().nullable(),
      }),
      language: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.language.label" as const,
        schema: z.string().nullable(),
      }),
      isCustomer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isCustomer.label" as const,
        schema: z.boolean(),
      }),
      isVendor: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isVendor.label" as const,
        schema: z.boolean(),
      }),
      defaultCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.defaultCurrency.label" as const,
        schema: z.string().nullable(),
      }),
      customerPaymentTermsDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.customerPaymentTermsDays.label" as const,
        schema: z.number().nullable(),
      }),
      vendorPaymentTermsDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorPaymentTermsDays.label" as const,
        schema: z.number().nullable(),
      }),
      pricelistId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.pricelistId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      pricelistName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.pricelistId.label" as const,
        schema: z.string().nullable(),
      }),
      customerPaymentTermsId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.customerPaymentTermsId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      customerPaymentTermsName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.customerPaymentTermsId.label" as const,
        schema: z.string().nullable(),
      }),
      vendorPaymentTermsId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorPaymentTermsId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      vendorPaymentTermsName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorPaymentTermsId.label" as const,
        schema: z.string().nullable(),
      }),
      iban: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.iban.label" as const,
        schema: z.string().nullable(),
      }),
      bic: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bic.label" as const,
        schema: z.string().nullable(),
      }),
      tags: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.tags.label" as const,
        schema: z.array(z.string()),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.notes.label" as const,
        schema: z.string().nullable(),
      }),
      isActive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isActive.label" as const,
        schema: z.boolean(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdAt" as const,
        schema: dateSchema,
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updatedAt" as const,
        schema: dateSchema,
      }),
      supportTickets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updatedAt" as const,
        hidden: true,
        schema: supportTicketActivitySchema,
      }),
      workspace: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.documentsTitle",
        schema: z
          .object({
            orderCount: z.number(),
            openByCurrency: z.array(
              z.object({ currency: z.string(), amount: z.number() }),
            ),
            /** What the company still has to pay this supplier. */
            owedByCurrency: z
              .array(z.object({ currency: z.string(), amount: z.number() }))
              .optional(),
            toBillByCurrency: z
              .array(z.object({ currency: z.string(), amount: z.number() }))
              .optional(),
            toBillOrderIds: z.array(z.uuid()).optional(),
            orders: z.array(
              z.object({
                id: z.uuid(),
                number: z.string(),
                currency: z.string(),
                amount: z.number(),
                status: z.enum(SalesOrderStatusDB),
                createdAt: dateSchema,
              }),
            ),
            invoices: z.array(
              z.object({
                id: z.uuid(),
                number: z.string(),
                currency: z.string(),
                amount: z.number(),
                openAmount: z.number(),
                overdue: z.boolean(),
                status: z.enum(InvoiceStatusDB),
                dueDate: dateSchema.nullable(),
                createdAt: dateSchema,
              }),
            ),
            /** Bills this supplier sent, unpaid ones first. */
            bills: z.array(
              z.object({
                id: z.uuid(),
                number: z.string().nullable(),
                currency: z.string(),
                amount: z.number(),
                openAmount: z.number(),
                overdue: z.boolean(),
                status: z.enum(BillStatusDB),
                dueDate: dateSchema.nullable(),
                billDate: dateSchema,
                paymentRun: payingRunSchema.optional(),
              }),
            ),
            requests: z.array(
              z.object({ id: z.uuid(), title: z.string(), stage: z.string() }),
            ),
            mail: z.array(
              z.object({
                id: z.uuid(),
                invoiceId: z.uuid(),
                subject: z.string(),
                sentAt: dateSchema,
                sent: z.boolean(),
              }),
            ),
          })
          .optional(),
      }),
      dealCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.dealCount" as const,
        schema: z.number(),
      }),
      quoteCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.quoteCount" as const,
        schema: z.number(),
      }),
      invoiceCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.invoiceCount" as const,
        schema: z.number(),
      }),
      billCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.billCount" as const,
        schema: z.number(),
      }),
      vendorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.vendorId" as const,
        schema: z.uuid().nullable(),
      }),
      canEdit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canEdit" as const,
        schema: z.boolean(),
      }),
      children: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        columns: 12,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            kind: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.kind.label" as const,
              options: PartnerKindOptions,
              schema: z.enum(PartnerKindDB),
            }),
            addressType: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.addressType.label" as const,
              options: PartnerAddressTypeOptions,
              schema: z.enum(PartnerAddressTypeDB),
            }),
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.id" as const,
              schema: z.uuid(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.name.label" as const,
              schema: z.string(),
            }),
            jobTitle: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.jobTitle.label" as const,
              schema: z.string().nullable(),
            }),
            email: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.email.label" as const,
              schema: z.string().nullable(),
            }),
            phone: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.phone.label" as const,
              schema: z.string().nullable(),
            }),
            addressLine1: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.addressLine1.label" as const,
              schema: z.string().nullable(),
            }),
            addressLine2: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.addressLine2.label" as const,
              schema: z.string().nullable(),
            }),
            postalCode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.postalCode.label" as const,
              schema: z.string().nullable(),
            }),
            city: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.city.label" as const,
              schema: z.string().nullable(),
            }),
            country: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.country.label" as const,
              schema: z.string().nullable(),
            }),
            isActive: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.isActive.label" as const,
              schema: z.boolean(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: partnerErrorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { partnerId: "00000000-0000-4000-8000-000000000010" },
    },
    responses: {
      default: {
        id: "00000000-0000-4000-8000-000000000010",
        companyId: "00000000-0000-4000-8000-000000000001",
        companyName: "Harbour Ledger & Supply",
        kind: PartnerKind.COMPANY,
        addressType: PartnerAddressType.CONTACT,
        name: "Northwind Trading GmbH",
        salutation: null,
        firstName: null,
        lastName: null,
        parentId: null,
        parentName: null,
        code: "C-1001",
        jobTitle: null,
        email: "billing@example.com",
        phone: "+49 30 1234567",
        website: "https://example.com",
        vatNumber: "DE123456789",
        taxId: null,
        registrationNumber: "HRB 12345",
        eInvoiceReference: null,
        addressLine1: "Hauptstraße 12",
        addressLine2: null,
        city: "Berlin",
        region: null,
        postalCode: "10115",
        country: "DE",
        language: "de",
        isCustomer: true,
        isVendor: false,
        defaultCurrency: "EUR",
        customerPaymentTermsDays: 14,
        vendorPaymentTermsDays: null,
        pricelistId: null,
        pricelistName: null,
        customerPaymentTermsId: null,
        customerPaymentTermsName: null,
        vendorPaymentTermsId: null,
        vendorPaymentTermsName: null,
        iban: "DE89370400440532013000",
        bic: "COBADEFFXXX",
        tags: ["wholesale"],
        notes: null,
        isActive: true,
        supportTickets: [],
        createdAt: "2026-12-07T10:00:00.000Z",
        updatedAt: "2026-12-07T10:00:00.000Z",
        dealCount: 1,
        quoteCount: 2,
        invoiceCount: 5,
        billCount: 0,
        vendorId: null,
        canEdit: true,
        children: [
          {
            id: "00000000-0000-4000-8000-000000000011",
            kind: PartnerKind.COMPANY,
            addressType: PartnerAddressType.INVOICE,
            name: "Northwind Accounts Payable",
            jobTitle: null,
            email: "ap@example.com",
            phone: null,
            addressLine1: "Postfach 4410",
            addressLine2: null,
            postalCode: "10117",
            city: "Berlin",
            country: "DE",
            isActive: true,
          },
        ],
      },
    },
  },
});

export type PartnerGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
