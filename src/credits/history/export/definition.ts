/**
 * Credit History Export (CSV)
 * GET /credits/history/export
 *
 * The caller's own credit ledger as a CSV file (usage, purchases, grants,
 * refunds): date and time in the given zone, type, model or feature, amount, balance after,
 * message id. Admins may export a targeted account or lead ledger.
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
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CreditTransactionType } from "../../enum";
import historyDefinition from "../definition";
import { CREDITS_EXPORT_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const CreditHistoryExportContainer = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.CreditHistoryExportContainer,
  })),
);

const daySchema = z.iso.date().optional();

const { direction, usageKind, source, packId } =
  historyDefinition.GET.fields.children;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits", "history", "export"],
  aliases: [CREDITS_EXPORT_ALIAS],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "credits" as const,
  subCategory: "Credits" as const,
  tags: ["tags.credits" as const, "tags.export" as const],
  icon: "download",
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  fields: customWidgetObject({
    render: CreditHistoryExportContainer,
    usage: { request: "data", response: true } as const,
    children: {
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.from.label" as const,
        description: "get.from.description" as const,
        schema: daySchema,
        includeInCacheKey: true,
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.to.label" as const,
        description: "get.to.description" as const,
        schema: daySchema,
        includeInCacheKey: true,
      }),
      // Zone the from and to days are cut in and the times are written in
      timeZone: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.timeZone.label" as const,
        description: "get.timeZone.description" as const,
        hidden: true,
        schema: z.string().max(64).optional(),
        includeInCacheKey: true,
      }),
      typeFilter: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.typeFilter.label" as const,
        description: "get.typeFilter.description" as const,
        hidden: true,
        schema: z.enum(CreditTransactionType).optional(),
        includeInCacheKey: true,
      }),
      direction,
      usageKind,
      source,
      packId,
      // === ADMIN: export another account's or lead's ledger ===
      targetUserId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.targetUserId.label" as const,
        hidden: true,
        schema: z.guid().optional(),
        includeInCacheKey: true,
      }),
      targetLeadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.targetLeadId.label" as const,
        hidden: true,
        schema: z.guid().optional(),
        includeInCacheKey: true,
      }),

      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.fileName.content" as const,
        schema: z.string(),
      }),
      rowCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.rowCount.content" as const,
        schema: z.number(),
      }),
      truncated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.truncated.content" as const,
        schema: z.boolean(),
      }),
      csv: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.csv.content" as const,
        hidden: true,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      default: {},
      range: { from: "2026-11-01", to: "2026-11-30" },
    },
    responses: {
      default: {
        fileName: "credit-history-2026-12-02.csv",
        rowCount: 1,
        truncated: false,
        csv: "\uFEFFDate (UTC),Type,Model or feature,Amount (credits),Balance after,Message ID\r\n2026-11-18 14:00:00,Usage,GPT 5 Mini,-0.176985,2716.823015,msg-1\r\n",
      },
      range: {
        fileName: "credit-history-2026-11-01-to-2026-11-30.csv",
        rowCount: 0,
        truncated: false,
        csv: "\uFEFFDate (UTC),Type,Model or feature,Amount (credits),Balance after,Message ID\r\n",
      },
    },
  },
});

export default { GET } as const;

export type CreditsExportGetRequestOutput = typeof GET.types.RequestOutput;
export type CreditsExportGetResponseOutput = typeof GET.types.ResponseOutput;
