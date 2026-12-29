/**
 * Open errors, failing tasks and broken connections. Dashboards pick from these
 * figures; the error log and the task report show the details.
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

import { scopedTranslation } from "../operations-summary/i18n";
import { OPERATIONS_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "logger", "figures"],
  aliases: [OPERATIONS_FIGURES_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "activity",
  category: "serviceHealth",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      openErrors: senseFigureField(scopedTranslation, "scalar", {
        label: "errors",
      }),
      occurrences: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.occurrences",
      }),
      failingTasks: senseFigureField(scopedTranslation, "scalar", {
        label: "tasks",
      }),
      unhealthyConnections: senseFigureField(scopedTranslation, "scalar", {
        label: "connections",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "unavailable",
      description: "unavailable",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "unavailable",
      description: "unavailable",
    },
  },
  successTypes: {
    title: "title",
    description: "description",
  },
  examples: {
    requests: { default: { figures: ["openErrors"] } },
    responses: {
      default: {
        openErrors: {
          kind: "scalar",
          current: { value: 12, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type OperationsFiguresRequestOutput = typeof GET.types.RequestOutput;
export type OperationsFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
