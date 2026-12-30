/**
 * Sales commission report: commission per salesperson for a period, from
 * invoices and credit notes, with each document's attribution.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";
import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { AttributionSourceDB, CommissionBasisDB } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  commissionErrorTypes,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_INVOICE_ID,
  EXAMPLE_USER_ID,
} from "../shared/endpoint-basics";
import { COMMISSION_REPORT_ALIAS } from "./layout";

const CommissionReportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CommissionReportWidget })),
);

const salespersonSchema = z.object({
  salespersonUserId: z.uuid().nullable(),
  salespersonName: z.string().nullable(),
  currency: z.string(),
  invoiceCount: z.number().int(),
  creditNoteCount: z.number().int(),
  invoicedNet: z.number(),
  creditedNet: z.number(),
  commissionBase: z.number(),
  ratePercent: z.number().nullable(),
  basis: z.enum(CommissionBasisDB).nullable(),
  planIsDefault: z.boolean(),
  commission: z.number(),
});

const documentSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string().nullable(),
  invoiceDate: z.string(),
  paidDate: z.string().nullable(),
  currency: z.string(),
  net: z.number(),
  isCreditNote: z.boolean(),
  salespersonUserId: z.uuid().nullable(),
  salespersonName: z.string().nullable(),
  source: z.enum(AttributionSourceDB),
  commission: z.number(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "commission", "report"],
  aliases: [COMMISSION_REPORT_ALIAS, "commission-report"],
  allowedRoles: accountingAllowedRoles,
  title: "report.title" as const,
  titleShort: "report.titleShort" as const,
  description: "report.description" as const,
  category: "sales",
  subCategory: "Sales: Commissions" as const,
  icon: "coins" as const,
  tags: ["tags.sales" as const, "tags.commission" as const],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: CommissionReportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "fields.from" }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.from" as const,
        description: "fields.fromHelp" as const,
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to" as const,
        schema: accountingDateSchema.optional(),
      }),

      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reportCompanyName" as const,
        schema: z.string(),
      }),
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.from" as const,
        schema: z.string(),
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.to" as const,
        schema: z.string(),
      }),
      ownOnly: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.ownOnly" as const,
        schema: z.boolean(),
      }),
      salespeople: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.salespeople" as const,
        schema: z.array(salespersonSchema),
      }),
      totalsByCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totals" as const,
        schema: z.array(
          z.object({
            currency: z.string(),
            base: z.number(),
            commission: z.number(),
          }),
        ),
      }),
      unattributedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unattributedCount" as const,
        schema: z.number().int(),
      }),
      withoutPlanCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.withoutPlanCount" as const,
        schema: z.number().int(),
      }),
      documents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.documents" as const,
        schema: z.array(documentSchema),
      }),
    },
  }),
  errorTypes: commissionErrorTypes,
  successTypes: {
    title: "report.success" as const,
    description: "report.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        from: "2026-11-01",
        to: "2026-11-30",
      },
    },
    responses: {
      default: {
        view: {
          dashboard: COMMISSION_REPORT_ALIAS,
          title: "Sales commission",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        reportCompanyName: "Example s.r.o.",
        fromResponse: "2026-11-01",
        toResponse: "2026-11-30",
        ownOnly: false,
        salespeople: [
          {
            salespersonUserId: EXAMPLE_USER_ID,
            salespersonName: "Jana",
            currency: "EUR",
            invoiceCount: 4,
            creditNoteCount: 1,
            invoicedNet: 12_000,
            creditedNet: -500,
            commissionBase: 11_500,
            ratePercent: 5,
            basis: "enums.basis.invoiced",
            planIsDefault: false,
            commission: 575,
          },
        ],
        totalsByCurrency: [{ currency: "EUR", base: 11_500, commission: 575 }],
        unattributedCount: 0,
        withoutPlanCount: 0,
        documents: [
          {
            invoiceId: EXAMPLE_INVOICE_ID,
            invoiceNumber: "2026-0042",
            invoiceDate: "2026-11-12",
            paidDate: null,
            currency: "EUR",
            net: 3000,
            isCreditNote: false,
            salespersonUserId: EXAMPLE_USER_ID,
            salespersonName: "Jana",
            source: "enums.source.opportunity",
            commission: 150,
          },
        ],
      },
    },
  },
});

export type CommissionReportRequest = typeof POST.types.RequestOutput;
export type CommissionReportResponse = Omit<
  typeof POST.types.ResponseOutput,
  "view"
>;
export type CommissionDashboardResponse = typeof POST.types.ResponseOutput;

export default { POST };
