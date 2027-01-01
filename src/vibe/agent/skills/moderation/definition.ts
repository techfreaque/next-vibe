/**
 * Skill Moderation API Definition
 * GET  /agent/skills/moderation - list skills with reports (admin only)
 * PATCH /agent/skills/moderation - hide or clear reports on a skill (admin only)
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { SharedCollection } from "next-vibe/realtime/core/account-collection";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { SKILL_MODERATION_ALIAS } from "../constants";
import { SkillStatus, SkillStatusDB } from "../enum";
import { scopedTranslation } from "./i18n";

const SkillModerationContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SkillModerationContainer })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "skills", "moderation"],
  aliases: [SKILL_MODERATION_ALIAS],
  allowedRoles: [UserRole.ADMIN] as const,
  options: {
    sharedCollection: SharedCollection.SKILL_MODERATION,
    formOptions: { autoSubmit: true, debounceMs: 0 },
  },

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  icon: "shield",
  category: "ai",
  subCategory: "skillsModeration",
  tags: ["tags.moderation" as const],
  ui: {
    kind: "collection",
    job: "ai-media",
    recordOf: "skill-moderation",
    scope: "platform",
    readError: "widget",
  },

  fields: customWidgetObject({
    render: SkillModerationContainer,
    usage: { request: "data", response: true } as const,
    children: {
      minReports: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.minReports.label" as const,
        includeInCacheKey: true,
        description: "get.fields.minReports.description" as const,
        columns: 4,
        schema: z.number().int().min(0).optional(),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.limit.label" as const,
        includeInCacheKey: true,
        description: "get.fields.limit.description" as const,
        columns: 4,
        schema: z.number().int().min(1).max(200).optional(),
      }),
      offset: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.offset.label" as const,
        includeInCacheKey: true,
        description: "get.fields.offset.description" as const,
        columns: 4,
        schema: z.number().int().min(0).optional(),
      }),

      skills: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          noCard: true,
          usage: { response: true } as const,
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string().uuid(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              size: "base",
              emphasis: "bold",
              schema: z.string(),
            }),
            ownerAuthorId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string().uuid(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.enum(SkillStatusDB).nullable(),
            }),
            reportCount: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              schema: z.number().int().nonnegative(),
            }),
            voteCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.number().int().nonnegative(),
            }),
            trustLevel: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string().nullable(),
            }),
            publishedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string().datetime().nullable(),
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string().datetime(),
            }),
          },
        }),
      }),
      totalCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.number().int().nonnegative(),
      }),

      backButton: backButton(scopedTranslation, {
        label: "get.backButton.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data" },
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
    requests: {
      default: { minReports: 1, limit: 50, offset: 0 },
    },
    responses: {
      default: {
        skills: [
          {
            id: "550e8400-e29b-41d4-a716-446655440000",
            name: "Example Skill",
            ownerAuthorId: "660e8400-e29b-41d4-a716-446655440001",
            status: SkillStatus.PUBLISHED,
            reportCount: 3,
            voteCount: 12,
            trustLevel: null,
            publishedAt: "2026-03-10T10:00:00.000Z",
            updatedAt: "2026-03-15T12:00:00.000Z",
          },
        ],
        totalCount: 1,
      },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["vibe", "agent", "skills", "moderation"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,

  title: "patch.title" as const,
  titleShort: "patch.titleShort" as const,
  description: "patch.description" as const,
  icon: "shield",
  category: "ai",
  subCategory: "skillsModeration",
  tags: ["tags.moderation" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    noCard: true,
    usage: { request: "data", response: true } as const,
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () => (await import("../definition")).default.GET,
        labelField: "name",
        label: "patch.fields.id.label" as const,
        description: "patch.fields.id.description" as const,
        columns: 12,
        schema: z.string(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "patch.fields.action.label" as const,
        description: "patch.fields.action.description" as const,
        options: [
          { value: "hide", label: "patch.actions.hide" as const },
          { value: "clear", label: "patch.actions.clear" as const },
        ],
        columns: 6,
        schema: z.enum(["hide", "clear"]),
      }),

      patchId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().uuid(),
      }),
      patchStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(SkillStatusDB).nullable(),
      }),
      patchReportCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().nonnegative(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "patch.errors.validation.title" as const,
      description: "patch.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "patch.errors.network.title" as const,
      description: "patch.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "patch.errors.unauthorized.title" as const,
      description: "patch.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "patch.errors.forbidden.title" as const,
      description: "patch.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "patch.errors.notFound.title" as const,
      description: "patch.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "patch.errors.server.title" as const,
      description: "patch.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "patch.errors.unknown.title" as const,
      description: "patch.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "patch.errors.unsavedChanges.title" as const,
      description: "patch.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "patch.errors.conflict.title" as const,
      description: "patch.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "patch.success.title" as const,
    description: "patch.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        action: "hide" as const,
      },
    },
    responses: {
      default: {
        patchId: "550e8400-e29b-41d4-a716-446655440000",
        patchStatus: SkillStatus.UNLISTED,
        patchReportCount: 3,
      },
    },
  },
});

export const endpoints = { GET, PATCH };

export type SkillModerationGetResponseOutput = typeof GET.types.ResponseOutput;
export type SkillModerationPatchResponseOutput =
  typeof PATCH.types.ResponseOutput;

export default endpoints;
