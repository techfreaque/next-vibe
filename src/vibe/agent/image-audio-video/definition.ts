/**
 * Image + Audio to Video API Route Definition
 * Muxes one of the caller's images and audio files into an MP4: the still
 * image is the picture, the audio is the sound. No video model.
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
  IMAGE_AUDIO_VIDEO_ALIAS,
  IMAGE_AUDIO_VIDEO_MAX_FPS,
  IMAGE_AUDIO_VIDEO_MIN_FPS,
  IMAGE_AUDIO_VIDEO_QUALITY_PRESETS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const ImageAudioVideoContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ImageAudioVideoContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "image-audio-video"],
  aliases: [IMAGE_AUDIO_VIDEO_ALIAS, "image-audio-to-video"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  timeoutMs: 0,
  icon: "film",
  category: "ai",
  subCategory: "Generation",
  ui: { scope: "self" },
  tags: ["tags.video", "tags.audio", "tags.ai"],

  defaultExpanded: true,

  fields: customWidgetObject({
    render: ImageAudioVideoContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      imageUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.imageUrl.label",
        description: "post.imageUrl.description",
        placeholder: "post.imageUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      audioUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.audioUrl.label",
        description: "post.audioUrl.description",
        placeholder: "post.audioUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      quality: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.quality.label",
        description: "post.quality.description",
        columns: 4,
        options: [
          {
            value: "compact",
            label: "post.quality.options.compact" as const,
          },
          {
            value: "balanced",
            label: "post.quality.options.balanced" as const,
          },
          {
            value: "high",
            label: "post.quality.options.high" as const,
          },
        ],
        schema: z.enum(IMAGE_AUDIO_VIDEO_QUALITY_PRESETS).optional(),
      }),
      crf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.crf.label",
        description: "post.crf.description",
        columns: 4,
        schema: z.number().int().min(0).max(51).optional(),
      }),
      fps: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fps.label",
        description: "post.fps.description",
        columns: 4,
        schema: z
          .number()
          .int()
          .min(IMAGE_AUDIO_VIDEO_MIN_FPS)
          .max(IMAGE_AUDIO_VIDEO_MAX_FPS)
          .optional(),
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
        imageUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/cover.png",
        audioUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/chapter-1.mp3",
      },
    },
    responses: {
      default: {
        videoUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/image-audio-video.mp4",
        durationSeconds: 412.6,
        width: 1024,
        height: 1024,
      },
    },
  },
});

export type ImageAudioVideoPostRequestInput = typeof POST.types.RequestInput;
export type ImageAudioVideoPostRequestOutput = typeof POST.types.RequestOutput;
export type ImageAudioVideoPostResponseInput = typeof POST.types.ResponseInput;
export type ImageAudioVideoPostResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
