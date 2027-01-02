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
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { mediaUrlSchema } from "../../chat/storage/storage-url";
import { scopedTranslation } from "./i18n";
import {
  VIDEO_UPSCALE_ALIAS,
  VIDEO_UPSCALE_RESOLUTIONS,
  videoUpscalePrice,
} from "./pricing";

const render = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.VideoUpscaleWidget })),
);
const error = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "video-upscale"],
  allowedInPublicChat: true,
  aliases: [VIDEO_UPSCALE_ALIAS, "video-upscale"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER, UserRole.PUBLIC],
  title: "title",
  titleShort: "title",
  description: "description",
  tags: ["title"],
  category: "ai",
  subCategory: "Generation",
  icon: "film",
  cli: { firstCliArgKey: "inputVideoUrl" },
  defaultExpanded: true,
  compactDisplay: ({ response }) => (response?.videoUrl ? "open" : "row"),
  timeoutMs: 0,
  outlivesClient: true,
  idempotencyKey: true,
  ui: { scope: "self" },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      inputVideoUrl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "source",
        description: "sourceHelp",
        schema: mediaUrlSchema,
      }),
      resolution: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "resolution",
        schema: z.enum(VIDEO_UPSCALE_RESOLUTIONS).default("1080p"),
        options: VIDEO_UPSCALE_RESOLUTIONS.map((value) => ({
          value,
          label: "resolution" as const,
          translateLabel: (): string => value,
        })),
      }),
      maxCredits: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "credits",
        description: "maxCreditsHelp",
        schema: z.number().finite().positive().optional(),
      }),
      available: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.boolean(),
      }),
      videoUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result",
        schema: z.string().optional(),
      }),
      quotedCredits: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "credits",
        schema: z.number(),
      }),
      width: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolution",
        schema: z.number().optional(),
      }),
      height: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "resolution",
        schema: z.number().optional(),
      }),
      chargedCredits: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "credits",
        schema: z.number(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: error,
    [EndpointErrorTypes.FORBIDDEN]: error,
    [EndpointErrorTypes.SERVER_ERROR]: error,
    [EndpointErrorTypes.UNKNOWN_ERROR]: error,
    [EndpointErrorTypes.VALIDATION_FAILED]: error,
    [EndpointErrorTypes.NOT_FOUND]: error,
    [EndpointErrorTypes.CONFLICT]: error,
    [EndpointErrorTypes.NETWORK_ERROR]: error,
    [EndpointErrorTypes.UNSAVED_CHANGES]: error,
  },
  successTypes: { title: "title", description: "result" },
  examples: {
    requests: {
      default: {
        inputVideoUrl: "https://example.com/clip.mp4",
        resolution: "720p",
      },
    },
    responses: {
      default: {
        quotedCredits: videoUpscalePrice(3, "720p").credits,
        chargedCredits: 0,
        available: true,
      },
    },
  },
});

export type VideoUpscaleInput = typeof POST.types.RequestOutput;
export type VideoUpscaleOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
