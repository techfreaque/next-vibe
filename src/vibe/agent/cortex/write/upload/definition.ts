/**
 * Cortex Upload Definition
 * A person puts files from their device into a folder of their Cortex.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { togetherSchema } from "../../revisions/constants";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "write", "upload"],
  // Takes a file of a browser. Everything else writes with cortex-write.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.CLI_OFF,
  ] as const,
  title: "upload.title" as const,
  titleShort: "upload.title" as const,
  description: "upload.description" as const,
  icon: "upload",
  category: "cortex",
  tags: ["post.tags.cortex" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "upload.title" as const,
    description: "upload.description" as const,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      folder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "upload.folder" as const,
        columns: 12,
        schema: z.string().min(1),
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "upload.file" as const,
        columns: 12,
        schema: z
          .instanceof(File)
          .refine((file) => file.size <= MAX_UPLOAD_BYTES, {
            message: "upload.tooLarge" as const,
          }),
      }),
      changeId: requestField(scopedTranslation, {
        hidden: true,
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: togetherSchema,
      }),
      responsePath: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.path.content" as const,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        folder: "/documents",
        file: new File(["%PDF"], "plan.pdf", { type: "application/pdf" }),
      },
    },
    responses: { default: { responsePath: "/documents/plan.pdf" } },
  },
});

export type CortexUploadRequestOutput = typeof POST.types.RequestOutput;
export type CortexUploadResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
