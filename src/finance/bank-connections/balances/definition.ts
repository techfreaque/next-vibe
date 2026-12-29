import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { bankErrorTypes } from "../../bank/shared/endpoint-errors";
import { scopedTranslation } from "../i18n";
import { bankBalanceTypes } from "./balance";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BankBalanceCheckWidget })),
);

const amount = z.string();
const period = z.object({
  after: z.iso.date(),
  through: z.iso.date(),
  openingBalance: amount,
  closingBalance: amount,
  bankChange: amount,
  ledgerChange: amount,
  privateSum: amount,
  privateCount: z.number().int(),
  openLines: amount,
  pendingReview: amount,
  difference: amount,
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "bank-connections", "balances"],
  aliases: ["bank-balance-check"],
  title: "balances.title",
  titleShort: "balances.titleShort",
  description: "balances.description",
  tags: ["connection"],
  category: "finance",
  subCategory: "Bank reconciliation",
  icon: "scale",
  admin: { role: "destination" },
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF, UserRole.MCP_OFF],
  options: { formOptions: { autoSubmit: true, persistForm: false } },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "company",
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      dateFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "balances.from",
        includeInCacheKey: true,
        schema: accountingDateSchema.optional(),
      }),
      dateTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "balances.to",
        includeInCacheKey: true,
        schema: accountingDateSchema.optional(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid().optional(),
        hidden: true,
      }),
      from: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.from",
        schema: z.iso.date(),
      }),
      to: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.to",
        schema: z.iso.date(),
      }),
      feeds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.feeds",
        schema: z.array(
          z.object({
            feedId: z.uuid(),
            accountId: z.uuid().optional(),
            name: z.string(),
            ledgerLabel: z.string(),
            currency: z.string().nullable(),
            latest: z
              .object({
                day: z.iso.date(),
                amount,
                currency: z.string(),
                type: z.enum(bankBalanceTypes),
              })
              .nullable(),
            periods: z.array(period),
            total: period.nullable(),
          }),
        ),
      }),
    },
  }),
  errorTypes: bankErrorTypes,
  successTypes: {
    title: "balances.title",
    description: "balances.description",
  },
  examples: {
    requests: {
      default: { companyId: "00000000-0000-4000-8000-000000000001" },
    },
    responses: {
      default: {
        from: "2026-11-11",
        to: "2026-12-11",
        feeds: [
          {
            feedId: "00000000-0000-4000-8000-000000000002",
            name: "Checking account",
            ledgerLabel: "1210 · Bank",
            currency: "EUR",
            latest: {
              day: "2026-12-11",
              amount: "1520.0000",
              currency: "EUR",
              type: "ITBD",
            },
            periods: [
              {
                after: "2026-12-10",
                through: "2026-12-11",
                openingBalance: "1600.0000",
                closingBalance: "1520.0000",
                bankChange: "-80.0000",
                ledgerChange: "-50.0000",
                privateSum: "-30.0000",
                privateCount: 2,
                openLines: "0.0000",
                pendingReview: "0.0000",
                difference: "0.0000",
              },
            ],
            total: null,
          },
        ],
      },
    },
  },
});

export type BankBalanceCheckInput = typeof GET.types.RequestOutput;
export type BankBalanceCheckOutput = typeof GET.types.ResponseOutput;
export default { GET };
