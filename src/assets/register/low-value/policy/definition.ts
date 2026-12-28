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

import { acquisitionCostSchema, assetCurrencySchema } from "../../../schema";
import {
  EXAMPLE_COMPANY_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const LowValuePolicyWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LowValuePolicyWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "low-value", "policy"],
  aliases: ["assets-low-value-policy"],
  allowedRoles: registerRoles,
  title: "lowValue.policy.title" as const,
  titleShort: "lowValue.policy.titleShort" as const,
  description: "lowValue.policy.description" as const,
  category: "assets",
  icon: "sliders" as const,
  tags: ["tags.assets" as const, "tags.lowValue" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: LowValuePolicyWidgetLazy,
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
      threshold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.threshold" as const,
        description: "fields.thresholdHelp" as const,
        schema: acquisitionCostSchema,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        schema: assetCurrencySchema,
      }),

      savedThreshold: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.threshold" as const,
        schema: z.string(),
      }),
      savedCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "lowValue.policy.success" as const,
    description: "lowValue.policy.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        threshold: "1700",
        currency: "EUR",
      },
    },
    responses: {
      default: { savedThreshold: "1700.0000", savedCurrency: "EUR" },
    },
  },
});

export type LowValuePolicyRequest = typeof POST.types.RequestOutput;
export type LowValuePolicyResponse = typeof POST.types.ResponseOutput;

export default { POST };
