/**
 * Mirrored intercompany posting: one call books both companies at once.
 * This company: Dr due from partner / Cr its counter account. Partner:
 * Dr its counter account / Cr due to this company. Both entries are posted
 * in one transaction, or neither is.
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
  accountPickerEndpoint,
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_OFFSET_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_TRANSACTION_ID,
  INTERCOMPANY_POST_ALIAS,
  intercompanyErrorTypes,
  intercompanyRoles,
  isoDateSchema,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const PostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.IntercompanyPostWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "intercompany", "post"],
  aliases: [INTERCOMPANY_POST_ALIAS],
  allowedRoles: intercompanyRoles,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "network" as const,
  tags: ["tags.intercompany" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshIntercompany } = await import("../refresh");
        await refreshIntercompany(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: PostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        description: "post.companyHint" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      partnerCompanyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerCompanyId" as const,
        description: "post.partnerHint" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.date" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: isoDateSchema,
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount" as const,
        description: "post.amountHint" as const,
        schema: z.number().positive().max(999_999_999_999),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        description: "post.currencyHint" as const,
        schema: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{3}$/u)
          .transform((value) => value.toUpperCase())
          .optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        description: "post.descriptionHint" as const,
        schema: z.string().trim().min(2).max(300),
      }),
      offsetAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.offsetAccountId" as const,
        description: "post.offsetHint" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),
      partnerOffsetAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerOffsetAccountId" as const,
        description: "post.partnerOffsetHint" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),

      transactionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.transactionId" as const,
        schema: z.uuid(),
      }),
      companyEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.companyEntry" as const,
        schema: z.string(),
      }),
      partnerEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.partnerEntry" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: intercompanyErrorTypes,
  successTypes: {
    title: "post.success" as const,
    description: "post.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        partnerCompanyId: EXAMPLE_PARTNER_ID,
        date: "2026-12-11",
        amount: 1200,
        description: "Management fee December",
        offsetAccountId: EXAMPLE_OFFSET_ID,
        partnerOffsetAccountId: EXAMPLE_OFFSET_ID,
      },
    },
    responses: {
      default: {
        transactionId: EXAMPLE_TRANSACTION_ID,
        companyEntryNumber: "JE-2026-0042",
        partnerEntryNumber: "JE-2026-0017",
      },
    },
  },
});

export type IntercompanyPostRequest = typeof POST.types.RequestOutput;
export type IntercompanyPostResponse = typeof POST.types.ResponseOutput;

export default { POST };
