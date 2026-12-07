/**
 * Fields shared by the expense report endpoints: the report summary every
 * action returns, the report id path field and the company filter.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ExpenseReportStatus,
  ExpenseReportStatusDB,
  ExpenseReportStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { EXPENSES_EXAMPLE_IDS } from "./definition-shared";

export const expenseReportIdField = requestUrlPathParamsField(
  scopedTranslation,
  {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.reportId.label" as const,
    description: "fields.reportId.description" as const,
    hidden: true,
    schema: z.uuid(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("../report/list/definition")).default.GET,
    labelField: "reportNumber",
  },
);

export const expensesCompanyFilterField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.companyId.label" as const,
  description: "fields.companyId.description" as const,
  schema: z.uuid().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

/** The short report every action returns. */
export const expenseReportSummaryResponse = objectField(scopedTranslation, {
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
    companyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    reportNumber: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.reportNumber" as const,
      schema: z.string(),
    }),
    title: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.title" as const,
      schema: z.string(),
    }),
    employeeName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.employeeName" as const,
      schema: z.string(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "response.status" as const,
      options: ExpenseReportStatusOptions,
      schema: z.enum(ExpenseReportStatusDB),
    }),
    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currency" as const,
      hidden: true,
      schema: z.string(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.total" as const,
      schema: z.number(),
    }),
    reimbursableTotal: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.reimbursableTotal" as const,
      schema: z.number(),
    }),
    journalEntryId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.journalEntryNumber" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    paymentJournalEntryId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.paymentJournalEntryNumber" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
  },
});

export function expenseReportSummaryExample(
  status: (typeof ExpenseReportStatusDB)[number] = ExpenseReportStatus.DRAFT,
): {
  id: string;
  companyId: string;
  reportNumber: string;
  title: string;
  employeeName: string;
  status: (typeof ExpenseReportStatusDB)[number];
  currency: string;
  total: number;
  reimbursableTotal: number;
  journalEntryId: string | null;
  paymentJournalEntryId: string | null;
} {
  const posted =
    status === ExpenseReportStatus.POSTED ||
    status === ExpenseReportStatus.PAID;
  return {
    id: EXPENSES_EXAMPLE_IDS.report,
    companyId: EXPENSES_EXAMPLE_IDS.company,
    reportNumber: "EXP-2026-0007",
    title: "Trade fair Munich, March",
    employeeName: "Anna Weber",
    status,
    currency: "EUR",
    total: 172.5,
    reimbursableTotal: 119,
    journalEntryId: posted ? EXPENSES_EXAMPLE_IDS.entry : null,
    paymentJournalEntryId:
      status === ExpenseReportStatus.PAID ? EXPENSES_EXAMPLE_IDS.entry : null,
  };
}
