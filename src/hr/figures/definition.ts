/**
 * Every figure about a company's people: who works where, who is absent and
 * what waits for a decision. Time off follows the rights of its list.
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
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../shared/definition-shared";
import { hrCompanyFilterField } from "../shared/list-fields";
import { HR_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "figures"],
  aliases: [HR_FIGURES_ALIAS] as const,
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  category: "hr",
  subCategory: "HR: Employees",
  icon: "bar-chart-2",
  tags: ["tags.hr"],
  allowedRoles: hrAllowedRoles,
  ui: { scope: "company" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      companyId: hrCompanyFilterField,
      ...senseSourceRequestFields(scopedTranslation, {
        range: "figures.range",
        figures: "figures.title",
      }),
      peopleByDepartment: senseFigureField(scopedTranslation, "groups", {
        label: "figures.peopleByDepartment",
      }),
      peopleByType: senseFigureField(scopedTranslation, "groups", {
        label: "figures.peopleByType",
      }),
      absentToday: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.absentToday",
        description: "figures.absentTodayHint",
      }),
      absentTodayList: senseFigureField(scopedTranslation, "records", {
        label: "figures.absentTodayList",
      }),
      requestsToApprove: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.requestsToApprove",
      }),
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "figures.title",
    description: "figures.description",
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        figures: ["absentToday"],
      },
    },
    responses: {
      default: {
        absentToday: {
          kind: "scalar",
          current: { value: 2, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type HrFiguresRequestOutput = typeof GET.types.RequestOutput;
export type HrFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
