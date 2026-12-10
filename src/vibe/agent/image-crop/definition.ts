/**
 * Image Crop API Route Definition
 * Crops one of the caller's own images to a box, an aspect ratio and/or an
 * exact size. No AI, free.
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
  IMAGE_TOOL_MAX_SIDE,
  IMAGE_TOOL_MAX_TARGET_SIDE,
} from "../shared/image-format";
import {
  IMAGE_CROP_ALIAS,
  IMAGE_CROP_FIT_MODES,
  IMAGE_CROP_RATIO_PATTERN,
} from "./constants";
import { scopedTranslation } from "./i18n";

const ImageCropContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ImageCropContainer })),
);

const pixelOffset = z.coerce
  .number()
  .int()
  .min(0)
  .max(IMAGE_TOOL_MAX_SIDE)
  .optional();
const pixelSide = z.coerce
  .number()
  .int()
  .min(1)
  .max(IMAGE_TOOL_MAX_SIDE)
  .optional();
const targetSide = z.coerce
  .number()
  .int()
  .min(1)
  .max(IMAGE_TOOL_MAX_TARGET_SIDE)
  .optional();

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "image-crop"],
  aliases: [IMAGE_CROP_ALIAS, "image-crop"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  timeoutMs: 0,
  icon: "square",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.image", "tags.crop", "tags.ai"],
  dynamicTitle: ({ request }) => {
    const ratio = request?.aspectRatio;
    if (!ratio) {
      return undefined;
    }
    return {
      message: "post.dynamicTitle" as const,
      messageParams: { ratio },
    };
  },

  defaultExpanded: true,

  fields: customWidgetObject({
    render: ImageCropContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      inputMediaUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.inputMediaUrl.label",
        description: "post.inputMediaUrl.description",
        placeholder: "post.inputMediaUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      x: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.x.label",
        description: "post.x.description",
        columns: 3,
        schema: pixelOffset,
      }),
      y: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.y.label",
        description: "post.y.description",
        columns: 3,
        schema: pixelOffset,
      }),
      cropWidth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.cropWidth.label",
        description: "post.cropWidth.description",
        columns: 3,
        schema: pixelSide,
      }),
      cropHeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.cropHeight.label",
        description: "post.cropHeight.description",
        columns: 3,
        schema: pixelSide,
      }),
      aspectRatio: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.aspectRatio.label",
        description: "post.aspectRatio.description",
        placeholder: "post.aspectRatio.placeholder",
        columns: 6,
        schema: z.string().regex(IMAGE_CROP_RATIO_PATTERN).optional(),
      }),
      fit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fit.label",
        description: "post.fit.description",
        columns: 6,
        options: [
          { value: "crop", label: "post.fit.options.crop" as const },
          { value: "pad", label: "post.fit.options.pad" as const },
          { value: "stretch", label: "post.fit.options.stretch" as const },
        ],
        schema: z.enum(IMAGE_CROP_FIT_MODES).optional(),
      }),
      targetWidth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.targetWidth.label",
        description: "post.targetWidth.description",
        columns: 6,
        schema: targetSide,
      }),
      targetHeight: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.targetHeight.label",
        description: "post.targetHeight.description",
        columns: 6,
        schema: targetSide,
      }),
      background: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.background.label",
        description: "post.background.description",
        placeholder: "post.background.placeholder",
        columns: 6,
        schema: z.string().regex(IMAGE_BACKGROUND_PATTERN).optional(),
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
        icon: "square",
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
      sourceWidth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.sourceWidth",
        schema: z.number(),
      }),
      sourceHeight: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.sourceHeight",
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
        inputMediaUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/photo.png",
        aspectRatio: "9:16",
        fit: "crop",
        targetWidth: 1080,
        targetHeight: 1920,
      },
      box: {
        inputMediaUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/photo.png",
        x: 120,
        y: 40,
        cropWidth: 800,
        cropHeight: 800,
        format: "webp",
      },
    },
    responses: {
      default: {
        imageUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/cropped-image.png",
        width: 1080,
        height: 1920,
        sourceWidth: 1536,
        sourceHeight: 2048,
      },
      box: {
        imageUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/cropped-image.webp",
        width: 800,
        height: 800,
        sourceWidth: 1536,
        sourceHeight: 2048,
      },
    },
  },
});

export type ImageCropPostRequestInput = typeof POST.types.RequestInput;
export type ImageCropPostRequestOutput = typeof POST.types.RequestOutput;
export type ImageCropPostResponseInput = typeof POST.types.ResponseInput;
export type ImageCropPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
