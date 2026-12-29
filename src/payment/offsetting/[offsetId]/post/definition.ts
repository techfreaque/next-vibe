/**
 * Mutual AR/AP Offsetting Post / Reverse Endpoint Definition
 * POST — atomically posts a DRAFT mutual offset to GL (`action: "POST"`)
 * or reverses a POSTED mutual offset (`action: "REVERSE"`).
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
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  MUTUAL_OFFSET_POST_ACTIONS,
  MUTUAL_OFFSET_STATUSES,
  MutualOffsetPostActionOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { EXAMPLE_DISCLAIMER, EXAMPLE_LETTER } from "../../shared/examples";

const MutualOffsetPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MutualOffsetPostWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "offsetting", "[offsetId]", "post"],
  aliases: ["payment-offsetting-post"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "check-circle" as const,
  tags: [
    "tags.payment" as const,
    "tags.offsetting" as const,
    "tags.ar" as const,
    "tags.ap" as const,
    "tags.netting" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshOffsets } = await import("../../shared/refresh");
        await refreshOffsets(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: MutualOffsetPostWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      offsetId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.fields.offsetId.label" as const,
        description: "post.fields.offsetId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "offsetNumber",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.action.label" as const,
        description: "post.fields.action.description" as const,
        options: MutualOffsetPostActionOptions,
        schema: z.enum(MUTUAL_OFFSET_POST_ACTIONS).default("POST"),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.idempotencyKey.label" as const,
        description: "post.fields.idempotencyKey.description" as const,
        placeholder: "post.fields.idempotencyKey.placeholder" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      reversalDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.reversalDate.label" as const,
        description: "post.fields.reversalDate.description" as const,
        placeholder: "post.fields.reversalDate.placeholder" as const,
        schema: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
      }),
      reversalReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.fields.reversalReason.label" as const,
        description: "post.fields.reversalReason.description" as const,
        placeholder: "post.fields.reversalReason.placeholder" as const,
        schema: z.string().trim().max(500).optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.id" as const,
        schema: z.uuid(),
      }),
      offsetNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.offsetNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.status" as const,
        schema: z.enum(MUTUAL_OFFSET_STATUSES),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.currency" as const,
        schema: z.string(),
      }),
      totalOffsetCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.totalOffsetCents" as const,
        schema: z.number().int().positive(),
      }),
      totalOffsetFormatted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.totalOffsetFormatted" as const,
        schema: z.string(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.journalEntryId" as const,
        schema: z.uuid().nullable(),
      }),
      reversalJournalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.reversalJournalEntryId" as const,
        schema: z.uuid().nullable(),
      }),
      settlementJournalEntryIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.settlementJournalEntryIds" as const,
        schema: z.array(z.uuid()),
      }),
      reversalJournalEntryIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.reversalJournalEntryIds" as const,
        schema: z.array(z.uuid()),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.postedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      reversedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.reversedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      noticeDisclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      noticeMarkdown: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        action: "POST",
        idempotencyKey: "post-offset-2026-0001",
      },
    },
    urlPathParams: {
      default: { offsetId: "33333333-3333-4333-8333-333333333333" },
    },
    responses: {
      default: {
        id: "33333333-3333-4333-8333-333333333333",
        offsetNumber: "OFF-2026-0001",
        status: "POSTED",
        currency: "EUR",
        totalOffsetCents: 60_000,
        totalOffsetFormatted: "600.00",
        journalEntryId: "88888888-8888-4888-8888-888888888888",
        reversalJournalEntryId: null,
        settlementJournalEntryIds: [
          "88888888-8888-4888-8888-888888888888",
          "99999999-9999-4999-8999-999999999999",
        ],
        reversalJournalEntryIds: [],
        postedAt: new Date("2026-12-07T12:00:00.000Z"),
        reversedAt: null,
        idempotentReplay: false,
        noticeDisclaimer: EXAMPLE_DISCLAIMER,
        noticeMarkdown: EXAMPLE_LETTER,
      },
    },
  },
});

export type MutualOffsetPostRequestOutput = typeof POST.types.RequestOutput;
export type MutualOffsetPostUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type MutualOffsetPostResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
