/**
 * Client overview for accountants and firms: one row per company the user is
 * a member of, with open receivables, bills, documents and bank lines still
 * to book, tax filings due and the month-end close state. Each company is
 * read with the user's own role in it; companies they are not a member of
 * never appear.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";
import { CompanyMemberRole, CompanyMemberRoleDB } from "@/companies/enum";

import { scopedTranslation } from "./i18n";

const ClientOverviewWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ClientOverviewWidget })),
);

export const CLIENT_OVERVIEW_ALIAS = "client-overview" as const;

const amountSchema = z.object({
  count: z.number().int(),
  amount: z.number().nullable(),
  currency: z.string().nullable(),
});

export const clientRowSchema = z.object({
  companyId: z.uuid(),
  companyName: z.string(),
  country: z.string().nullable(),
  role: z.enum(CompanyMemberRoleDB),
  overdueInvoices: amountSchema,
  billsToApprove: z.number().int(),
  billsToPay: amountSchema,
  bankLinesToBook: z.number().int(),
  documentsToReview: z.number().int(),
  draftJournalEntries: z.number().int(),
  expenseReportsToApprove: z.number().int(),
  taxFilingsDue: z.number().int(),
  nextTaxDueDate: z.string().nullable(),
  lastClosedPeriod: z
    .object({ name: z.string(), endDate: z.string() })
    .nullable(),
  periodsToClose: z.number().int(),
  openItems: z.number().int(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "clients"],
  aliases: [CLIENT_OVERVIEW_ALIAS, "accounting-firm-dashboard"],
  allowedRoles: accountingAllowedRoles,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "briefcase" as const,
  tags: ["tags.clients" as const],
  ui: { kind: "report", job: "close-month", scope: "platform" },
  options: {
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 30_000 },
  },
  fields: customWidgetObject({
    render: ClientOverviewWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search" as const,
        placeholder: "fields.searchPlaceholder" as const,
        includeInCacheKey: true,
        schema: z.string().trim().max(120).optional(),
      }),
      onlyOpen: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.onlyOpen" as const,
        description: "fields.onlyOpenHint" as const,
        includeInCacheKey: true,
        schema: z.boolean().default(false),
      }),
      clients: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.clients" as const,
        schema: z.array(clientRowSchema),
      }),
      totals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totals" as const,
        schema: z.object({
          companies: z.number().int(),
          withOpenItems: z.number().int(),
          overdueInvoices: z.number().int(),
          documentsToBook: z.number().int(),
          taxFilingsDue: z.number().int(),
          periodsToClose: z.number().int(),
        }),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },
  successTypes: {
    title: "get.success" as const,
    description: "get.description" as const,
  },
  examples: {
    requests: { default: { onlyOpen: false } },
    responses: {
      default: {
        clients: [
          {
            companyId: "00000000-0000-4000-8000-0000000000a1",
            companyName: "Example Bakery",
            country: "DE",
            role: CompanyMemberRole.ACCOUNTANT,
            overdueInvoices: { count: 2, amount: 840, currency: "EUR" },
            billsToApprove: 1,
            billsToPay: { count: 3, amount: 1290.5, currency: "EUR" },
            bankLinesToBook: 14,
            documentsToReview: 5,
            draftJournalEntries: 0,
            expenseReportsToApprove: 0,
            taxFilingsDue: 1,
            nextTaxDueDate: "2026-12-10",
            lastClosedPeriod: { name: "October 2026", endDate: "2026-10-31" },
            periodsToClose: 1,
            openItems: 26,
          },
        ],
        totals: {
          companies: 1,
          withOpenItems: 1,
          overdueInvoices: 2,
          documentsToBook: 19,
          taxFilingsDue: 1,
          periodsToClose: 1,
        },
      },
    },
  },
});

export type ClientOverviewRequest = typeof GET.types.RequestOutput;
export type ClientOverviewResponse = typeof GET.types.ResponseOutput;
export type ClientOverviewRow = ClientOverviewResponse["clients"][number];

export default { GET };
