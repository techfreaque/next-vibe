import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { InvoiceStatusDB } from "@/payment/enum";
import { VatTreatmentDB } from "@/tax/compliance/enum";

import {
  RECURRING_DELIVERIES,
  RECURRING_FREQUENCIES,
  RecurringStatus,
  RecurringStatusDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  RECURRING_EXAMPLE_IDS,
  recurringErrorTypes,
  recurringRoles,
} from "../../shared/endpoint-basics";

const RecurringGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringGetWidget })),
);

const scheduleSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  title: z.string(),
  partnerId: z.uuid().nullable(),
  customerName: z.string(),
  customerEmail: z.string().nullable(),
  frequency: z.enum(RECURRING_FREQUENCIES),
  nextRunDate: z.string(),
  anchorDay: z.number().int().nullable(),
  endDate: z.string().nullable(),
  delivery: z.enum(RECURRING_DELIVERIES),
  dueDays: z.number().int(),
  currency: z.string(),
  vatTreatment: z.enum(VatTreatmentDB).nullable(),
  notes: z.string().nullable(),
  total: z.number(),
  status: z.enum(RecurringStatusDB),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "recurring", "[scheduleId]", "get"],
  aliases: ["recurring-invoice"],
  ui: { kind: "record", recordOf: "recurring-invoice", scope: "company" },
  title: "recurring.getTitle" as const,
  titleShort: "recurring.getTitle" as const,
  description: "recurring.getDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "repeat" as const,
  tags: ["tags.payment" as const, "tags.recurring" as const],
  allowedRoles: recurringRoles,
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: RecurringGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      scheduleId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.scheduleId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      schedule: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recurring.getTitle" as const,
        schema: scheduleSchema,
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lineItems" as const,
        schema: z.array(
          z.object({
            description: z.string(),
            productId: z.uuid().nullable(),
            quantity: z.number(),
            unitPrice: z.number(),
            taxRate: z.number(),
          }),
        ),
      }),
      invoices: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.invoices" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            invoiceNumber: z.string().nullable(),
            createdAt: z.string(),
            amount: z.string(),
            currency: z.string(),
            status: z.enum(InvoiceStatusDB),
          }),
        ),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      companyEnabled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyEnabled" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: recurringErrorTypes,
  examples: {
    urlPathParams: { default: { scheduleId: RECURRING_EXAMPLE_IDS.schedule } },
    responses: {
      default: {
        schedule: {
          id: RECURRING_EXAMPLE_IDS.schedule,
          companyId: RECURRING_EXAMPLE_IDS.company,
          title: "Website care",
          partnerId: RECURRING_EXAMPLE_IDS.customer,
          customerName: "Example Retail GmbH",
          customerEmail: "billing@example.com",
          frequency: "MONTHLY",
          nextRunDate: "2027-01-01",
          anchorDay: 1,
          endDate: null,
          delivery: "ISSUE_AND_EMAIL",
          dueDays: 14,
          currency: "EUR",
          vatTreatment: null,
          notes: null,
          total: 178.5,
          status: RecurringStatus.ACTIVE,
        },
        lines: [
          {
            description: "Website care",
            productId: null,
            quantity: 1,
            unitPrice: 150,
            taxRate: 0.19,
          },
        ],
        invoices: [],
        canManage: true,
        companyEnabled: true,
      },
    },
  },
  successTypes: {
    title: "recurring.getSuccess" as const,
    description: "recurring.getDescription" as const,
  },
});

export type RecurringGetResponse = typeof GET.types.ResponseOutput;

export default { GET };
