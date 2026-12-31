import { z } from "zod";

import { UserRole } from "../../identity/roles/enum";
import { lazyWidget } from "../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "../../unified-ui/_shared/utils-i18n";
import { createEndpoint } from "../definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../definition/enums";
import { installationModuleIds } from "./catalog";
import { scopedTranslation } from "./i18n";

/** One screen for all of it: Settings, Apps. */
const List = lazyWidget(() =>
  import("../../help-tool/apps/widget").then(({ AppsWidget }) => ({
    default: AppsWidget,
  })),
);
const Change = lazyWidget(() =>
  import("./widget").then(({ ModuleChange }) => ({ default: ModuleChange })),
);

const moduleId = z.enum(installationModuleIds);
const revisionToken = z.union([z.uuid(), z.literal("initial")]);
const settingsFields = {
  available: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "title",
    schema: z.array(moduleId),
  }),
  enabled: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enabled",
    schema: z.array(moduleId),
  }),
  setupSelection: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enabled",
    schema: z.array(moduleId),
  }),
  revision: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "preview",
    schema: revisionToken,
  }),
  locked: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "locked",
    schema: z.boolean(),
  }),
};

const unavailable = {
  title: "unavailable",
  description: "unavailable",
} as const;
const changed = { title: "changed", description: "changed" } as const;
const review = { title: "reviewFirst", description: "reviewFirst" } as const;
const base = {
  scopedTranslation,
  path: ["vibe", "core", "installation-modules"],
  category: "devTools",
  subCategory: "settingsEnv",
  icon: "settings",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  successTypes: { title: "title", description: "description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: review,
    [EndpointErrorTypes.NETWORK_ERROR]: unavailable,
    [EndpointErrorTypes.UNAUTHORIZED]: unavailable,
    [EndpointErrorTypes.FORBIDDEN]: unavailable,
    [EndpointErrorTypes.NOT_FOUND]: unavailable,
    [EndpointErrorTypes.SERVER_ERROR]: unavailable,
    [EndpointErrorTypes.UNKNOWN_ERROR]: unavailable,
    [EndpointErrorTypes.UNSAVED_CHANGES]: review,
    [EndpointErrorTypes.CONFLICT]: changed,
  },
} as const;

const settingsExample = {
  available: installationModuleIds,
  enabled: installationModuleIds,
  setupSelection: installationModuleIds,
  revision: "initial" as const,
  locked: false,
};

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: ["modules"],
  title: "title",
  titleShort: "title",
  description: "description",
  navigation: { web: false },
  fields: customWidgetObject({
    render: List,
    usage: { response: true },
    children: settingsFields,
  }),
  examples: { responses: { default: settingsExample } },
});

const { PATCH } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  aliases: ["module-change"],
  cli: { firstCliArgKey: "moduleId" },
  title: "change",
  titleShort: "change",
  description: "reviewFirst",
  fields: customWidgetObject({
    render: Change,
    usage: { request: "data", response: true },
    children: {
      ...settingsFields,
      moduleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "title",
        schema: moduleId,
      }),
      enable: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "enabled",
        schema: z.boolean(),
      }),
      apply: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "apply",
        schema: z.boolean().default(false),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "preview",
        schema: revisionToken.optional(),
      }),
      affected: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "reviewFirst",
        schema: z.array(moduleId),
      }),
      applied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "apply",
        schema: z.boolean(),
      }),
    },
  }),
  examples: {
    requests: {
      default: { moduleId: "projects", enable: false, apply: false },
    },
    responses: {
      default: { ...settingsExample, affected: [], applied: false },
    },
  },
});

const { POST } = createEndpoint({
  ...base,
  method: Methods.POST,
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  title: "title",
  titleShort: "title",
  description: "description",
  fields: customWidgetObject({
    render: List,
    usage: { request: "data", response: true },
    children: {
      ...settingsFields,
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "preview",
        schema: revisionToken,
      }),
      selection: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "enabled",
        schema: z.array(moduleId).optional(),
      }),
    },
  }),
  examples: {
    requests: { default: { expectedRevision: "initial" } },
    responses: { default: settingsExample },
  },
});

const endpoints = { GET, PATCH, POST };
export default endpoints;
