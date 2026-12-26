/**
 * Generated files of one user or lead, and a signed link to one of them.
 * Admin only, for support: a user paid for a file but the app does not show it
 * (for example an incognito chat whose entry stayed pending).
 *
 * Users' content is private: the list carries metadata only, never a prompt,
 * a preview or a link. A link exists only after an admin asks for one, opens
 * exactly one file for 7 days and leaves an audit row.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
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
  MEDIA_LINK_ALIAS,
  MEDIA_OWNER_FILES_ALIAS,
  OWNER_FILE_CHARGE_SOURCES,
  OWNER_FILE_KINDS,
  OWNER_FILE_LOOKUPS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const MediaOwnerFilesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MediaOwnerFilesWidget })),
);
const MediaLinkWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MediaLinkWidget })),
);

const error = (
  name:
    | "unauthorized"
    | "forbidden"
    | "server"
    | "unknown"
    | "validation"
    | "notFound"
    | "conflict"
    | "network"
    | "unsaved",
): {
  title: typeof scopedTranslation.ScopedTranslationKey;
  description: typeof scopedTranslation.ScopedTranslationKey;
} => ({
  title: `errors.${name}.title`,
  description: `errors.${name}.description`,
});

const errorTypes = {
  [EndpointErrorTypes.UNAUTHORIZED]: error("unauthorized"),
  [EndpointErrorTypes.FORBIDDEN]: error("forbidden"),
  [EndpointErrorTypes.SERVER_ERROR]: error("server"),
  [EndpointErrorTypes.UNKNOWN_ERROR]: error("unknown"),
  [EndpointErrorTypes.VALIDATION_FAILED]: error("validation"),
  [EndpointErrorTypes.NOT_FOUND]: error("notFound"),
  [EndpointErrorTypes.CONFLICT]: error("conflict"),
  [EndpointErrorTypes.NETWORK_ERROR]: error("network"),
  [EndpointErrorTypes.UNSAVED_CHANGES]: error("unsaved"),
};

const EXAMPLE_LEAD = "6a1f0c52-7d3e-4b8a-9c41-2e5d7f8a9b03";
const EXAMPLE_FILE =
  "5b0c7e4a-9d2f-4c1e-8a6b-3f0d2e1c9b7a/0e9d8c7b-6a5f-4e3d-8c1b-0a9f8e7d6c5b.mp4";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "media-studio", "owner-files"],
  aliases: [MEDIA_OWNER_FILES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "folder",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.support"],
  // Never an AI tool: a model must not read whose files exist or link them.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,
  cli: { firstCliArgKey: "owner" },
  // Nothing to look up until an owner is entered: search on submit only.
  options: {
    queryOptions: { enabled: false },
    formOptions: { autoSubmit: false },
  },
  fields: customWidgetObject({
    render: MediaOwnerFilesWidget,
    usage: { request: "data", response: true } as const,
    children: {
      owner: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.owner.label",
        description: "get.fields.owner.description",
        schema: z.string().trim().min(3).max(320),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.page",
        schema: z.coerce.number().int().min(1).max(100_000).default(1),
      }),
      lookup: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.lookup",
        schema: z.enum(OWNER_FILE_LOOKUPS),
      }),
      ownerUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.userId",
        schema: z.string().nullable(),
      }),
      ownerLeadId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.leadId",
        schema: z.string().nullable(),
      }),
      sharedLeadIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.sharedLeads",
        schema: z.array(z.string()),
      }),
      files: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            file: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.file.label",
              schema: z.string(),
            }),
            fileOwner: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.owner.label",
              schema: z.string(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.createdAt",
              schema: dateSchema,
            }),
            kind: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.kind",
              schema: z.enum(OWNER_FILE_KINDS),
            }),
            mimeType: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.kind",
              schema: z.string(),
            }),
            bytes: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.size",
              schema: z.number(),
            }),
            model: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.model",
              schema: z.string().nullable(),
            }),
            modelName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.model",
              schema: z.string().nullable(),
            }),
            credits: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.credits",
              schema: z.number().nullable(),
            }),
            chargeSource: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.fields.credits",
              schema: z.enum(OWNER_FILE_CHARGE_SOURCES).nullable(),
            }),
          },
        }),
      }),
      hiddenFiles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.hidden",
        schema: z.number(),
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.page",
        schema: z.number(),
      }),
      pageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.page",
        schema: z.number(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: {
      default: { owner: EXAMPLE_LEAD, page: 1 },
      byEmail: { owner: "customer@example.com", page: 1 },
    },
    responses: {
      default: {
        lookup: "lead",
        ownerUserId: null,
        ownerLeadId: EXAMPLE_LEAD,
        sharedLeadIds: [],
        files: [
          {
            file: EXAMPLE_FILE,
            fileOwner: EXAMPLE_LEAD,
            createdAt: "2026-12-20T06:51:04.211Z",
            kind: "video",
            mimeType: "video/mp4",
            bytes: 25_809_819,
            model: "wan-3-0-uncensored",
            modelName: "Wan 3.0 Uncensored",
            credits: 440,
            chargeSource: "time",
          },
        ],
        hiddenFiles: 0,
        currentPage: 1,
        pageCount: 1,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "media-studio", "owner-files"],
  aliases: [MEDIA_LINK_ALIAS] as const,
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  icon: "link",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.support"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,
  cli: { firstCliArgKey: "file" },
  fields: customWidgetObject({
    render: MediaLinkWidget,
    usage: { request: "data", response: true } as const,
    children: {
      owner: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.owner.label",
        description: "fields.owner.description",
        schema: z.uuid(),
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.file.label",
        description: "fields.file.description",
        schema: z
          .string()
          .trim()
          .max(200)
          .regex(/^[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/),
      }),
      url: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.fields.url",
        schema: z.string(),
      }),
      expiresAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.fields.expiresAt",
        schema: dateSchema,
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    requests: { default: { owner: EXAMPLE_LEAD, file: EXAMPLE_FILE } },
    responses: {
      default: {
        url: `https://example.com/api/en-GLOBAL/v1/media/${EXAMPLE_FILE}?expires=1798300000&sig=…`,
        expiresAt: "2026-12-27T08:00:00.000Z",
      },
    },
  },
});

export type MediaOwnerFilesRequestOutput = typeof GET.types.RequestOutput;
export type MediaOwnerFilesResponseOutput = typeof GET.types.ResponseOutput;
export type MediaOwnerFile = MediaOwnerFilesResponseOutput["files"][number];
export type MediaLinkRequestOutput = typeof POST.types.RequestOutput;
export type MediaLinkResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
