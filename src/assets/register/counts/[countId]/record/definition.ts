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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { assignmentSchema } from "../../../../schema";
import {
  EXAMPLE_COUNT_ID,
  EXAMPLE_LINE_ID,
  registerErrorTypes,
  registerRoles,
} from "../../../definition-shared";
import {
  AssetCountRecordableDB,
  AssetCountResult,
  AssetCountResultOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";

const AssetCountRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountRecordWidget })),
);

export const RecordResultDB = [
  ...AssetCountRecordableDB,
  AssetCountResult.UNREGISTERED,
] as const;

const recordResultOptions = AssetCountResultOptions.filter(
  (option) => option.value !== AssetCountResult.PENDING,
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "counts", "[countId]", "record"],
  aliases: ["assets-count-record"],
  allowedRoles: registerRoles,
  title: "counts.record.title" as const,
  titleShort: "counts.record.titleShort" as const,
  description: "counts.record.description" as const,
  category: "assets",
  icon: "check" as const,
  tags: ["tags.assets" as const, "tags.counts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, detailDef, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
          import("../../list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetCountRecordWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      countId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.countNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      lineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.lineId" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      result: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.result" as const,
        options: recordResultOptions,
        schema: z.enum(RecordResultDB),
      }),
      observedLocation: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.observedLocation" as const,
        schema: assignmentSchema.optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        schema: z.string().trim().min(1).max(200).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.note" as const,
        schema: z.string().trim().max(500).optional(),
      }),

      recordedLineId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      pending: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.pending" as const,
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.record.success" as const,
    description: "counts.record.description" as const,
  },
  examples: {
    urlPathParams: { default: { countId: EXAMPLE_COUNT_ID } },
    requests: {
      default: { lineId: EXAMPLE_LINE_ID, result: AssetCountResult.FOUND },
    },
    responses: { default: { recordedLineId: EXAMPLE_LINE_ID, pending: 3 } },
  },
});

export type AssetCountRecordRequest = typeof POST.types.RequestOutput;
export type AssetCountRecordResponse = typeof POST.types.ResponseOutput;

export default { POST };
