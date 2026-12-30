/**
 * How scheduled tasks ran in a period. Dashboards pick from these figures; the
 * task health report shows them per task.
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
import { TASK_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tasks", "cron", "figures"],
  aliases: [TASK_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "activity",
  category: "devTools",
  subCategory: "tasksCron",
  tags: ["get.tag"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      pulseExecutions: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.pulseExecutions",
      }),
      pulseSuccessRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.pulseSuccessRate",
      }),
      pulseState: senseFigureField(scopedTranslation, "status", {
        label: "figures.pulseState",
      }),
      pulseLastRun: senseFigureField(scopedTranslation, "records", {
        label: "figures.pulseLastRun",
      }),
      runs: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.runs",
      }),
      failedRuns: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.failedRuns",
      }),
      timedOut: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.timedOut",
      }),
      successRate: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.successRate",
      }),
      slowRuns: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.slowRuns",
      }),
      runsOverTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.runsOverTime",
      }),
      failuresByTask: senseFigureField(scopedTranslation, "series", {
        label: "figures.failuresByTask",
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
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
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
    requests: { default: { figures: ["failedRuns"] } },
    responses: {
      default: {
        failedRuns: {
          kind: "scalar",
          current: { value: 7, state: "ready" },
          baseline: { value: 11, state: "ready" },
        },
      },
    },
  },
});

export type TaskFiguresRequestOutput = typeof GET.types.RequestOutput;
export type TaskFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
