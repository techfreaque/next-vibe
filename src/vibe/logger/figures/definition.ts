/**
 * Open errors, failing tasks and broken connections. Dashboards pick from these
 * figures; the error log and the task report show the details.
 */
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { errorStatsFilterFields } from "../error-monitor/logs/definition";
import { OPERATIONS_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./translations";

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

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...errorStatsFilterFields,
      allTimeFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.response.window.title",
        hidden: true,
        schema: z.iso.date().optional(),
      }),
      openErrors: senseFigureField(scopedTranslation, "scalar", {
        label: "errors",
      }),
      occurrences: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.occurrences",
      }),
      unresolvedInView: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.unresolvedInScope",
        onlyOn: "ownScreen",
      }),
      newClasses: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.newClasses",
      }),
      affectedUsers: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.affectedUsers",
      }),
      affectedLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.affectedLeads",
      }),
      trend: senseFigureField(scopedTranslation, "series", {
        label: "figures.errorsOverTime",
      }),
      byEndpoint: senseFigureField(scopedTranslation, "records", {
        label: "widget.chart.endpointTitle",
      }),
      unresolved: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.unresolved",
      }),
      recentUnresolved: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.recentUnresolved",
      }),
      operationsAttention: senseFigureField(scopedTranslation, "status", {
        label: "figures.errorsAttention",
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
