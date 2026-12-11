/**
 * Intercompany elimination for consolidation: for every pair of companies of
 * one owner that the viewer may open, both sides' net intercompany position
 * (they must cancel out), the consolidation lines that zero every
 * intercompany account, and the intercompany revenue and expense to remove
 * for the period.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import {
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_PAYABLE_ID,
  EXAMPLE_RECEIVABLE_ID,
  INTERCOMPANY_ELIMINATION_ALIAS,
  intercompanyErrorTypes,
  intercompanyRoles,
  isoDateSchema,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const EliminationWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.IntercompanyEliminationWidget,
  })),
);

export const PairStatusDB = [
  "matched",
  "mismatch",
  "linkMissing",
  "currency",
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "intercompany", "elimination"],
  aliases: [INTERCOMPANY_ELIMINATION_ALIAS, "consolidation-elimination"],
  allowedRoles: intercompanyRoles,
  title: "elimination.title" as const,
  titleShort: "elimination.titleShort" as const,
  description: "elimination.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "git-branch" as const,
  tags: ["tags.intercompany" as const],
  ui: { kind: "report", job: "close-month", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: EliminationWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        description: "elimination.companyHint" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.from" as const,
        description: "elimination.fromHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        includeInCacheKey: true,
        schema: isoDateSchema.optional(),
      }),
      asOf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOf" as const,
        description: "elimination.asOfHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        includeInCacheKey: true,
        schema: isoDateSchema.optional(),
      }),

      period: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOf" as const,
        schema: z.object({ from: z.string(), asOf: z.string() }),
      }),
      companies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.companies" as const,
        schema: z.array(
          z.object({ id: z.uuid(), name: z.string(), currency: z.string() }),
        ),
      }),
      hiddenCompanies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.hiddenCompanies" as const,
        schema: z.number().int(),
      }),
      pairs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.pairs" as const,
        schema: z.array(
          z.object({
            companyId: z.uuid(),
            companyName: z.string(),
            partnerCompanyId: z.uuid(),
            partnerName: z.string(),
            currency: z.string(),
            companyNet: z.string(),
            partnerNet: z.string().nullable(),
            difference: z.string().nullable(),
            status: z.enum(PairStatusDB),
          }),
        ),
      }),
      balanceLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.balanceLines" as const,
        schema: z.array(
          z.object({
            companyId: z.uuid(),
            companyName: z.string(),
            accountId: z.uuid(),
            accountCode: z.string(),
            accountName: z.string(),
            currency: z.string(),
            debit: z.string(),
            credit: z.string(),
          }),
        ),
      }),
      resultLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.resultLines" as const,
        schema: z.array(
          z.object({
            companyId: z.uuid(),
            companyName: z.string(),
            accountId: z.uuid(),
            accountCode: z.string(),
            accountName: z.string(),
            currency: z.string(),
            debit: z.string(),
            credit: z.string(),
          }),
        ),
      }),
      openDifferences: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "elimination.openDifferences" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: intercompanyErrorTypes,
  successTypes: {
    title: "elimination.success" as const,
    description: "elimination.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        period: { from: "2026-01-01", asOf: "2026-12-11" },
        companies: [
          { id: EXAMPLE_COMPANY_ID, name: "Example Holding", currency: "EUR" },
          {
            id: EXAMPLE_PARTNER_ID,
            name: "Example Services GmbH",
            currency: "EUR",
          },
        ],
        hiddenCompanies: 0,
        pairs: [
          {
            companyId: EXAMPLE_COMPANY_ID,
            companyName: "Example Holding",
            partnerCompanyId: EXAMPLE_PARTNER_ID,
            partnerName: "Example Services GmbH",
            currency: "EUR",
            companyNet: "1200.00",
            partnerNet: "-1200.00",
            difference: "0.00",
            status: "matched",
          },
        ],
        balanceLines: [
          {
            companyId: EXAMPLE_COMPANY_ID,
            companyName: "Example Holding",
            accountId: EXAMPLE_RECEIVABLE_ID,
            accountCode: "1590",
            accountName: "Due from Example Services",
            currency: "EUR",
            debit: "0.00",
            credit: "1200.00",
          },
          {
            companyId: EXAMPLE_PARTNER_ID,
            companyName: "Example Services GmbH",
            accountId: EXAMPLE_PAYABLE_ID,
            accountCode: "3590",
            accountName: "Due to Example Holding",
            currency: "EUR",
            debit: "1200.00",
            credit: "0.00",
          },
        ],
        resultLines: [],
        openDifferences: 0,
      },
    },
  },
});

export type IntercompanyEliminationRequest = typeof GET.types.RequestOutput;
export type IntercompanyEliminationResponse = typeof GET.types.ResponseOutput;

export default { GET };
