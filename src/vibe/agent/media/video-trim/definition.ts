/**
 * Video Trim API Route Definition
 * Cuts a caller's own video to millisecond-accurate startMs..endMs bounds:
 * stream-copies only when both cuts fall cleanly on keyframes, otherwise
 * re-encodes frame-accurately to CFR H.264 + AAC MP4. Free, no AI.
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
import { VIDEO_TRIM_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
import { formatTrimMs } from "./plan";

const VideoTrimContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VideoTrimContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "video-trim"],
  allowedInPublicChat: true,
  aliases: [VIDEO_TRIM_ALIAS, "video-trim", "video_trim"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  aiDescription: "post.aiDescription",
  timeoutMs: 0,
  icon: "film",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.video", "tags.trim", "tags.ai"],
  dynamicTitle: ({ request }) => {
    if (request?.startMs === undefined && request?.endMs === undefined) {
      return undefined;
    }
    return {
      message: "post.dynamicTitle" as const,
      messageParams: {
        start: formatTrimMs(request.startMs ?? 0),
        end: request.endMs !== undefined ? formatTrimMs(request.endMs) : "end",
      },
    };
  },

  defaultExpanded: true,
  compactDisplay: ({ response }) => (response?.videoUrl ? "open" : "row"),

  fields: customWidgetObject({
    render: VideoTrimContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      inputVideoUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.inputVideoUrl.label",
        description: "post.inputVideoUrl.description",
        placeholder: "post.inputVideoUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      startMs: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.startMs.label",
        description: "post.startMs.description",
        columns: 6,
        schema: z.number().int().min(0).optional(),
      }),
      endMs: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.endMs.label",
        description: "post.endMs.description",
        columns: 6,
        schema: z.number().int().min(1).optional(),
      }),
      reencode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.reencode.label",
        description: "post.reencode.description",
        schema: z.boolean().optional(),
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
        icon: "film",
        variant: "primary",
        className: "w-full",
        usage: { request: "data" },
      }),

      // === RESPONSE FIELDS ===
      videoUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.videoUrl",
        schema: z.string(),
      }),
      durationSeconds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.durationSeconds",
        schema: z.number(),
      }),
      durationMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.durationMs",
        schema: z.number(),
      }),
      trimmedStartMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.trimmedStartMs",
        schema: z.number(),
      }),
      trimmedEndMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.trimmedEndMs",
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
      reencoded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.reencoded",
        schema: z.boolean(),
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
        inputVideoUrl: "https://example.com/scene-1.mp4",
        startMs: 1250,
        endMs: 4500,
      },
    },
    responses: {
      default: {
        videoUrl: "https://example.com/trimmed-video.mp4",
        durationSeconds: 3.25,
        durationMs: 3250,
        trimmedStartMs: 1250,
        trimmedEndMs: 4500,
        width: 1280,
        height: 720,
        reencoded: true,
      },
    },
  },
});

export type VideoTrimPostRequestInput = typeof POST.types.RequestInput;
export type VideoTrimPostRequestOutput = typeof POST.types.RequestOutput;
export type VideoTrimPostResponseInput = typeof POST.types.ResponseInput;
export type VideoTrimPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
