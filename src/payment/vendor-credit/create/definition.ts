/**
 * Supplier Credit Note Create
 * POST: record a draft credit note received from a supplier, either from a
 * bill (lines credit bill lines, capped by what is left on them) or free
 * (rebate, price reduction) with an explicit account per line.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  VENDOR_CREDIT_EXAMPLE_IDS,
  vendorCreditAllowedRoles,
  vendorCreditErrorTypes,
  vendorCreditLineInputSchema,
} from "../definition-shared";
import { VendorCreditStatusDB, VendorCreditStatusOptions } from "../enum";
import { scopedTranslation } from "../i18n";

const CreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorCreditCreateWidget })),
);

const { POST: createCredit } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "vendor-credit", "create"],
  aliases: ["vendor-credit-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "receipt" as const,
  tags: ["tags.vendorCredit" as const, "tags.ap" as const],
  allowedRoles: vendorCreditAllowedRoles,
  ui: {
    kind: "action",
    job: "pay-bills",
    recordOf: "vendor-credit-note",
    scope: "company",
  },
  options: { formOptions: { persistForm: false } },

  fields: customWidgetObject({
    render: CreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
        columns: 6,
        schema: z.uuid(),
      }),
      originalBillId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/payment/bill/list/definition")).default.GET,
        labelField: "billNumber",
        label: "fields.originalBillId.label" as const,
        description: "fields.originalBillId.description" as const,
        placeholder: "fields.originalBillId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/purchasing/vendor/list/definition")).default.GET,
        labelField: "name",
        label: "fields.vendorId.label" as const,
        description: "fields.vendorId.description" as const,
        placeholder: "fields.vendorId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      supplierName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierName.label" as const,
        description: "fields.supplierName.description" as const,
        placeholder: "fields.supplierName.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(200).optional(),
      }),
      supplierVatNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.supplierVatNumber.label" as const,
        description: "fields.supplierVatNumber.description" as const,
        placeholder: "fields.supplierVatNumber.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(40).optional(),
      }),
      creditNoteNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.creditNoteNumber.label" as const,
        description: "fields.creditNoteNumber.description" as const,
        placeholder: "fields.creditNoteNumber.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(80),
      }),
      issueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.issueDate.label" as const,
        description: "fields.issueDate.description" as const,
        columns: 6,
        schema: accountingDateSchema,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        description: "fields.currency.description" as const,
        placeholder: "fields.currency.placeholder" as const,
        columns: 6,
        schema: z.enum(CurrenciesArr).optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason.label" as const,
        description: "fields.reason.description" as const,
        placeholder: "fields.reason.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(2000).optional(),
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
        label: "fields.accountId.label" as const,
        description: "fields.accountId.description" as const,
        placeholder: "fields.accountId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.lines.label" as const,
        description: "fields.lines.description" as const,
        schema: z.array(vendorCreditLineInputSchema).max(200).default([]),
      }),

      note: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          creditNoteNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.creditNoteNumber" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: VendorCreditStatusOptions,
            schema: z.enum(VendorCreditStatusDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            schema: z.string(),
          }),
          subtotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.subtotal" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.taxAmount" as const,
            schema: z.number(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
        },
      }),
    },
  }),

  errorTypes: vendorCreditErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: VENDOR_CREDIT_EXAMPLE_IDS.company,
        originalBillId: VENDOR_CREDIT_EXAMPLE_IDS.bill,
        creditNoteNumber: "CN-2026-014",
        issueDate: new Date("2026-12-07T00:00:00.000Z"),
        reason: "1 chair returned damaged",
        lines: [
          {
            originalBillLineId: VENDOR_CREDIT_EXAMPLE_IDS.billLine,
            quantity: 1,
          },
        ],
      },
    },
    responses: {
      default: {
        note: {
          id: VENDOR_CREDIT_EXAMPLE_IDS.note,
          creditNoteNumber: "CN-2026-014",
          status: "enums.status.draft",
          currency: "EUR",
          subtotal: 50,
          taxAmount: 9.5,
          total: 59.5,
        },
      },
    },
  },
});

const POST: typeof createCredit = {
  ...createCredit,
  formSchema: createCredit.formSchema.refine(
    (data) =>
      Boolean(data.originalBillId || data.vendorId || data.supplierName),
    { path: ["supplierName"], message: "errors.supplierRequired" },
  ),
};

export type VendorCreditCreateRequestOutput = typeof POST.types.RequestOutput;
export type VendorCreditCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
