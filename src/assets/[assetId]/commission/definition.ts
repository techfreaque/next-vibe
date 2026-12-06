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
  assetAmountSchema,
  assetDateSchema,
  assetIdSchema,
  usefulLifeSchema,
} from "../../schema";

const widget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCommissionWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "[assetId]", "commission"],
  aliases: ["assets-commission"],
  allowedRoles: assetRoles,
  title: "commission.title",
  titleShort: "commission.title",
  description: "commission.description",
  icon: "calendar",
  category: "assets",
  tags: ["list.title", "book.title"],
  ui: { kind: "action", recordOf: "fixed-asset", scope: "company" },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      companyId: assetCompanyField(assetIdSchema),
      assetId: assetIdField,
      revision: revisionField,
      commissionedOn: assetTextInput(
        "fields.commissionedOn",
        assetDateSchema,
        "format.date",
      ),
      depreciationStartOn: assetTextInput(
        "fields.depreciationStartOn",
        assetDateSchema,
        "format.date",
      ),
      usefulLifeMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.usefulLifeMonths",
        schema: usefulLifeSchema,
      }),
      residualValue: assetTextInput(
        "fields.residualValue",
        assetAmountSchema,
        "format.amount",
      ),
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
  successTypes: { title: "feedback.done", description: "commission.title" },
  examples: {
    urlPathParams: { default: { assetId: exampleAssetId } },
    requests: {
      default: {
        companyId: exampleCompanyId,
        revision: 1,
        commissionedOn: "2026-01-05",
        depreciationStartOn: "2026-01-05",
        usefulLifeMonths: 36,
        residualValue: "100.00",
      },
    },
    responses: { default: { id: exampleAssetId } },
  },
});

export type AssetCommissionRequest = typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
