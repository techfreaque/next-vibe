/**
 * Video Audio Extract API Route Definition
 * Saves the sound track of a caller's own video as an audio file: stream
 * copy when the track is AAC or MP3, otherwise AAC .m4a (or MP3 on request).
 * Free, no AI.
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
import { AUDIO_OUTPUT_FORMATS } from "../shared/audio-output";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const VideoAudioExtractContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VideoAudioExtractContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "video-audio-extract"],
  allowedInPublicChat: true,
  aliases: [
    VIDEO_AUDIO_EXTRACT_ALIAS,
    "extract_audio",
    "video-audio-extract",
    "video_audio_extract",
  ],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  aiDescription: "post.aiDescription",
  timeoutMs: 0,
  icon: "volume-2",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.video", "tags.audio", "tags.ai"],
  dynamicTitle: ({ request }) => {
    if (!request?.format || request.format === "auto") {
      return undefined;
    }
    return {
      message: "post.dynamicTitle" as const,
      messageParams: { format: request.format.toUpperCase() },
    };
  },

  defaultExpanded: true,
  compactDisplay: ({ response }) => (response?.audioUrl ? "open" : "row"),

  fields: customWidgetObject({
    render: VideoAudioExtractContainer,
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
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.format.label",
        description: "post.format.description",
        columns: 12,
        options: [
          { value: "auto", label: "post.format.options.auto" as const },
          { value: "mp3", label: "post.format.options.mp3" as const },
          { value: "m4a", label: "post.format.options.m4a" as const },
        ],
        schema: z.enum(AUDIO_OUTPUT_FORMATS).optional(),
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
        icon: "volume-2",
        variant: "primary",
        className: "w-full",
        usage: { request: "data" },
      }),

      // === RESPONSE FIELDS ===
      audioUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.audioUrl",
        schema: z.string(),
      }),
      durationSeconds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.durationSeconds",
        schema: z.number(),
      }),
      codec: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.codec",
        schema: z.string(),
      }),
      sourceCodec: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.sourceCodec",
        schema: z.string(),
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
        inputVideoUrl: "https://example.com/chapter-1.mp4",
      },
    },
    responses: {
      default: {
        audioUrl: "https://example.com/video-audio.m4a",
        durationSeconds: 1106.4,
        codec: "aac",
        sourceCodec: "aac",
        reencoded: false,
      },
    },
  },
});

export type VideoAudioExtractPostRequestInput = typeof POST.types.RequestInput;
export type VideoAudioExtractPostRequestOutput =
  typeof POST.types.RequestOutput;
export type VideoAudioExtractPostResponseInput =
  typeof POST.types.ResponseInput;
export type VideoAudioExtractPostResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
