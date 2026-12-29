import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import invoice from "@/payment/invoice/[invoiceId]/get/definition";

import { scopedTranslation } from "../../i18n";
import {
  allowedRoles,
  errorTypes,
  LATE_CHARGE_LIST_LIMIT,
  lateChargeFilters,
  overdueInvoiceItemSchema,
} from "../[id]/shared/fields";
import charges from "../definition";

const ListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.OverdueListWidget })),
);
const Controls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.OverdueControls })),
);

const fields = customWidgetObject({
  render: ListWidget,
  usage: { request: "data", response: true },
  children: {
    ...lateChargeFilters,
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId",
      schema: z.uuid(),
    }),
    evaluatedAsOfDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.asOfDate",
      schema: z.iso.date(),
    }),
    overdueInvoices: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          canCalculate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean(),
          }),
          asOfDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.iso.date(),
          }),
          flatRecoveryAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.string(),
          }),
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceId",
            schema: overdueInvoiceItemSchema.shape.invoiceId,
            hidden: true,
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceNumber",
            schema: overdueInvoiceItemSchema.shape.invoiceNumber,
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.dueDate",
            schema: overdueInvoiceItemSchema.shape.dueDate,

            fieldType: FieldDataType.DATE,
          }),
          daysOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.daysOverdue",
            schema: overdueInvoiceItemSchema.shape.daysOverdue,
          }),
          openAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.openAmount",
            schema: overdueInvoiceItemSchema.shape.openAmount,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency",
            schema: overdueInvoiceItemSchema.shape.currency,
            hidden: true,
          }),
        },
      }),
    }),
  },
});
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "late-charges", "overdue"],
  aliases: ["credit-control-overdue-invoices"],
  title: "lateCharges.overdueInvoicesSection",
  titleShort: "lateCharges.overdueInvoicesSection",
  description: "lateCharges.description",
  category: "payments",
  icon: "scale",
  tags: ["tags.payment", "tags.creditControl", "tags.lateCharges"],
  allowedRoles,
  errorTypes,
  successTypes: {
    title: "lateCharges.loadSuccess",
    description: "lateCharges.description",
  },
  admin: { role: "destination" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
  },
  ui: {
    kind: "collection",
    recordOf: "invoice",
    scope: "company",
    view: {
      rows: "overdueInvoices",
      identity: "invoiceId",
      title: "invoiceNumber",
      columns: ["invoiceNumber", "dueDate", "daysOverdue", "openAmount"],
      filters: ["invoiceId", "asOfDate"],
      paging: { kind: "complete", max: LATE_CHARGE_LIST_LIMIT },
      company: { request: "companyId", response: "selectedCompanyId" },
      money: [{ field: "openAmount", currency: "currency" }],
      open: resourceViewRef(fields, "overdueInvoices", invoice.GET, {
        urlPathParams: { invoiceId: "invoiceId" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "overdueInvoices",
          charges.POST,
          {
            data: {
              companyId: { request: "companyId" },
              invoiceId: "invoiceId",
              asOfDate: "asOfDate",
              flatRecoveryAmount: "flatRecoveryAmount",
            },
          },
          {
            placement: "button",
            openForm: true,
            when: { field: "canCalculate", in: [true] },
          },
        ),
      ],
      empty: { title: "lateCharges.emptyOverdue" },
      controls: Controls,
      create: false,
    },
  },
  fields,
  examples: {
    requests: {
      default: { companyId: "00000000-0000-4000-8000-000000000001" },
    },
    responses: {
      default: {
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        evaluatedAsOfDate: "2026-07-01",
        overdueInvoices: [],
      },
    },
  },
});
export default { GET };
