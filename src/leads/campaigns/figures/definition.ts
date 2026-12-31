/**
 * Campaign mails sent, opened and stuck. Dashboards pick from these figures;
 * the campaign performance report shows them per stage and locale.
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
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  newsletterCompanyField,
  newsletterWorkspaceRoles,
} from "@/newsletter/scope-field";

import statsDefinition from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { CAMPAIGN_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "campaigns", "figures"],
  aliases: [CAMPAIGN_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "mail",
  category: "newsletter",
  subCategory: "emailCampaignsStats",
  tags: ["figures.title"],
  allowedRoles: [...newsletterWorkspaceRoles],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      companyId: newsletterCompanyField(
        scopedTranslation,
        "figures.latestNewsletter",
      ),
      journeyVariant: statsDefinition.GET.fields.children.journeyVariant,
      stage: statsDefinition.GET.fields.children.stage,
      locale: statsDefinition.GET.fields.children.locale,
      campaignReport: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "figures.title",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      sent: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.sent",
        onlyOn: "platform",
      }),
      openRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.openRate",
        onlyOn: "platform",
      }),
      clickRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.clickRate",
        onlyOn: "platform",
      }),
      unsubscribed: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.unsubscribed",
        onlyOn: "platform",
      }),
      bounced: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.bounced",
        onlyOn: "platform",
      }),
      failed: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.failed",
        onlyOn: "platform",
      }),
      due: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.due",
        onlyOn: "platform",
      }),
      overTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.overTime",
        onlyOn: "platform",
      }),
      oldestDue: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.queue.stuckDays",
        onlyOn: "platform",
      }),
      scheduled: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.queue.scheduled",
        onlyOn: "platform",
      }),
      stuckClaims: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.queue.stuckClaims",
        onlyOn: "platform",
      }),
      problemTrend: senseFigureField(scopedTranslation, "series", {
        label: "widget.charts.problems",
        onlyOn: "platform",
      }),
      variantTrend: senseFigureField(scopedTranslation, "series", {
        label: "widget.charts.variantTrend",
        onlyOn: "platform",
      }),
      byStage: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byStage",
        onlyOn: "platform",
      }),
      byLocale: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byLocale",
        onlyOn: "platform",
      }),
      topErrors: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.errors",
        onlyOn: "platform",
      }),
      latestNewsletter: senseFigureField(scopedTranslation, "groups", {
        label: "figures.latestNewsletter",
      }),
      signupsJoined: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.signupsJoined",
        onlyOn: "platform",
      }),
      byJourney: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byJourney",
        onlyOn: "platform",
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

export type CampaignFiguresRequestOutput = typeof GET.types.RequestOutput;
export type CampaignFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
