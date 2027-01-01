/**
 * Journey Variants API Definition
 * GET/POST/PATCH endpoints for email journey variant registration
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CampaignTypeDB,
  CampaignTypeOptions,
} from "../../../messenger/accounts/enum";
import { CAMPAIGN_JOURNEY_VARIANTS_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
const JourneyVariantsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.JourneyVariantsWidget })),
);

// ── Shared item schema ────────────────────────────────────────────────────────

const variantItemSchema = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.id",
      schema: z.string(),
    }),
    variantKey: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.variantKey",
      schema: z.string(),
    }),
    displayName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.displayName",
      schema: z.string(),
    }),
    description: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.description",
      schema: z.string().nullable(),
    }),
    weight: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.weight",
      schema: z.number(),
    }),
    active: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.active",
      schema: z.boolean(),
    }),
    campaignType: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.campaignType",
      schema: z.string().nullable(),
    }),
    sourceFilePath: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.sourceFilePath",
      schema: z.string().nullable(),
    }),
    senderName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.senderName",
      schema: z.string().nullable(),
    }),
    companyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.companyName",
      schema: z.string().nullable(),
    }),
    companyEmail: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.companyEmail",
      schema: z.string().nullable(),
    }),
    checkErrors: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.checkErrors",
      schema: z.array(z.string()),
    }),
    createdAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.createdAt",
      schema: dateSchema,
    }),
    updatedAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.updatedAt",
      schema: dateSchema,
    }),
  },
});

// ── GET - list all registered variants ───────────────────────────────────────

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "campaigns", "journey-variants"],
  aliases: [CAMPAIGN_JOURNEY_VARIANTS_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "newsletter",
  subCategory: "emailCampaignsJourneys",
  icon: "git-branch",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN],
  defaultWebPinned: [UserRole.ADMIN],

  fields: customWidgetObject({
    render: JourneyVariantsWidget,
    usage: { response: true } as const,
    children: {
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.total",
        schema: z.number(),
      }),
      items: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "get.response.items",
        description: "get.response.items",
        child: variantItemSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: undefined,
    responses: {
      default: {
        total: 0,
        items: [],
      },
    },
  },
});

// ── POST - register a new variant ────────────────────────────────────────────

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "campaigns", "journey-variants"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "newsletter",
  subCategory: "emailCampaignsJourneys",
  icon: "plus",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.title",
    description: "post.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      variantKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.variantKey.label",
        description: "post.fields.variantKey.description",
        columns: 6,
        schema: z
          .string()
          .min(2)
          .max(100)
          .regex(
            /^[A-Z0-9_]+$/,
            "Must be uppercase letters, digits and underscores",
          ),
      }),
      displayName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.displayName.label",
        description: "post.fields.displayName.description",
        columns: 6,
        schema: z.string().min(2).max(100),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.description.label",
        description: "post.fields.description.description",
        columns: 12,
        schema: z.string().max(500).optional(),
      }),
      weight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.weight.label",
        description: "post.fields.weight.description",
        columns: 4,
        schema: z.number().int().min(1).max(100).default(33),
      }),
      campaignType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.campaignType.label",
        description: "post.fields.campaignType.description",
        options: CampaignTypeOptions,
        columns: 4,
        schema: z.enum(CampaignTypeDB).optional(),
      }),
      sourceFilePath: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.sourceFilePath.label",
        description: "post.fields.sourceFilePath.description",
        columns: 4,
        schema: z.string().max(500).optional(),
      }),
      senderName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.senderName.label",
        description: "post.fields.senderName.description",
        columns: 4,
        schema: z.string().max(200).optional(),
      }),
      companyName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.companyName.label",
        description: "post.fields.companyName.description",
        columns: 4,
        schema: z.string().max(200).optional(),
      }),
      companyEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.companyEmail.label",
        description: "post.fields.companyEmail.description",
        columns: 4,
        schema: z.email().optional(),
      }),

      // Response - the created record
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.id",
        schema: z.string(),
      }),
      active: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.active",
        schema: z.boolean(),
      }),
      checkErrors: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.checkErrors",
        schema: z.array(z.string()),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.createdAt",
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title",
      description: "post.errors.validation.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title",
      description: "post.errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title",
      description: "post.errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title",
      description: "post.errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title",
      description: "post.errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    requests: {
      default: {
        variantKey: "MY_VARIANT",
        displayName: "My Custom Variant",
        weight: 33,
      },
    },
    responses: {
      default: {
        id: "00000000-0000-0000-0000-000000000000",
        active: true,
        checkErrors: [],
        createdAt: new Date("2025-01-01T00:00:00Z").toISOString(),
      },
    },
  },
});

// ── PATCH - toggle active / update metadata ───────────────────────────────────

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["leads", "campaigns", "journey-variants"],
  title: "patch.title",
  titleShort: "patch.titleShort",
  description: "patch.description",
  category: "newsletter",
  subCategory: "emailCampaignsJourneys",
  icon: "edit",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "patch.title",
    description: "patch.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.id.label",
        description: "patch.fields.id.description",
        columns: 12,
        schema: z.string().uuid(),
      }),
      active: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "patch.fields.active.label",
        description: "patch.fields.active.description",
        columns: 4,
        schema: z.boolean().optional(),
      }),
      weight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "patch.fields.weight.label",
        description: "patch.fields.weight.description",
        columns: 4,
        schema: z.number().int().min(1).max(100).optional(),
      }),
      displayName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.displayName.label",
        description: "patch.fields.displayName.description",
        columns: 4,
        schema: z.string().min(2).max(100).optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.description.label",
        description: "patch.fields.description.description",
        columns: 12,
        schema: z.string().max(500).optional(),
      }),
      senderName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.senderName.label",
        description: "patch.fields.senderName.description",
        columns: 4,
        schema: z.string().max(200).optional().nullable(),
      }),
      companyName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.companyName.label",
        description: "patch.fields.companyName.description",
        columns: 4,
        schema: z.string().max(200).optional().nullable(),
      }),
      companyEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "patch.fields.companyEmail.label",
        description: "patch.fields.companyEmail.description",
        columns: 4,
        schema: z.email().optional().nullable(),
      }),

      // Response
      variantKey: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.variantKey",
        schema: z.string(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.updatedAt",
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "patch.errors.unauthorized.title",
      description: "patch.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "patch.errors.forbidden.title",
      description: "patch.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "patch.errors.server.title",
      description: "patch.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "patch.errors.unknown.title",
      description: "patch.errors.unknown.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "patch.errors.validation.title",
      description: "patch.errors.validation.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "patch.errors.notFound.title",
      description: "patch.errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "patch.errors.conflict.title",
      description: "patch.errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "patch.errors.network.title",
      description: "patch.errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "patch.errors.unsavedChanges.title",
      description: "patch.errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "patch.success.title",
    description: "patch.success.description",
  },
  examples: {
    requests: {
      default: {
        id: "00000000-0000-0000-0000-000000000000",
        active: true,
      },
    },
    responses: {
      default: {
        variantKey: "MY_VARIANT",
        updatedAt: new Date("2026-08-23T22:02:22.493Z"),
      },
    },
  },
});

export type JourneyVariantsGetResponseOutput = typeof GET.types.ResponseOutput;
export type JourneyVariantsPostRequestOutput = typeof POST.types.RequestOutput;
export type JourneyVariantsPostResponseOutput =
  typeof POST.types.ResponseOutput;
export type JourneyVariantsPatchRequestOutput =
  typeof PATCH.types.RequestOutput;
export type JourneyVariantsPatchResponseOutput =
  typeof PATCH.types.ResponseOutput;

const definitions = { GET, POST, PATCH };
export default definitions;
