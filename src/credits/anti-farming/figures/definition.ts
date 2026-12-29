/**
 * Attempts to farm free credits that were blocked. Dashboards pick from these
 * figures; the farming report names the networks and domains.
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

import { scopedTranslation } from "../report/i18n";
import { FARMING_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits", "anti-farming", "figures"],
  aliases: [FARMING_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "shield",
  category: "credits",
  subCategory: "Management",
  tags: ["tags.antiFarming", "tags.admin"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      blocked: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.blocked",
      }),
      subnetAccountLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.subnetAccountLimit",
      }),
      subnetGuestLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.subnetGuestLimit",
      }),
      subnetSignupLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.subnetSignupLimit",
      }),
      duplicateEmail: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.duplicateEmail",
      }),
      disposableEmail: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.disposableEmail",
      }),
      subnetsByBlocked: senseFigureField(scopedTranslation, "records", {
        label: "get.response.subnetsByBlocked",
      }),
      subnetsByClaims: senseFigureField(scopedTranslation, "records", {
        label: "get.response.subnetsByClaims",
      }),
      emailDomains: senseFigureField(scopedTranslation, "records", {
        label: "get.response.emailDomains",
      }),
      thresholds: senseFigureField(scopedTranslation, "records", {
        label: "get.response.thresholds",
      }),
      overTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.overTime",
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
    requests: { default: { figures: ["blocked"] } },
    responses: {
      default: {
        blocked: {
          kind: "scalar",
          current: { value: 42, state: "ready" },
          baseline: { value: 35, state: "ready" },
        },
      },
    },
  },
});

export type FarmingFiguresRequestOutput = typeof GET.types.RequestOutput;
export type FarmingFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
