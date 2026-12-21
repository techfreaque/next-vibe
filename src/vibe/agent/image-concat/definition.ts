/**
 * Image Concat API Route Definition
 * Combines 2-12 of the caller's own images into one image: side by side,
 * stacked or in a grid. No AI, free.
 */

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
  backButton,
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { mediaUrlSchema } from "../chat/storage/storage-url";
import {
  IMAGE_BACKGROUND_PATTERN,
  IMAGE_OUTPUT_FORMATS,
} from "../shared/image-format";
import {
  IMAGE_CONCAT_ALIAS,
  IMAGE_CONCAT_LAYOUTS,
  IMAGE_CONCAT_MAX_GAP,
  IMAGE_CONCAT_MAX_IMAGES,
  IMAGE_CONCAT_MIN_IMAGES,
} from "./constants";
import { scopedTranslation } from "./i18n";

const ImageConcatContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ImageConcatContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "image-concat"],
  aliases: [IMAGE_CONCAT_ALIAS, "image-concat"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  timeoutMs: 0,
  icon: "layout",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.image", "tags.concat", "tags.ai"],
  dynamicTitle: ({ request }) => {
    const count = request?.imageUrls?.length;
    if (!count) {
      return undefined;
    }
    return {
      message: "post.dynamicTitle" as const,
      messageParams: { count: String(count) },
    };
  },

  defaultExpanded: true,

  fields: customWidgetObject({
    render: ImageConcatContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      imageUrls: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "post.imageUrls.label",
        description: "post.imageUrls.description",
        placeholder: "post.imageUrls.placeholder",
        columns: 12,
        schema: z
          .array(mediaUrlSchema)
          .min(IMAGE_CONCAT_MIN_IMAGES)
          .max(IMAGE_CONCAT_MAX_IMAGES),
      }),
      layout: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.layout.label",
        description: "post.layout.description",
        columns: 6,
        options: [
          {
            value: "horizontal",
            label: "post.layout.options.horizontal" as const,
          },
          { value: "vertical", label: "post.layout.options.vertical" as const },
          { value: "grid", label: "post.layout.options.grid" as const },
        ],
        schema: z.enum(IMAGE_CONCAT_LAYOUTS).optional(),
      }),
      columns: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.columns.label",
        description: "post.columns.description",
        columns: 6,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(IMAGE_CONCAT_MAX_IMAGES)
          .optional(),
      }),
      gap: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.gap.label",
        description: "post.gap.description",
        columns: 6,
        schema: z.coerce
          .number()
          .int()
          .min(0)
          .max(IMAGE_CONCAT_MAX_GAP)
          .optional(),
      }),
      background: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.background.label",
        description: "post.background.description",
        placeholder: "post.background.placeholder",
        columns: 6,
        schema: z
          .string()
          .regex(IMAGE_BACKGROUND_PATTERN, {
            message: "post.background.description",
          })
          .optional(),
      }),
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.format.label",
        description: "post.format.description",
        columns: 6,
        options: [
          { value: "png", label: "post.format.options.png" as const },
          { value: "webp", label: "post.format.options.webp" as const },
        ],
        schema: z.enum(IMAGE_OUTPUT_FORMATS).optional(),
      }),
      backButton: backButton(scopedTranslation, {
        label: "post.backButton.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data" },
      }),
      submitButton: submitButton(scopedTranslation, {
        label: "post.submitButton.label" as const,
        loadingText: "post.submitButton.loadingText" as const,
        icon: "layout",
        variant: "primary",
        className: "w-full",
        usage: { request: "data" },
      }),

      // === RESPONSE FIELDS ===
      imageUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.imageUrl",
        schema: z.string(),
      }),
      width: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.width",
        schema: z.number(),
      }),
      height: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.height",
        schema: z.number(),
      }),
      imageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.imageCount",
        schema: z.number(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation_failed.title",
      description: "post.errors.validation_failed.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network_error.title",
      description: "post.errors.network_error.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.not_found.title",
      description: "post.errors.not_found.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server_error.title",
      description: "post.errors.server_error.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown_error.title",
      description: "post.errors.unknown_error.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsaved_changes.title",
      description: "post.errors.unsaved_changes.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title",
      description: "post.errors.conflict.description",
    },
  },

  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: {
      default: {
        imageUrls: [
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/face.png",
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/outfit.png",
        ],
        layout: "horizontal",
      },
      grid: {
        imageUrls: [
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/a.png",
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/b.png",
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/c.png",
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/d.png",
        ],
        layout: "grid",
        gap: 16,
        background: "#ffffff",
        format: "webp",
      },
    },
    responses: {
      default: {
        imageUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/combined-image.png",
        width: 2048,
        height: 1024,
        imageCount: 2,
      },
      grid: {
        imageUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/combined-image.webp",
        width: 2064,
        height: 2064,
        imageCount: 4,
      },
    },
  },
});

export type ImageConcatPostRequestInput = typeof POST.types.RequestInput;
export type ImageConcatPostRequestOutput = typeof POST.types.RequestOutput;
export type ImageConcatPostResponseInput = typeof POST.types.ResponseInput;
export type ImageConcatPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
