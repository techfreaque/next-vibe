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

import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COUNT_ID,
  registerErrorTypes,
  registerRoles,
} from "../../../definition-shared";
import { scopedTranslation } from "../../../i18n";

const AssetCountApproveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountApproveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "counts", "[countId]", "approve"],
  aliases: ["assets-count-approve"],
  allowedRoles: registerRoles,
  title: "counts.approve.title" as const,
  titleShort: "counts.approve.titleShort" as const,
  description: "counts.approve.description" as const,
  category: "assets",
  icon: "check-circle" as const,
  tags: ["tags.assets" as const, "tags.counts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, detailDef, listDef, transfersDef] =
          await Promise.all([
            import("next-vibe/unified-ui/hooks/store"),
            import("../definition"),
            import("../../list/definition"),
            import("../../../transfers/list/definition"),
          ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(transfersDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetCountApproveWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      countId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.countNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      approvalNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.approvalNote" as const,
        schema: z.string().trim().max(1000).optional(),
      }),

      movedApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.moved" as const,
        schema: z.number().int().nonnegative(),
      }),
      movedSkipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.number().int().nonnegative(),
      }),
      damaged: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.damaged" as const,
        schema: z.number().int().nonnegative(),
      }),
      unregistered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unregistered" as const,
        schema: z.number().int().nonnegative(),
      }),
      missingAssets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.missing" as const,
        schema: z.array(
          z.object({
            assetId: z.uuid(),
            inventoryNumber: z.string(),
            name: z.string(),
          }),
        ),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.approve.success" as const,
    description: "counts.approve.description" as const,
  },
  examples: {
    urlPathParams: { default: { countId: EXAMPLE_COUNT_ID } },
    requests: { default: { approvalNote: "Year-end count 2026" } },
    responses: {
      default: {
        movedApplied: 1,
        movedSkipped: 0,
        damaged: 0,
        unregistered: 1,
        missingAssets: [
          {
            assetId: EXAMPLE_ASSET_ID,
            inventoryNumber: "FA-001",
            name: "Workshop drill",
          },
        ],
      },
    },
  },
});

export type AssetCountApproveRequest = typeof POST.types.RequestOutput;
export type AssetCountApproveResponse = typeof POST.types.ResponseOutput;

export default { POST };
