/**
 * Intercompany postings of one company, both directions, newest first.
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
  EXAMPLE_TRANSACTION_ID,
  INTERCOMPANY_LIST_ALIAS,
  intercompanyErrorTypes,
  intercompanyRoles,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const ListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.IntercompanyTransactionsWidget,
  })),
);

export const transactionRowSchema = z.object({
  id: z.uuid(),
  date: z.string(),
  /** receivable: this company gets the claim; payable: it owes the partner. */
  direction: z.enum(["receivable", "payable"]),
  partnerCompanyId: z.uuid(),
  partnerName: z.string(),
  amount: z.string(),
  currency: z.string(),
  description: z.string(),
  entryNumber: z.string().nullable(),
  reversed: z.boolean(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "intercompany", "list"],
  aliases: [INTERCOMPANY_LIST_ALIAS],
  allowedRoles: intercompanyRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "network" as const,
  tags: ["tags.intercompany" as const],
  ui: { kind: "report", job: "close-month", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: ListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      transactions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.transactions" as const,
        schema: z.array(transactionRowSchema),
      }),
    },
  }),
  errorTypes: intercompanyErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canManage: true,
        transactions: [
          {
            id: EXAMPLE_TRANSACTION_ID,
            date: "2026-12-11",
            direction: "receivable",
            partnerCompanyId: EXAMPLE_PARTNER_ID,
            partnerName: "Example Services GmbH",
            amount: "1200.00",
            currency: "EUR",
            description: "Management fee December",
            entryNumber: "JE-2026-0042",
            reversed: false,
          },
        ],
      },
    },
  },
});

export type IntercompanyListRequest = typeof GET.types.RequestOutput;
export type IntercompanyListResponse = typeof GET.types.ResponseOutput;
export type IntercompanyTransactionRow =
  IntercompanyListResponse["transactions"][number];

export default { GET };
