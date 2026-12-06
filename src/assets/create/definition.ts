import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import {
  acquisitionFields,
  assetCompanyField,
  assetErrorTypes,
  assetRoles,
  assetWriteResult,
  assignmentFields,
  exampleAcquisition,
  exampleAssetId,
  exampleCompanyId,
} from "../endpoint-fields";
import { scopedTranslation } from "../i18n";
import { assetIdSchema } from "../schema";

const widget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "create"],
  aliases: ["assets-create"],
  allowedRoles: assetRoles,
  title: "create.title",
  titleShort: "create.title",
  description: "create.description",
  icon: "plus",
  category: "assets",
  tags: ["list.title"],
  ui: { kind: "action", recordOf: "fixed-asset", scope: "company" },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      companyId: assetCompanyField(assetIdSchema),
      ...assignmentFields,
      ...acquisitionFields,
      id: assetWriteResult,
    },
  }),
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, requestData }) => {
        const { refreshAssetViews } = await import("../cache");
        await refreshAssetViews(logger, requestData.companyId);
      },
    },
  },
  errorTypes: assetErrorTypes,
  successTypes: { title: "feedback.done", description: "create.title" },
  examples: {
    requests: {
      default: { companyId: exampleCompanyId, ...exampleAcquisition },
    },
    responses: { default: { id: exampleAssetId } },
  },
});

export type AssetCreateRequest = typeof POST.types.RequestOutput;

const definitions = { POST } as const;
export default definitions;
