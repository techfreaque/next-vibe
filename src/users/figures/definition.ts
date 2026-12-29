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

import { userCohortFilterFields } from "../list/filter-fields";
import { scopedTranslation } from "../stats/i18n";
import { USER_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["users", "figures"],
  aliases: [USER_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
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
      ...userCohortFilterFields,
      signups: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.signups",
      }),
      payingUsers: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.payingUsers",
      }),
      revenue: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.revenuePeriod",
      }),
      revenuePerPayer: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.revenuePerPayer",
      }),
      milestones: senseFigureField(scopedTranslation, "funnel", {
        label: "widget.charts.funnel",
      }),
      byChannel: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byChannel",
      }),
      byRefCode: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byRefCode",
      }),
      verifiedRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.verifiedRate",
      }),
      activatedRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.activatedRate",
      }),
      paidConversion: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.paidConversion",
      }),
      activeAccounts: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.activeAccounts",
      }),
      freeBurn: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.freeBurn",
      }),
      bannedSignups: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.bannedSignups",
      }),
      signupOutcomes: senseFigureField(scopedTranslation, "series", {
        label: "figures.signupOutcomes",
      }),
      activity: senseFigureField(scopedTranslation, "series", {
        label: "figures.activity",
      }),
      byPlan: senseFigureField(scopedTranslation, "groups", {
        label: "widget.charts.byPlan",
      }),
      byLocale: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byLocale",
      }),
      freeBurners: senseFigureField(scopedTranslation, "groups", {
        label: "figures.freeBurners",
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
