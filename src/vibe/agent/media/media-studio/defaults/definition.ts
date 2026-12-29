/**
 * Saved Studio defaults
 * GET   the model and format the image and video Studio start with
 * POST  save them for one tool (replaces that tool's set)
 *
 * The same defaults fill the fields a generate_image / generate_video call
 * leaves out (AI, MCP, CLI). An explicit value always wins; "auto" as the
 * ratio means "send none".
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
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { IMAGE_ASPECT_RATIO_CHOICES } from "../../image-generation/aspect-ratio";
import { ImageQuality, ImageSize } from "../../image-generation/enum";
import { ImageGenModelId } from "../../image-generation/models";
import { VIDEO_ASPECT_RATIO_CHOICES } from "../../video-generation/aspect-ratio";
import { VideoGenModelId } from "../../video-generation/models";
import { STUDIO_DEFAULT_KINDS } from "./apply";
import { STUDIO_DEFAULTS_ALIAS, STUDIO_DEFAULTS_SAVE_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const StudioDefaultsViewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StudioDefaultsViewWidget })),
);
const StudioDefaultsSaveWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StudioDefaultsSaveWidget })),
);

const ERROR_TYPES = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
} as const;

/** Every method answers with the full saved set: one shape, one cache. */
const DEFAULTS_FIELDS = {
  image: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    usage: { response: true },
    children: {
      model: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.model",
        schema: z.enum(ImageGenModelId).optional(),
      }),
      aspectRatio: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.aspectRatio",
        schema: z.enum(IMAGE_ASPECT_RATIO_CHOICES).optional(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.size",
        schema: z.enum(ImageSize).optional(),
      }),
      quality: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.quality",
        schema: z.enum(ImageQuality).optional(),
      }),
    },
  }),
  video: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    usage: { response: true },
    children: {
      model: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.model",
        schema: z.enum(VideoGenModelId).optional(),
      }),
      aspectRatio: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.aspectRatio",
        schema: z.enum(VIDEO_ASPECT_RATIO_CHOICES).optional(),
      }),
      duration: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.duration",
        schema: z.number().int().optional(),
      }),
      resolution: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.resolution",
        schema: z.string().optional(),
      }),
    },
  }),
};

const EXAMPLE_DEFAULTS = {
  image: { model: ImageGenModelId.CHROMA, aspectRatio: "9:16" as const },
  video: {
    model: VideoGenModelId.VEO_3_1,
    aspectRatio: "9:16" as const,
    duration: 8,
    resolution: "1080p",
  },
};

const ALLOWED_ROLES = [
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.MCP_VISIBLE,
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "media-studio", "defaults"],
  aliases: [STUDIO_DEFAULTS_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "sliders",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.studio", "tags.defaults"],
  allowedRoles: ALLOWED_ROLES,
  fields: customWidgetObject({
    render: StudioDefaultsViewWidget,
    usage: { response: true } as const,
    children: DEFAULTS_FIELDS,
  }),
  errorTypes: ERROR_TYPES,
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    responses: { default: EXAMPLE_DEFAULTS, empty: { image: {}, video: {} } },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "media-studio", "defaults"],
  aliases: [STUDIO_DEFAULTS_SAVE_ALIAS] as const,
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  icon: "sliders",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.studio", "tags.defaults"],
  allowedRoles: ALLOWED_ROLES,
  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        apiClient.updateEndpointData(GET, data.logger, () => ({
          success: true,
          data: data.responseData,
        }));
      },
    },
  },
  fields: customWidgetObject({
    render: StudioDefaultsSaveWidget,
    usage: { request: "data", response: true } as const,
    children: {
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.kind.label",
        description: "post.fields.kind.description",
        options: [
          { value: "image", label: "post.fields.kind.image" },
          { value: "video", label: "post.fields.kind.video" },
        ],
        schema: z.enum(STUDIO_DEFAULT_KINDS),
      }),
      model: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.model.label",
        description: "post.fields.model.description",
        schema: z.string().min(1).max(128).optional(),
      }),
      aspectRatio: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.aspectRatio.label",
        description: "post.fields.aspectRatio.description",
        options: [
          { value: "auto", label: "post.fields.aspectRatio.auto" },
          { value: "1:1", label: "post.fields.aspectRatio.r1x1" },
          { value: "16:9", label: "post.fields.aspectRatio.r16x9" },
          { value: "9:16", label: "post.fields.aspectRatio.r9x16" },
          { value: "4:3", label: "post.fields.aspectRatio.r4x3" },
          { value: "3:4", label: "post.fields.aspectRatio.r3x4" },
          { value: "3:2", label: "post.fields.aspectRatio.r3x2" },
          { value: "2:3", label: "post.fields.aspectRatio.r2x3" },
          { value: "21:9", label: "post.fields.aspectRatio.r21x9" },
          { value: "9:21", label: "post.fields.aspectRatio.r9x21" },
        ],
        schema: z.enum(VIDEO_ASPECT_RATIO_CHOICES).optional(),
      }),
      size: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.size.label",
        description: "post.fields.size.description",
        options: [
          { value: ImageSize.SQUARE_1024, label: "post.fields.size.square" },
          {
            value: ImageSize.LANDSCAPE_1792,
            label: "post.fields.size.landscape",
          },
          {
            value: ImageSize.PORTRAIT_1792,
            label: "post.fields.size.portrait",
          },
        ],
        schema: z.enum(ImageSize).optional(),
      }),
      quality: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.quality.label",
        description: "post.fields.quality.description",
        options: [
          {
            value: ImageQuality.STANDARD,
            label: "post.fields.quality.standard",
          },
          { value: ImageQuality.HD, label: "post.fields.quality.hd" },
        ],
        schema: z.enum(ImageQuality).optional(),
      }),
      duration: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "post.fields.duration.label",
        description: "post.fields.duration.description",
        schema: z.number().int().min(1).max(120).optional(),
      }),
      resolution: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.resolution.label",
        description: "post.fields.resolution.description",
        schema: z.string().min(1).max(32).optional(),
      }),
      ...DEFAULTS_FIELDS,
    },
  }),
  errorTypes: ERROR_TYPES,
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    requests: {
      default: {
        kind: "video",
        model: VideoGenModelId.VEO_3_1,
        aspectRatio: "9:16",
        duration: 8,
        resolution: "1080p",
      },
      imageNoRatio: {
        kind: "image",
        model: ImageGenModelId.CHROMA,
        aspectRatio: "auto",
      },
    },
    responses: {
      default: EXAMPLE_DEFAULTS,
      imageNoRatio: {
        image: { model: ImageGenModelId.CHROMA },
        video: EXAMPLE_DEFAULTS.video,
      },
    },
  },
});

export type StudioDefaultsResponseOutput = typeof GET.types.ResponseOutput;
export type StudioDefaultsSaveRequestOutput = typeof POST.types.RequestOutput;

const studioDefaultsEndpoints = { GET, POST } as const;
export default studioDefaultsEndpoints;
