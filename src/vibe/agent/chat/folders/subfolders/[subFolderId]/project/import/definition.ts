import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  requestUrlPathParamsField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  STORY_IMPORT_ACCEPT,
  STORY_IMPORT_MAX_BASE64_LENGTH,
} from "./constants";
import { scopedTranslation } from "./i18n";
import { storyImportListSchema, storyImportSchema } from "./model";

const StoryImportOverview = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryImportOverview })),
);
const StoryImportUpload = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryImportUpload })),
);
const StoryImportAdvance = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryImportAdvance })),
);

const serverError = { title: "title", description: "errors.failed" } as const;
const common = {
  scopedTranslation,
  path: [
    "vibe",
    "agent",
    "chat",
    "folders",
    "subfolders",
    "[subFolderId]",
    "project",
    "import",
  ],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  tags: ["title"],
  icon: "upload",
  category: "ai",
  subCategory: "chatOrganization",
  successTypes: { title: "title", description: "ui.saved" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "title",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "title",
      description: "errors.denied",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "title",
      description: "errors.denied",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "title",
      description: "errors.missing",
    },
    [EndpointErrorTypes.SERVER_ERROR]: serverError,
    [EndpointErrorTypes.NETWORK_ERROR]: serverError,
    [EndpointErrorTypes.UNKNOWN_ERROR]: serverError,
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "title",
      description: "errors.invalid",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "title",
      description: "errors.changed",
    },
  },
} as const;

const subFolderId = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "fields.folder",
  schema: z.uuid(),
});
const fileResult = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.file",
  schema: storyImportSchema,
});
const back = backButton(scopedTranslation, {
  label: "ui.back",
  icon: "arrow-left",
  variant: "outline",
  usage: { request: "data&urlPathParams" },
});
const examplePath = { subFolderId: "123e4567-e89b-12d3-a456-426614174000" };
const exampleFile = {
  fileId: "123e4567-e89b-12d3-a456-426614174001",
  name: "story.txt",
  path: `/documents/projects/${examplePath.subFolderId}/story.txt`,
  total: 1,
  indexed: 0,
  estimatedCredits: 0,
} as const;

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  aliases: ["project-story-imports"],
  title: "title",
  titleShort: "title",
  description: "description",
  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields: customWidgetObject({
    render: StoryImportOverview,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      fileId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.file",
        schema: z.uuid().optional(),
        includeInCacheKey: true,
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.page",
        schema: z.coerce.number<number>().int().min(1).max(1000).default(1),
        includeInCacheKey: true,
      }),
      query: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.query",
        schema: z.string().trim().max(220).optional(),
        includeInCacheKey: true,
      }),
      download: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "ui.download",
        schema: z.union([z.boolean(), z.stringbool()]).optional(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: storyImportListSchema.shape.canManage,
      }),
      files: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.file",
        schema: storyImportListSchema.shape.files,
      }),
      nextPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.page",
        schema: storyImportListSchema.shape.nextPage,
      }),
      passages: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.passages",
        schema: storyImportListSchema.shape.passages,
      }),
      suggestions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.suggestions",
        schema: storyImportListSchema.shape.suggestions,
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: { default: { page: 1 } },
    responses: {
      default: {
        canManage: true,
        files: [exampleFile],
        nextPage: null,
        passages: [],
        suggestions: [],
      },
    },
  },
});

async function refreshImports(logger: EndpointLogger): Promise<void> {
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  await apiClient.refetchEndpointVariants(GET, logger);
}

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  aliases: ["project-import-story"],
  title: "ui.upload",
  titleShort: "ui.upload",
  description: "uploadDescription",
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, pathParams }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        const { default: project } = await import("../definition");
        await Promise.all([
          refreshImports(logger),
          apiClient.refetchEndpoint(project.GET, logger, {
            urlPathParams: pathParams,
          }),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: StoryImportUpload,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name",
        schema: z.string().min(1).max(120),
      }),
      attachment: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "fields.file",
        accept: STORY_IMPORT_ACCEPT,
        schema: z.string().min(4).max(STORY_IMPORT_MAX_BASE64_LENGTH),
      }),
      file: fileResult,
      duplicate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.duplicate",
        schema: z.boolean(),
      }),
      back,
      submit: submitButton(scopedTranslation, {
        label: "ui.upload",
        loadingText: "ui.saving",
        icon: "upload",
        variant: "primary",
        usage: { request: "data&urlPathParams" },
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: {
      default: {
        name: "story.txt",
        attachment: "Q2hhcHRlciAxCgpUaGUgbGlnaHQgd2VudCBvdXQuCg==",
      },
    },
    responses: {
      default: { file: { ...exampleFile, indexed: 1 }, duplicate: false },
    },
  },
});

const { PATCH } = createEndpoint({
  ...common,
  method: Methods.PATCH,
  aliases: ["project-index-story"],
  title: "ui.continue",
  titleShort: "ui.continue",
  description: "indexDescription",
  options: {
    mutationOptions: {
      onSuccess: ({ logger }) => refreshImports(logger),
    },
  },
  fields: customWidgetObject({
    render: StoryImportAdvance,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      fileId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.file",
        schema: z.uuid(),
      }),
      indexed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.indexed",
        schema: z.number().int().nonnegative(),
      }),
      file: fileResult,
      back,
      submit: submitButton(scopedTranslation, {
        label: "ui.continue",
        loadingText: "ui.indexing",
        icon: "play",
        variant: "primary",
        usage: { request: "data&urlPathParams" },
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: { default: { fileId: exampleFile.fileId, indexed: 0 } },
    responses: { default: { file: { ...exampleFile, indexed: 1 } } },
  },
});

export type StoryImportGet = typeof GET.types.RequestOutput;
export type StoryImportPost = typeof POST.types.RequestOutput;
export type StoryImportPatch = typeof PATCH.types.RequestOutput;

const definitions = { GET, POST, PATCH } as const;
export default definitions;
