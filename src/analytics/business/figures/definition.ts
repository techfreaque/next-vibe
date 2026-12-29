/**
 * Traffic, leads, payers, revenue, AI cost and what needs attention on the
 * whole platform. Dashboards pick from these figures.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import { senseFigureField } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { objectField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { scopedTranslation } from "../overview/i18n";
import { BUSINESS_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["analytics", "business", "figures"],
  aliases: [BUSINESS_FIGURES_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "bar-chart-2",
  category: "analytics",
  subCategory: "Business",
  tags: ["tags.analytics", "tags.overview"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      visits: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.visits",
      }),
      newLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.humanLeads",
      }),
      signups: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.signups",
      }),
      payers: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.payers",
      }),
      collected: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.revenue",
      }),
      aiUsage: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.creditSpend",
      }),
      aiMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.margin",
      }),
      botShare: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.botShare",
      }),
      refusedToolCalls: senseFigureField(scopedTranslation, "scalar", {
        label: "get.widget.kpi.toolOutOfCreditsRefusals",
      }),
      attention: senseFigureField(scopedTranslation, "status", {
        label: "get.widget.alerts.title",
      }),
      leadsOverTime: senseFigureField(scopedTranslation, "series", {
        label: "get.widget.trafficChart",
      }),
      collectedOverTime: senseFigureField(scopedTranslation, "series", {
        label: "get.widget.moneyChart",
      }),
      sources: senseFigureField(scopedTranslation, "groups", {
        label: "get.widget.sources",
      }),
      referralCodes: senseFigureField(scopedTranslation, "groups", {
        label: "get.widget.referrals",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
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
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: { default: { figures: ["signups"] } },
    responses: {
      default: {
        signups: {
          kind: "scalar",
          unit: { kind: "count" },
          current: { value: 96, state: "ready" },
          baseline: { value: 81, state: "ready" },
        },
      },
    },
  },
});

export type BusinessFiguresRequestOutput = typeof GET.types.RequestOutput;
export type BusinessFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
