/**
 * Every figure about a company's projects: tasks, hours, what is left to
 * invoice, and for the people who may see cost, what the work earns.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { objectField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { scopedTranslation } from "../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../shared/definition-shared";
import { projectsCompanyFilterField } from "../shared/list-fields";
import { PROJECTS_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "figures"],
  aliases: [PROJECTS_FIGURES_ALIAS] as const,
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "bar-chart-2",
  tags: ["tags.projects"],
  allowedRoles: projectsAllowedRoles,
  ui: { scope: "company" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      companyId: projectsCompanyFilterField,
      ...senseSourceRequestFields(scopedTranslation, {
        range: "figures.range",
        figures: "figures.title",
      }),
      openTasks: senseFigureField(scopedTranslation, "scalar", {
        label: "response.tasksOpen",
      }),
      overdueTasks: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.overdueTasks",
      }),
      hoursLogged: senseFigureField(scopedTranslation, "scalar", {
        label: "response.hoursLogged",
      }),
      hoursToInvoice: senseFigureField(scopedTranslation, "scalar", {
        label: "response.toInvoiceHours",
      }),
      amountToInvoice: senseFigureField(scopedTranslation, "scalar", {
        label: "response.toInvoiceAmount",
      }),
      invoicedHoursAmount: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.invoicedHoursAmount",
        description: "figures.invoicedHoursHint",
      }),
      revenue: senseFigureField(scopedTranslation, "scalar", {
        label: "response.revenue",
        description: "figures.revenueHint",
      }),
      cost: senseFigureField(scopedTranslation, "scalar", {
        label: "response.cost",
      }),
      margin: senseFigureField(scopedTranslation, "scalar", {
        label: "response.margin",
        description: "figures.marginHint",
      }),
      byProject: senseFigureField(scopedTranslation, "records", {
        label: "figures.byProject",
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "figures.title",
    description: "figures.description",
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        figures: ["openTasks"],
      },
    },
    responses: {
      default: {
        openTasks: {
          kind: "scalar",
          current: { value: 7, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type ProjectFiguresRequestOutput = typeof GET.types.RequestOutput;
export type ProjectFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
