/**
 * Save the company's SEPA creditor identifier.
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
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COMPANY_ID,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const SettingsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitSettingsWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "direct-debit", "settings"],
  aliases: ["direct-debit-settings"],
  allowedRoles: directDebitRoles,
  title: "settings.title" as const,
  titleShort: "settings.titleShort" as const,
  description: "settings.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "settings" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "action", job: "get-paid", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, overview] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(overview.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: SettingsWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      creditorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.creditorId" as const,
        description: "fields.creditorIdHint" as const,
        placeholder: "fields.creditorIdPlaceholder" as const,
        schema: z.string().trim().min(8).max(40),
      }),

      creditorIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditorId" as const,
        schema: z.string(),
      }),
      creditorIban: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditorIban" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "settings.success" as const,
    description: "settings.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        creditorId: "DE98ZZZ09999999999",
      },
    },
    responses: {
      default: {
        creditorIdOut: "DE98ZZZ09999999999",
        creditorIban: "DE89370400440532013000",
      },
    },
  },
});

export type DirectDebitSettingsRequest = typeof POST.types.RequestOutput;
export type DirectDebitSettingsResponse = typeof POST.types.ResponseOutput;

export default { POST };
