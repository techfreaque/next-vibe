/**
 * Referral Page Transfer - Definition
 * POST (admin): give everybody a partner's page brought in (first touch by
 * landing host) to the partner's code, with commission on what they already
 * paid. Only people without a referrer. Dry run by default, can be undone.
 * Client+server safe. No server imports.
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
  responseField,
  widgetField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { REFERRAL_PAGE_TRANSFER_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const ReferralPageTransferWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReferralPageTransferWidget })),
);

/** One or more host names, separated by commas */
const HOST_LIST =
  /^[a-z0-9-]+(\.[a-z0-9-]+)+(\s*,\s*[a-z0-9-]+(\.[a-z0-9-]+)+)*$/;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["referral", "admin", "page-transfer"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  icon: "users",
  category: "referral",
  subCategory: "Program",
  tags: ["tags.referral", "tags.admin"],
  aliases: [REFERRAL_PAGE_TRANSFER_ALIAS],
  // Never an AI tool: a model can be talked into moving money (prompt
  // injection). Admins run this from the web UI, CLI or MCP.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],

  fields: customWidgetObject({
    render: ReferralPageTransferWidget,
    usage: { request: "data", response: true } as const,
    children: {
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.code.label",
        description: "post.fields.code.description",
        placeholder: "post.fields.code.placeholder",
        columns: 6,
        schema: z.string().trim().min(1).max(50),
      }),
      hosts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.hosts.label",
        description: "post.fields.hosts.description",
        placeholder: "post.fields.hosts.placeholder",
        columns: 6,
        schema: z
          .string()
          .trim()
          .toLowerCase()
          .max(1000)
          .regex(HOST_LIST)
          .optional(),
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "post.fields.from.label",
        description: "post.fields.from.description",
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "post.fields.to.label",
        description: "post.fields.to.description",
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),
      undoMovedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.undoMovedAt.label",
        description: "post.fields.undoMovedAt.description",
        placeholder: "post.fields.undoMovedAt.placeholder",
        columns: 12,
        schema: z.iso.datetime().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 12,
        schema: z.boolean().optional().default(true),
      }),
      formAlert: widgetField(scopedTranslation, {
        type: WidgetType.FORM_ALERT,
        usage: { request: "data" },
      }),

      dryRunApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.dryRunApplied",
        schema: z.boolean(),
      }),
      undone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.undone",
        schema: z.boolean(),
      }),
      transferCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.transferCode",
        schema: z.string(),
      }),
      ownerEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.ownerEmail",
        schema: z.string(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.accounts",
        schema: z.coerce.number(),
      }),
      alreadyReferred: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.alreadyReferred",
        schema: z.coerce.number(),
      }),
      ownAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.ownAccounts",
        schema: z.coerce.number(),
      }),
      moved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.moved",
        schema: z.coerce.number(),
      }),
      payers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.payers",
        schema: z.coerce.number(),
      }),
      payments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.payments",
        schema: z.coerce.number(),
      }),
      paymentsLeftOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.paymentsLeftOut",
        schema: z.coerce.number(),
      }),
      revenueUsdCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.revenueUsdCents",
        schema: z.coerce.number(),
      }),
      commissionUsdCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.commissionUsdCents",
        schema: z.coerce.number(),
      }),
      keptConfirmed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.keptConfirmed",
        schema: z.coerce.number(),
      }),
      movedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.movedAt",
        schema: z.string().nullable(),
      }),
    },
  }),

  errorTypes: {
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
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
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
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    requests: {
      default: {
        code: "PARTNER",
        hosts: "my-ai-list.example.com, second-list.example.com",
        dryRun: true,
      },
    },
    responses: {
      default: {
        dryRunApplied: true,
        undone: false,
        transferCode: "PARTNER",
        ownerEmail: "partner@example.com",
        accounts: 120,
        alreadyReferred: 2,
        ownAccounts: 1,
        moved: 117,
        payers: 1,
        payments: 1,
        paymentsLeftOut: 0,
        revenueUsdCents: 800,
        commissionUsdCents: 80,
        keptConfirmed: 0,
        movedAt: null,
      },
    },
  },
});

export type ReferralPageTransferRequestOutput = typeof POST.types.RequestOutput;
export type ReferralPageTransferResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
