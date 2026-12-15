/**
 * Video + Audio Mux API Route Definition
 * Combines one of the caller's own videos with an audio track into an MP4
 * (H.264 + AAC): replaces or mixes with existing video audio, scales audio
 * volume, and trims or loops the audio to match the video length. Free, no AI.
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
  VIDEO_AUDIO_MUX_ALIAS,
  VIDEO_AUDIO_MUX_FITS,
  VIDEO_AUDIO_MUX_MAX_VOLUME,
  VIDEO_AUDIO_MUX_MIN_VOLUME,
  VIDEO_AUDIO_MUX_MODES,
} from "./constants";
import { scopedTranslation } from "./i18n";

const VideoAudioMuxContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VideoAudioMuxContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "video-audio-mux"],
  aliases: [VIDEO_AUDIO_MUX_ALIAS, "video-audio-mux", "video_audio_mux"],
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
    render: VideoAudioMuxContainer,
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
      audioUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.audioUrl.label",
        description: "post.audioUrl.description",
        placeholder: "post.audioUrl.placeholder",
        columns: 12,
        schema: mediaUrlSchema,
      }),
      audioMode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.audioMode.label",
        description: "post.audioMode.description",
        columns: 6,
        options: [
          {
            value: "replace",
            label: "post.audioMode.options.replace" as const,
          },
          {
            value: "mix",
            label: "post.audioMode.options.mix" as const,
          },
        ],
        schema: z.enum(VIDEO_AUDIO_MUX_MODES).optional(),
      }),
      audioFit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.audioFit.label",
        description: "post.audioFit.description",
        columns: 6,
        options: [
          {
            value: "trim",
            label: "post.audioFit.options.trim" as const,
          },
          {
            value: "loop",
            label: "post.audioFit.options.loop" as const,
          },
        ],
        schema: z.enum(VIDEO_AUDIO_MUX_FITS).optional(),
      }),
      audioVolume: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.audioVolume.label",
        description: "post.audioVolume.description",
        columns: 6,
        schema: z
          .number()
          .min(VIDEO_AUDIO_MUX_MIN_VOLUME)
          .max(VIDEO_AUDIO_MUX_MAX_VOLUME)
          .optional(),
      }),
      videoAudioVolume: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.videoAudioVolume.label",
        description: "post.videoAudioVolume.description",
        columns: 6,
        schema: z
          .number()
          .min(VIDEO_AUDIO_MUX_MIN_VOLUME)
          .max(VIDEO_AUDIO_MUX_MAX_VOLUME)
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
      appliedAudioMode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.appliedAudioMode",
        schema: z.enum(VIDEO_AUDIO_MUX_MODES),
      }),
      mixedExistingAudio: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.mixedExistingAudio",
        schema: z.boolean(),
      }),
      reencodedVideo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.reencodedVideo",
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
        inputVideoUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/scene-1.mp4",
        audioUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/music.mp3",
        audioMode: "replace",
        audioVolume: 1,
        audioFit: "trim",
      },
    },
    responses: {
      default: {
        videoUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/7d3c1e6a-1b2f-4c55-9a0e-2f4b8c1d9e70/video-audio-mux.mp4",
        durationSeconds: 10,
        width: 1280,
        height: 720,
        appliedAudioMode: "replace",
        mixedExistingAudio: false,
        reencodedVideo: false,
      },
    },
  },
});

export type VideoAudioMuxPostRequestInput = typeof POST.types.RequestInput;
export type VideoAudioMuxPostRequestOutput = typeof POST.types.RequestOutput;
export type VideoAudioMuxPostResponseInput = typeof POST.types.ResponseInput;
export type VideoAudioMuxPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
