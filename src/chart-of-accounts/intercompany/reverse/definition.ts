/**
 * Reverse an intercompany posting: both companies get a reversal entry in
 * one transaction. Single-sided reversal in the journal is blocked.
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
  EXAMPLE_TRANSACTION_ID,
  INTERCOMPANY_REVERSE_ALIAS,
  intercompanyErrorTypes,
  intercompanyRoles,
  isoDateSchema,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const ReverseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.IntercompanyReverseWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "intercompany", "reverse"],
  aliases: [INTERCOMPANY_REVERSE_ALIAS],
  allowedRoles: intercompanyRoles,
  title: "reverse.title" as const,
  titleShort: "reverse.titleShort" as const,
  description: "reverse.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "rotate-ccw" as const,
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
    render: ReverseWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      transactionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.transactionId" as const,
        schema: z.uuid(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.date" as const,
        description: "reverse.dateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: isoDateSchema.optional(),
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
    title: "reverse.success" as const,
    description: "reverse.description" as const,
  },
  examples: {
    requests: { default: { transactionId: EXAMPLE_TRANSACTION_ID } },
    responses: {
      default: {
        companyEntryNumber: "JE-2026-0043",
        partnerEntryNumber: "JE-2026-0018",
      },
    },
  },
});

export type IntercompanyReverseRequest = typeof POST.types.RequestOutput;
export type IntercompanyReverseResponse = typeof POST.types.ResponseOutput;

export default { POST };
