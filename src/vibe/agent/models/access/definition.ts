import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { AUDIENCE_ROLES } from "next-vibe/identity/roles/audience";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";
import {
  APPROVAL_KINDS,
  DEFAULT_MODEL_KINDS,
  type InstallationModels,
} from "./rules";

const ApprovedModelsWidget = lazyWidget(() =>
  import("./widget").then(({ ApprovedModels }) => ({
    default: ApprovedModels,
  })),
);

const rolesSchema = z.array(z.enum(AUDIENCE_ROLES));
const revisionSchema = z.union([z.uuid(), z.literal("initial")]);

const state = {
  restricted: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "scope.selected",
    schema: z.boolean(),
  }),
  models: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.title",
    schema: z.array(
      z.object({
        /** Decided together: a voice engine, a model with two ids. */
        ids: z.array(z.string()).min(1),
        name: z.string(),
        maker: z.string(),
        kind: z.enum(APPROVAL_KINDS),
        /** Runs on a server of this installation. Such models come first. */
        ownServer: z.boolean(),
        /** Connected providers that run it. Empty: no key for any. */
        providers: z.array(z.string()),
        /** Null: not approved. Empty: everybody. */
        roles: rolesSchema.nullable(),
      }),
    ),
  }),
  currentDefaults: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "defaults.title",
    schema: z.array(
      z.object({
        kind: z.enum(DEFAULT_MODEL_KINDS),
        /** Null: nobody chose one here. */
        modelId: z.string().nullable(),
        /** What answers now where a person chose nothing. */
        running: z.object({ id: z.string(), name: z.string() }).nullable(),
      }),
    ),
  }),
  audiences: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "list.everyone",
    schema: rolesSchema,
  }),
  revision: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "revision",
    schema: revisionSchema,
  }),
};

const base = {
  scopedTranslation,
  path: ["vibe", "agent", "models", "access"],
  category: "ai",
  subCategory: "Tools",
  icon: "shield",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  successTypes: { title: "title", description: "saved" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.invalid",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.adminsOnly",
      description: "errors.adminsOnly",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.adminsOnly",
      description: "errors.adminsOnly",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.invalid",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.failed",
      description: "errors.failed",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "unsaved",
      description: "unsaved",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.changed",
      description: "errors.changed",
    },
  },
} as const;

const example = {
  restricted: true,
  models: [
    {
      ids: ["own-model-1"],
      name: "Qwen 3.6 27B",
      maker: "",
      kind: "chat" as const,
      ownServer: true,
      providers: ["Town hall server"],
      roles: [],
    },
    {
      ids: ["claude-sonnet-5.6"],
      name: "Claude Sonnet 5.6",
      maker: "Anthropic",
      kind: "chat" as const,
      ownServer: false,
      providers: ["OpenRouter"],
      roles: [UserPermissionRole.ADMIN],
    },
  ],
  currentDefaults: [
    {
      kind: "chat" as const,
      modelId: "own-model-1",
      running: { id: "own-model-1", name: "Qwen 3.6 27B" },
    },
  ],
  audiences: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
  revision: "initial" as const,
};

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: ["approved-models"],
  title: "title",
  titleShort: "title",
  description: "description",
  fields: customWidgetObject({
    render: ApprovedModelsWidget,
    usage: { response: true },
    children: state,
  }),
  examples: { responses: { default: example } },
});

const { PATCH } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  aliases: ["approved-models-save"],
  title: "save.title",
  titleShort: "save.title",
  description: "save.description",
  fields: customWidgetObject({
    render: ApprovedModelsWidget,
    usage: { request: "data", response: true },
    children: {
      ...state,
      onlyApproved: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "scope.selected",
        description: "save.onlyApproved",
        schema: z.boolean().optional(),
      }),
      approved: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "list.title",
        description: "save.approved",
        schema: z
          .array(
            z.object({ id: z.string().min(1), roles: rolesSchema.default([]) }),
          )
          .max(3000)
          .optional(),
      }),
      defaults: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "defaults.title",
        description: "save.defaults",
        schema: z
          .partialRecord(z.enum(DEFAULT_MODEL_KINDS), z.string().nullable())
          .optional(),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "revision",
        description: "save.expectedRevision",
        schema: revisionSchema.optional(),
      }),
      decisions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.custom<InstallationModels>(),
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        onlyApproved: true,
        approved: [{ id: "own-model-1", roles: [] }],
        defaults: { chat: "own-model-1" },
      },
    },
    responses: {
      default: {
        ...example,
        decisions: {
          approved: { "own-model-1": [] },
          defaults: { chat: "own-model-1" },
          own: [],
        },
      },
    },
  },
});

export type ApprovedModelsResponse = typeof GET.types.ResponseOutput;
export type ApprovedModelsSaveRequest = typeof PATCH.types.RequestOutput;
export type ApprovedModelsSaveResponse = typeof PATCH.types.ResponseOutput;
export default { GET, PATCH };
