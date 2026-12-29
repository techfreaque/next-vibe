/**
 * How /v1 requests went. Dashboards pick from these figures; the API
 * reliability report shows them per key and failure class.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import { senseFigureField } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { objectField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { errorTypes } from "../definition";
import { scopedTranslation } from "../i18n";
import { API_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["analytics", "api-reliability", "figures"],
  aliases: [API_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "activity",
  category: "analytics",
  subCategory: "Business",
  tags: ["tags.api", "tags.reliability"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      requests: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.requests",
      }),
      successRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.successRate",
      }),
      medianLatency: senseFigureField(scopedTranslation, "scalar", {
        label: "get.totals.p50Ms",
      }),
      medianFirstToken: senseFigureField(scopedTranslation, "scalar", {
        label: "get.totals.ttftP50Ms",
      }),
      credits: senseFigureField(scopedTranslation, "scalar", {
        label: "get.totals.credits",
      }),
      byKey: senseFigureField(scopedTranslation, "records", {
        label: "get.sections.keys",
      }),
      byFailure: senseFigureField(scopedTranslation, "records", {
        label: "get.sections.errors",
      }),
      slowRequests: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.slowRequests",
      }),
      firstToken: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.firstToken",
      }),
      overTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.overTime",
      }),
      byModel: senseFigureField(scopedTranslation, "groups", {
        label: "figures.byModel",
      }),
    },
  }),

  errorTypes,
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: { default: { figures: ["requests"] } },
    responses: {
      default: {
        requests: {
          kind: "scalar",
          current: { value: 5120, state: "ready" },
          baseline: { value: 4300, state: "ready" },
        },
      },
    },
  },
});

export type ApiFiguresRequestOutput = typeof GET.types.RequestOutput;
export type ApiFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
