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

import { providerChangeRoles } from "../../shared";
import { scopedTranslation } from "../i18n";
import { ownServerErrorTypes } from "../shared";

const OwnServerTestWidget = lazyWidget(() =>
  import("../widget").then(({ OwnServerTest }) => ({
    default: OwnServerTest,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-providers", "own-servers", "test"],
  aliases: ["own-ai-server-test"],
  title: "test.title",
  titleShort: "test.submit",
  description: "test.description",
  category: "ai",
  subCategory: "Tools",
  icon: "server",
  tags: ["title"],
  allowedRoles: providerChangeRoles,
  errorTypes: ownServerErrorTypes,
  successTypes: { title: "test.title", description: "test.works" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: OwnServerTestWidget,
    usage: { request: "data", response: true },
    children: {
      serverId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "id",
        description: "fields.apiKeyKeep",
        schema: z.uuid().optional(),
      }),
      baseUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.baseUrl",
        description: "fields.baseUrlHint",
        schema: z.string().trim().min(1).max(500),
      }),
      apiKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.PASSWORD,
        label: "fields.apiKey",
        description: "fields.apiKeyHint",
        schema: z.string().trim().max(4000).optional(),
      }),
      address: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.baseUrl",
        schema: z.string(),
      }),
      offered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "models",
        schema: z.array(
          z.object({ remoteId: z.string(), contextWindow: z.number() }),
        ),
      }),
    },
  }),
  examples: {
    requests: { default: { baseUrl: "http://192.0.2.10:8000/v1" } },
    responses: {
      default: {
        address: "http://192.0.2.10:8000/v1",
        offered: [{ remoteId: "Qwen/Qwen3.6-27B", contextWindow: 128_000 }],
      },
    },
  },
});

export type OwnServerTestRequest = typeof POST.types.RequestOutput;
export type OwnServerTestResponse = typeof POST.types.ResponseOutput;
export default { POST };
