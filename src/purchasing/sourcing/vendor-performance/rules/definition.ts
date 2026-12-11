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
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { scoreRulesSchema } from "../../fields";
import { scopedTranslation } from "../../i18n";

const ScoreRulesWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ScoreRulesWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "vendor-performance", "rules"],
  aliases: ["purchasing-vendor-score-rules"],
  allowedRoles: sourcingRoles,
  title: "rules.title" as const,
  titleShort: "rules.titleShort" as const,
  description: "rules.description" as const,
  category: "purchasing",
  icon: "settings" as const,
  tags: ["tags.purchasing" as const, "tags.performance" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, performanceDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(
          performanceDef.default.GET,
          logger,
        );
      },
    },
  },
  fields: customWidgetObject({
    render: ScoreRulesWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      onTimeWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.onTimeWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      fillRateWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fillRateWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      billAccuracyWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.billAccuracyWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      responseWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.responseWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      atRiskBelow: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.atRiskBelow" as const,
        schema: z.number().int().min(0).max(100),
      }),
      watchBelow: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.watchBelow" as const,
        schema: z.number().int().min(0).max(100),
      }),
      quotePriceWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quotePriceWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      quoteLeadTimeWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quoteLeadTimeWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),
      quotePerformanceWeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quotePerformanceWeight" as const,
        schema: z.number().int().min(0).max(100),
      }),

      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rules" as const,
        schema: scoreRulesSchema,
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rules.success" as const,
    description: "rules.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        onTimeWeight: 40,
        fillRateWeight: 30,
        billAccuracyWeight: 20,
        responseWeight: 10,
        atRiskBelow: 60,
        watchBelow: 80,
        quotePriceWeight: 60,
        quoteLeadTimeWeight: 20,
        quotePerformanceWeight: 20,
      },
    },
    responses: {
      default: {
        saved: {
          onTimeWeight: 40,
          fillRateWeight: 30,
          billAccuracyWeight: 20,
          responseWeight: 10,
          atRiskBelow: 60,
          watchBelow: 80,
          quotePriceWeight: 60,
          quoteLeadTimeWeight: 20,
          quotePerformanceWeight: 20,
        },
      },
    },
  },
});

export type ScoreRulesRequest = typeof POST.types.RequestOutput;
export type ScoreRulesResponse = typeof POST.types.ResponseOutput;

export default { POST };
