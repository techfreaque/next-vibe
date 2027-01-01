import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import type { InstallationModels } from "../../models/access/rules";
import { providerChangeRoles, providerRoles } from "../shared";
import { scopedTranslation } from "./i18n";
import { ownServerModelInputSchema, ownServerSchema } from "./schema";
import { ownServerErrorTypes } from "./shared";

const OwnServersWidget = lazyWidget(() =>
  import("./widget").then(({ OwnServers }) => ({ default: OwnServers })),
);
const OwnServerFormWidget = lazyWidget(() =>
  import("./widget").then(({ OwnServerForm }) => ({ default: OwnServerForm })),
);
const OwnServerRemoveWidget = lazyWidget(() =>
  import("./widget").then(({ OwnServerRemove }) => ({
    default: OwnServerRemove,
  })),
);

/** Every list that shows servers or their models takes the change over. */
async function applyModels(
  decisions: InstallationModels,
  logger: EndpointLogger,
): Promise<void> {
  const [{ apiClient }, providers, access, state] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("../definition"),
    import("../../models/access/definition"),
    import("../../availability/env-availability-state"),
  ]);
  state.agentAvailabilityStore.setState({ savedModels: decisions });
  await Promise.all([
    apiClient.refetchEndpointVariants(GET, logger),
    apiClient.refetchEndpointVariants(providers.default.GET, logger),
    apiClient.refetchEndpointVariants(access.default.GET, logger),
  ]);
}

const base = {
  scopedTranslation,
  path: ["vibe", "agent", "ai-providers", "own-servers"],
  category: "ai",
  subCategory: "Tools",
  tags: ["title"],
  allowedRoles: providerRoles,
  errorTypes: ownServerErrorTypes,
} as const;

const exampleServer = {
  id: "5f0c7a52-6f0e-4d2b-8a55-0c1b1f7f3a10",
  name: "Server in the basement",
  baseUrl: "http://192.0.2.10:8000/v1",
  hasKey: false,
  models: [
    {
      id: "own-model-1",
      remoteId: "Qwen/Qwen3.6-27B",
      name: "Qwen 3.6 27B",
      contextWindow: 128_000,
      usesTools: true,
      readsImages: true,
      inputCost: 0,
      outputCost: 0,
    },
  ],
};

const servers = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "title",
  schema: z.array(ownServerSchema),
});

const decisions = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "models",
  schema: z.custom<InstallationModels>(),
});
const exampleDecisions = { approved: null, defaults: {}, own: [] };

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: ["own-ai-servers"],
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "server",
  successTypes: { title: "title", description: "description" },
  fields: customWidgetObject({
    render: OwnServersWidget,
    usage: { response: true },
    children: { servers },
  }),
  examples: { responses: { default: { servers: [exampleServer] } } },
});

const { POST } = createEndpoint({
  ...base,
  method: Methods.POST,
  allowedRoles: providerChangeRoles,
  aliases: ["own-ai-server-save"],
  title: "save.title",
  titleShort: "add",
  description: "save.description",
  icon: "server",
  successTypes: { title: "save.title", description: "save.done" },
  // Each new model answers a test question, and large ones load first.
  streamTimeoutMs: 300_000,
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ responseData, logger }) =>
        applyModels(responseData.decisions, logger),
    },
  },
  fields: customWidgetObject({
    render: OwnServerFormWidget,
    usage: { request: "data", response: true },
    children: {
      serverId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "id",
        description: "save.editDescription",
        schema: z.uuid().optional(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name",
        description: "fields.nameHint",
        schema: z.string().trim().min(1).max(60),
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
      models: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "models",
        description: "fields.models",
        schema: z.array(ownServerModelInputSchema).min(1).max(20),
      }),
      server: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "id",
        schema: ownServerSchema,
      }),
      decisions,
    },
  }),
  examples: {
    requests: {
      default: {
        name: "Server in the basement",
        baseUrl: "http://192.0.2.10:8000/v1",
        models: [{ remoteId: "Qwen/Qwen3.6-27B", name: "Qwen 3.6 27B" }],
      },
    },
    responses: {
      default: { server: exampleServer, decisions: exampleDecisions },
    },
  },
});

const { DELETE } = createEndpoint({
  ...base,
  method: Methods.DELETE,
  allowedRoles: providerChangeRoles,
  aliases: ["own-ai-server-remove"],
  title: "remove.title",
  titleShort: "remove.submit",
  description: "remove.description",
  icon: "trash",
  successTypes: { title: "remove.title", description: "remove.done" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ responseData, logger }) =>
        applyModels(responseData.decisions, logger),
    },
  },
  fields: customWidgetObject({
    render: OwnServerRemoveWidget,
    usage: { request: "data", response: true },
    children: {
      serverId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "id",
        description: "remove.description",
        schema: z.uuid(),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "remove.done",
        schema: z.boolean(),
      }),
      decisions,
    },
  }),
  examples: {
    requests: { default: { serverId: exampleServer.id } },
    responses: { default: { removed: true, decisions: exampleDecisions } },
  },
});

export type OwnServersResponse = typeof GET.types.ResponseOutput;
export type OwnServerSaveRequest = typeof POST.types.RequestOutput;
export type OwnServerSaveResponse = typeof POST.types.ResponseOutput;
export type OwnServerRemoveResponse = typeof DELETE.types.ResponseOutput;
export default { GET, POST, DELETE };
