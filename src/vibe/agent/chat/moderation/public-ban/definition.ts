import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  PublicBanActorDB,
  PublicBanReason,
  PublicBanReasonDB,
  PublicBanReasonOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

const historyWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PublicBanHistoryWidget })),
);
const banWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PublicBanCreateWidget })),
);
const liftWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PublicBanLiftWidget })),
);

const common = {
  scopedTranslation,
  path: ["vibe", "agent", "chat", "moderation", "public-ban"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  icon: "shield",
  category: "ai",
  subCategory: "messagesModerating",
  tags: ["title"],
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation",
      description: "errors.validation",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized",
      description: "errors.unauthorized",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.validation",
      description: "errors.validation",
    },
  },
} as const;

const accountId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "accountId",
  includeInCacheKey: true,
  schema: z.uuid(),
});

const history = responseArrayField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  child: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { response: true } as const,
    children: {
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.uuid(),
      }),
      subjectId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.uuid(),
      }),
      accountIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.array(z.uuid()),
      }),
      active: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
      reason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(PublicBanReasonDB),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
      until: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: dateSchema.nullable(),
      }),
      bannedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: dateSchema,
      }),
      bannedById: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.uuid(),
      }),
      bannedByRole: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(PublicBanActorDB),
      }),
      liftedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: dateSchema.nullable(),
      }),
      liftedById: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.uuid().nullable(),
      }),
      liftedByRole: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(PublicBanActorDB).nullable(),
      }),
    },
  }),
});

const exampleId = "00000000-0000-4000-8000-000000000001";
const exampleBanId = "00000000-0000-4000-8000-000000000002";

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  aliases: ["public-ban-history"],
  title: "title",
  titleShort: "title",
  description: "historyDescription",
  successTypes: { title: "historyLoaded", description: "historyLoaded" },
  fields: customWidgetObject({
    render: historyWidget,
    usage: { request: "data", response: true } as const,
    children: {
      accountId,
      submit: submitButton(scopedTranslation, {
        label: "historyTitle",
        usage: { request: "data" },
      }),
      bans: history,
    },
  }),
  examples: {
    requests: { default: { accountId: exampleId } },
    responses: { default: { bans: [] } },
  },
});

const resultFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "banId",
    schema: z.uuid(),
  }),
};

const mutationOptions = {
  onSuccess: async ({ logger }: { logger: EndpointLogger }): Promise<void> => {
    const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
    await apiClient.refetchEndpointVariants(GET, logger);
  },
};

const { POST } = createEndpoint({
  ...common,
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  method: Methods.POST,
  aliases: ["public-ban"],
  title: "ban",
  titleShort: "ban",
  description: "banDescription",
  successTypes: { title: "banRecorded", description: "banRecorded" },
  options: { mutationOptions },
  fields: customWidgetObject({
    render: banWidget,
    usage: { request: "data", response: true } as const,
    children: {
      accountId,
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "reason",
        options: PublicBanReasonOptions,
        schema: z.enum(PublicBanReasonDB),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "note",
        schema: z.string().trim().min(1).max(4000),
      }),
      until: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "until",
        schema: dateSchema
          .refine((value) => Number.isFinite(value.getTime()))
          .optional(),
      }),
      includeLinkedAccounts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "linked",
        schema: z.boolean().optional(),
      }),
      submit: submitButton(scopedTranslation, {
        label: "ban",
        variant: "destructive",
        usage: { request: "data" },
      }),
      ...resultFields,
    },
  }),
  examples: {
    requests: {
      default: {
        accountId: exampleId,
        reason: PublicBanReason.SPAM,
        note: "Repeated unsolicited links after a warning.",
      },
    },
    responses: { default: { id: exampleBanId } },
  },
});

const { PATCH } = createEndpoint({
  ...common,
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  method: Methods.PATCH,
  aliases: ["public-ban-lift"],
  title: "lift",
  titleShort: "lift",
  description: "liftDescription",
  successTypes: { title: "banLifted", description: "banLifted" },
  options: { mutationOptions },
  fields: customWidgetObject({
    render: liftWidget,
    usage: { request: "data", response: true } as const,
    children: {
      banId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "banId",
        schema: z.uuid(),
      }),
      submit: submitButton(scopedTranslation, {
        label: "lift",
        usage: { request: "data" },
      }),
      ...resultFields,
    },
  }),
  examples: {
    requests: { default: { banId: exampleBanId } },
    responses: { default: { id: exampleBanId } },
  },
});

export type PublicBanCreateInput = typeof POST.types.RequestOutput;
export type PublicBanHistory = typeof GET.types.ResponseOutput;
export type PublicBanResult = typeof POST.types.ResponseOutput;
export default { GET, POST, PATCH };
