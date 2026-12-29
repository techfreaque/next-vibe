/**
 * Page speed as visitors measured it. Dashboards pick from these figures;
 * the Web Vitals report rates every metric.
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

import { errorTypes, webVitalsDeviceField } from "../definition";
import { scopedTranslation } from "../i18n";
import { PAGE_SPEED_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["analytics", "web-vitals", "figures"],
  aliases: [PAGE_SPEED_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "activity",
  category: "analytics",
  subCategory: "Business",
  tags: ["tags.performance", "tags.seo"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      device: webVitalsDeviceField,
      measurements: senseFigureField(scopedTranslation, "scalar", {
        label: "get.total",
      }),
      byPageAndMetric: senseFigureField(scopedTranslation, "records", {
        label: "get.title",
      }),
      phones: senseFigureField(scopedTranslation, "groups", {
        label: "figures.phones",
      }),
      desktop: senseFigureField(scopedTranslation, "groups", {
        label: "figures.desktop",
      }),
    },
  }),

  errorTypes,
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: { default: { figures: ["phones"] } },
    responses: {
      default: {
        phones: {
          kind: "groups",
          columns: [
            { id: "page", type: "text", nullable: true, label: "Page type" },
          ],
          rows: [{ key: "blog", cells: { page: "Blog post" } }],
          filteredTotal: 1,
          nextCursor: null,
        },
      },
    },
  },
});

export type PageSpeedFiguresRequestOutput = typeof GET.types.RequestOutput;
export type PageSpeedFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
