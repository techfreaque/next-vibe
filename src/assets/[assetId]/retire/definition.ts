import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";

import {
  assetCompanyField,
  assetErrorTypes,
  assetIdField,
  assetRoles,
  assetTextInput,
  assetWriteResult,
  exampleAssetId,
  exampleCompanyId,
  revisionField,
} from "../../endpoint-fields";
import { scopedTranslation } from "../../i18n";
import {
  assetDateSchema,
  assetIdSchema,
  retirementReasonSchema,
} from "../../schema";

const widget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetRetireWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "[assetId]", "retire"],
  aliases: ["assets-retire"],
  allowedRoles: assetRoles,
  title: "retire.title",
  titleShort: "retire.title",
  description: "retire.description",
  icon: "archive",
  category: "assets",
  tags: ["list.title"],
  ui: { kind: "action", recordOf: "fixed-asset", scope: "company" },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      companyId: assetCompanyField(assetIdSchema),
      assetId: assetIdField,
      revision: revisionField,
      retiredOn: assetTextInput(
        "fields.retiredOn",
        assetDateSchema,
        "format.date",
      ),
      retirementReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.retirementReason",
        schema: retirementReasonSchema,
      }),
      id: assetWriteResult,
    },
  }),
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, requestData, pathParams }) => {
        const { refreshAssetViews } = await import("../../cache");
        await refreshAssetViews(
          logger,
          requestData.companyId,
          pathParams.assetId,
        );
      },
    },
  },
  errorTypes: assetErrorTypes,
  successTypes: { title: "feedback.done", description: "retire.title" },
  examples: {
    urlPathParams: { default: { assetId: exampleAssetId } },
    requests: {
      default: {
        companyId: exampleCompanyId,
        revision: 2,
        retiredOn: "2026-06-30",
        retirementReason: "Sold",
      },
    },
    responses: { default: { id: exampleAssetId } },
  },
});

export type AssetRetireRequest = typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
