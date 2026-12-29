/**
 * What new accounts do after signing up, and who uses credits without paying.
 * Dashboards pick from these figures; the signups report shows the details.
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

import { scopedTranslation } from "../stats/i18n";
import { USER_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["users", "figures"],
  aliases: [USER_FIGURES_ALIAS],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "users",
  category: "account",
  subCategory: "userStats",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      verifiedRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.verifiedRate",
      }),
      activatedRate: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.activatedRate",
      }),
      paidConversion: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.paidConversion",
      }),
      activeAccounts: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.activeUsers",
      }),
      freeBurn: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.freeBurn",
      }),
      bannedSignups: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.banned",
      }),
      signupOutcomes: senseFigureField(scopedTranslation, "series", {
        label: "response.signupTrend",
      }),
      activity: senseFigureField(scopedTranslation, "series", {
        label: "response.activityTrend",
      }),
      byPlan: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byPlan",
      }),
      byLocale: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byLocale",
      }),
      freeBurners: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.freeBurners",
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
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    requests: { default: { figures: ["activeAccounts"] } },
    responses: {
      default: {
        activeAccounts: {
          kind: "scalar",
          current: { value: 310, state: "ready" },
          baseline: { value: 280, state: "ready" },
        },
      },
    },
  },
});

export type UserFiguresRequestOutput = typeof GET.types.RequestOutput;
export type UserFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
