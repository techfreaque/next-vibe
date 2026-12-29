/**
 * How far new leads get, as funnels. Dashboards pick from these; the funnel
 * report splits them by channel, source or code.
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

import { scopedTranslation } from "../funnel/i18n";
import { FUNNEL_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "analytics", "figures"],
  aliases: [FUNNEL_FIGURES_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "filter",
  category: "leads",
  subCategory: "Analytics",
  tags: ["tags.leads", "tags.analytics"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      leadFunnel: senseFigureField(scopedTranslation, "funnel", {
        label: "widget.funnelTitle",
      }),
      signupFunnel: senseFigureField(scopedTranslation, "funnel", {
        label: "widget.signupTitle",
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
    requests: { default: { figures: ["leadFunnel"] } },
    responses: {
      default: {
        leadFunnel: {
          kind: "funnel",
          steps: [
            { key: "humans", label: "Leads", value: 1320 },
            { key: "signups", label: "Signups", value: 96 },
          ],
        },
      },
    },
  },
});

export type FunnelFiguresRequestOutput = typeof GET.types.RequestOutput;
export type FunnelFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
