/**
 * Audio Trim API Route Definition
 * Cuts a caller's own audio file (or a video's sound track) to startMs..endMs:
 * stream copy for AAC / MP3 (cut to the nearest audio frame), sample-accurate
 * re-encode otherwise or on request. Free, no AI.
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
import { formatTrimMs } from "../video-trim/plan";
import { AUDIO_TRIM_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const AudioTrimContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AudioTrimContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "audio-trim"],
  allowedInPublicChat: true,
  aliases: [AUDIO_TRIM_ALIAS, "audio-trim", "audio_trim"],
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
  tags: ["tags.audio", "tags.trim", "tags.ai"],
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
  compactDisplay: ({ response }) => (response?.audioUrl ? "open" : "row"),

  fields: customWidgetObject({
    render: AudioTrimContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      inputAudioUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.inputAudioUrl.label",
        description: "post.inputAudioUrl.description",
        placeholder: "post.inputAudioUrl.placeholder",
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
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.format.label",
        description: "post.format.description",
        columns: 6,
        options: [
          { value: "auto", label: "post.format.options.auto" as const },
          { value: "mp3", label: "post.format.options.mp3" as const },
          { value: "m4a", label: "post.format.options.m4a" as const },
        ],
        schema: z.enum(AUDIO_OUTPUT_FORMATS).optional(),
      }),
      reencode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.reencode.label",
        description: "post.reencode.description",
        columns: 6,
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
      codec: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.codec",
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
        inputAudioUrl: "https://example.com/chapter-1.mp3",
        startMs: 12500,
        endMs: 95000,
      },
    },
    responses: {
      default: {
        audioUrl: "https://example.com/trimmed-audio.mp3",
        durationSeconds: 82.5,
        durationMs: 82500,
        trimmedStartMs: 12500,
        trimmedEndMs: 95000,
        codec: "mp3",
        reencoded: false,
      },
    },
  },
});

export type AudioTrimPostRequestInput = typeof POST.types.RequestInput;
export type AudioTrimPostRequestOutput = typeof POST.types.RequestOutput;
export type AudioTrimPostResponseInput = typeof POST.types.ResponseInput;
export type AudioTrimPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = {
  POST,
} as const;
export default definitions;
