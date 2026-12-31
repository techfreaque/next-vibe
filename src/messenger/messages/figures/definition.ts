/**
 * Mails sent, bounced and failed. Dashboards pick from these figures; the
 * email statistics show the single mails.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { emailStatsFilters, emailStatsTimePeriod } from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { MAIL_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "messages", "figures"],
  aliases: [MAIL_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "mail",
  category: "messenger",
  subCategory: "Messages",
  tags: ["tags.stats", "tags.analytics"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...emailStatsFilters,
      timePeriod: emailStatsTimePeriod,
      statsView: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.title",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      statsFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.dateFrom.label",
        hidden: true,
        schema: z.iso.datetime().optional(),
      }),
      statsTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.dateTo.label",
        hidden: true,
        schema: z.iso.datetime().optional(),
      }),
      total: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.total",
      }),
      delivered: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.delivered",
      }),
      opened: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.opened",
      }),
      clicked: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.clicked",
      }),
      errors: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.errors",
      }),
      deliveryRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.deliveryRate",
      }),
      openRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.openRate",
      }),
      clickRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.clickRate",
      }),
      failureRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.failureRate",
      }),
      averageRetryCount: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.avgRetries",
      }),
      averageDeliveryTime: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.avgDeliveryMs",
      }),
      byStatus: senseFigureField(scopedTranslation, "groups", {
        label: "widget.byStatus",
      }),
      sent: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.sent",
      }),
      bounced: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.bounced",
      }),
      bounceRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.bounceRate",
      }),
      failed: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.failed",
      }),
      overTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.overTime",
      }),
      byType: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byType",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
  },
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: { default: { figures: ["sent"] } },
    responses: {
      default: {
        sent: {
          kind: "scalar",
          current: { value: 1840, state: "ready" },
          baseline: { value: 1510, state: "ready" },
        },
      },
    },
  },
});

export type MailFiguresRequestOutput = typeof GET.types.RequestOutput;
export type MailFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
