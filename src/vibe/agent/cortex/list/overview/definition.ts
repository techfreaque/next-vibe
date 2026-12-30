/**
 * Cortex Overview Definition
 * What the assistant knows about a person, by topic, and the files used last:
 * the start of the workspace in one request.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  SenseDashboardWidgetLazy,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CORTEX_COLLECTION } from "../../constants";
import { CortexProtectionMode, CortexProtectionModeDB } from "../../enum";
import { lastChangeSchema } from "../../revisions/constants";
import { scopedTranslation } from "../i18n";

export const overviewFileSchema = z.object({
  path: z.string(),
  // The name as it is spelled in the file, where that says more than the path.
  title: z.string().optional(),
  excerpt: z.string(),
  updatedAt: dateSchema,
  lastChange: lastChangeSchema.optional(),
  protectionMode: z.enum(CortexProtectionModeDB),
  pinned: z.boolean(),
});

const dashboard = dashboardFields(scopedTranslation, {
  period: "overview.title",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "cortex", "list", "overview"],
  ui: { kind: "dashboard", scope: "self" },
  options: { accountCollection: CORTEX_COLLECTION },
  // An assistant has the same in its prompt and in cortex-tree.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
  ] as const,
  title: "overview.title" as const,
  titleShort: "overview.title" as const,
  description: "overview.description" as const,
  icon: "brain",
  category: "cortex",
  tags: ["get.tags.cortex" as const],

  fields: customWidgetObject({
    render: SenseDashboardWidgetLazy,
    noFormElement: true,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "overview.title",
        figures: "overview.title",
      }),
      topicCounts: senseFigureField(scopedTranslation, "records", {
        label: "overview.topics",
      }),
      documentCount: senseFigureField(scopedTranslation, "scalar", {
        label: "overview.documents",
      }),
      recentDocuments: senseFigureField(scopedTranslation, "records", {
        label: "overview.recent",
      }),
      guardedPaths: senseFigureField(scopedTranslation, "records", {
        label: "overview.guarded",
      }),
      topics: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.topics" as const,
        schema: z.array(
          z.object({
            path: z.string(),
            total: z.number().int(),
            // The newest ones.
            files: z.array(overviewFileSchema),
          }),
        ),
      }),
      recent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.recent" as const,
        schema: z.array(overviewFileSchema),
      }),
      // Files and folders an assistant may not change, or only after asking.
      guarded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.guarded" as const,
        schema: z.array(
          z.object({
            path: z.string(),
            isFolder: z.boolean(),
            protectionMode: z.enum(CortexProtectionModeDB),
          }),
        ),
      }),
      documents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.documents" as const,
        schema: z.number().int(),
      }),
      // The search box finds a name in here while somebody types.
      paths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overview.paths" as const,
        schema: z.array(
          z.object({ path: z.string(), title: z.string().optional() }),
        ),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: { default: {} },
    responses: {
      default: {
        topics: [
          {
            path: "/memories/identity",
            total: 1,
            files: [
              {
                path: "/memories/identity/name.md",
                excerpt: "Anna, lives in Graz.",
                updatedAt: "2026-04-17T14:30:00Z",
                protectionMode: CortexProtectionMode.NONE,
                pinned: false,
              },
            ],
          },
        ],
        recent: [],
        guarded: [],
        documents: 12,
        paths: [{ path: "/memories/identity/name.md" }],
      },
    },
  },
});

export type CortexOverviewResponseOutput = typeof GET.types.ResponseOutput;
export type CortexOverviewRequestOutput = typeof GET.types.RequestOutput;
export type CortexOverviewFile = z.output<typeof overviewFileSchema>;

const definitions = { GET };
export default definitions;
