/**
 * Provider cost no user was charged for. Dashboards pick from these figures;
 * the absorbed cost report shows them per day, provider and reason.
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

import { scopedTranslation } from "../i18n";
import { ABSORBED_COST_FIGURES_ALIAS } from "./constants";

const validation = {
  title: "errors.validation.title",
  description: "errors.validation.description",
} as const;
const forbidden = {
  title: "errors.forbidden.title",
  description: "errors.forbidden.description",
} as const;
const serverError = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "absorbed-costs", "figures"],
  aliases: [ABSORBED_COST_FIGURES_ALIAS],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "wallet",
  category: "finance",
  subCategory: "Monitoring",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      absorbed: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.absorbed",
      }),
      share: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.share",
      }),
      overTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.overTime",
      }),
      attempts: senseFigureField(scopedTranslation, "scalar", {
        label: "response.totalAttempts",
      }),
      unsettled: senseFigureField(scopedTranslation, "scalar", {
        label: "response.unsettledAttempts",
      }),
      daily: senseFigureField(scopedTranslation, "records", {
        label: "response.days",
      }),
      waived: senseFigureField(scopedTranslation, "records", {
        label: "response.waived",
      }),
      byModel: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byModel",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: validation,
    [EndpointErrorTypes.UNAUTHORIZED]: forbidden,
    [EndpointErrorTypes.FORBIDDEN]: forbidden,
    [EndpointErrorTypes.NOT_FOUND]: serverError,
    [EndpointErrorTypes.CONFLICT]: validation,
    [EndpointErrorTypes.UNSAVED_CHANGES]: validation,
    [EndpointErrorTypes.NETWORK_ERROR]: serverError,
    [EndpointErrorTypes.SERVER_ERROR]: serverError,
    [EndpointErrorTypes.UNKNOWN_ERROR]: serverError,
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: { default: { figures: ["absorbed"] } },
    responses: {
      default: {
        absorbed: {
          kind: "scalar",
          current: { value: 12.4, state: "ready" },
          baseline: { value: 18.1, state: "ready" },
        },
      },
    },
  },
});

export type AbsorbedCostFiguresRequestOutput = typeof GET.types.RequestOutput;
export type AbsorbedCostFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
