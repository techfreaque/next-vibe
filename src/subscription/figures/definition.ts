/**
 * Subscriptions by state. An admin counts the whole platform, everybody else
 * their own. Dashboards pick from these figures.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import { scopedTranslation } from "../dashboard/i18n";
import { SUBSCRIPTION_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["subscription", "figures"],
  aliases: [SUBSCRIPTION_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "bar-chart-2",
  category: "subscriptions",
  subCategory: "Subscriptions",
  tags: ["get.title"],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.period",
        figures: "figures.only",
      }),
      active: senseFigureField(scopedTranslation, "scalar", {
        label: "get.response.activeCount",
      }),
      canceling: senseFigureField(scopedTranslation, "scalar", {
        label: "get.response.cancelingCount",
      }),
      trial: senseFigureField(scopedTranslation, "scalar", {
        label: "get.response.trialCount",
      }),
      total: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.total",
      }),
      byStatus: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byStatus",
      }),
      byInterval: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byInterval",
      }),
      canceledWithReason: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.canceledWithReason",
      }),
      cancelReasons: senseFigureField(scopedTranslation, "records", {
        label: "figures.cancelReasons",
      }),
      cancelCostly: senseFigureField(scopedTranslation, "records", {
        label: "figures.cancelCostly",
      }),
      cancelAnswers: senseFigureField(scopedTranslation, "records", {
        label: "figures.cancelAnswers",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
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
    requests: { default: { figures: ["active"] } },
    responses: {
      default: {
        active: {
          kind: "scalar",
          current: { value: 1, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type SubscriptionFiguresRequestOutput = typeof GET.types.RequestOutput;
export type SubscriptionFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
