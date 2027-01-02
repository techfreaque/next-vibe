/**
 * Video Frame API Route Definition
 * Saves one frame of the caller's own video (first, last or at a timestamp)
 * as an image. No AI, free.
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

import { mediaUrlSchema } from "../../chat/storage/storage-url";
import { IMAGE_OUTPUT_FORMATS } from "../shared/image-format";
import {
  VIDEO_FRAME_ALIAS,
  VIDEO_FRAME_POSITIONS,
  VIDEO_FRAME_TIMESTAMP_PATTERN,
} from "./constants";
import { scopedTranslation } from "./i18n";

const VideoFrameContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VideoFrameContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "video-frame"],
  allowedInPublicChat: true,
  aliases: [VIDEO_FRAME_ALIAS, "video-frame"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  aiDescription: "post.aiDescription",
  timeoutMs: 0,
  icon: "image",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.video", "tags.frame", "tags.image"],
  dynamicTitle: ({ request }) => {
    if (request?.timestamp) {
      return {
        message: "post.dynamicTitleAt" as const,
        messageParams: { timestamp: request.timestamp },
      };
    }
    if (request?.position === "first") {
      return { message: "post.dynamicTitleFirst" as const };
    }
    return undefined;
  },

  defaultExpanded: true,
  compactDisplay: ({ response }) => (response?.imageUrl ? "open" : "row"),

  fields: customWidgetObject({
    render: VideoFrameContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      videoUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.videoUrl.label",
        description: "post.videoUrl.description",
        placeholder: "post.videoUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      position: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.position.label",
        description: "post.position.description",
        columns: 6,
        options: [
          { value: "last", label: "post.position.options.last" as const },
          { value: "first", label: "post.position.options.first" as const },
          {
            value: "timestamp",
            label: "post.position.options.timestamp" as const,
          },
        ],
        schema: z.enum(VIDEO_FRAME_POSITIONS).optional(),
      }),
      timestamp: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.timestamp.label",
        description: "post.timestamp.description",
        placeholder: "post.timestamp.placeholder",
        columns: 6,
        // Seconds are also written as a number (qwen4, prod 2027-01-02).
        schema: z.coerce
          .string<string | number>()
          .regex(VIDEO_FRAME_TIMESTAMP_PATTERN)
          .optional(),
      }),
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.format.label",
        description: "post.format.description",
        columns: 6,
        options: [
          { value: "webp", label: "post.format.options.webp" as const },
          { value: "png", label: "post.format.options.png" as const },
          { value: "jpeg", label: "post.format.options.jpeg" as const },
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
        icon: "image",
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
      timestampSeconds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.timestampSeconds",
        schema: z.number(),
      }),
      videoDurationSeconds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.videoDurationSeconds",
        schema: z.number(),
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
        videoUrl: "https://example.com/scene-1.mp4",
        position: "last",
      },
      atTimestamp: {
        videoUrl: "https://example.com/scene-1.mp4",
        timestamp: "0:14.9",
        format: "png",
      },
    },
    responses: {
      default: {
        imageUrl: "https://example.com/video-frame.webp",
        timestampSeconds: 14.96,
        videoDurationSeconds: 15,
        width: 720,
        height: 1280,
      },
    },
  },
});

export type VideoFramePostRequestInput = typeof POST.types.RequestInput;
export type VideoFramePostRequestOutput = typeof POST.types.RequestOutput;
export type VideoFramePostResponseInput = typeof POST.types.ResponseInput;
export type VideoFramePostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
