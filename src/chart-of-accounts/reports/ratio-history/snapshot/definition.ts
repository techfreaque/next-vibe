/**
 * Save the ratios of complete periods, so later comparisons show what was
 * reported then and what changed since.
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
  EXAMPLE_COMPANY_ID,
  periodKindSchema,
  ratioHistoryErrorTypes,
  ratioHistoryRoles,
} from "../definition-shared";
import { RatioPeriodKind, RatioPeriodKindOptions } from "../enum";
import { scopedTranslation } from "../i18n";

const SnapshotWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RatioSnapshotWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "reports", "ratio-history", "snapshot"],
  aliases: ["ratio-history-snapshot"],
  allowedRoles: ratioHistoryRoles,
  title: "snapshot.title" as const,
  titleShort: "snapshot.titleShort" as const,
  description: "snapshot.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "save" as const,
  tags: ["tags.ratios" as const, "tags.reports" as const],
  ui: { kind: "action", job: "close-month", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, historyDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(historyDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: SnapshotWidgetLazy,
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
      periodKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.periodKind" as const,
        options: RatioPeriodKindOptions,
        schema: periodKindSchema.default(RatioPeriodKind.YEAR),
      }),
      periods: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.periods" as const,
        description: "fields.periodsHint" as const,
        schema: z.number().int().min(2).max(12).default(5),
      }),
      overwrite: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.overwrite" as const,
        description: "fields.overwriteHint" as const,
        schema: z.boolean().default(false),
      }),

      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.array(z.string()),
      }),
      kept: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.kept" as const,
        schema: z.array(z.string()),
      }),
      formulaVersion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.formulaVersion" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: ratioHistoryErrorTypes,
  successTypes: {
    title: "snapshot.success" as const,
    description: "snapshot.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        periodKind: RatioPeriodKind.YEAR,
        periods: 3,
        overwrite: false,
      },
    },
    responses: {
      default: { saved: ["2025"], kept: ["2024"], formulaVersion: "fa-1" },
    },
  },
});

export type RatioSnapshotRequest = typeof POST.types.RequestOutput;
export type RatioSnapshotResponse = typeof POST.types.ResponseOutput;

export default { POST };
