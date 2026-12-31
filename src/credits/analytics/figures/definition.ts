/**
 * Credits spent on the whole platform, what they cost and who paid. Dashboards
 * pick from these figures; the credit usage report shows the details.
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

import { creditUsageFilterFields } from "../usage/definition";
import { scopedTranslation } from "../usage/i18n";
import { CREDIT_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits", "analytics", "figures"],
  aliases: [CREDIT_FIGURES_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "bar-chart-3",
  category: "credits",
  subCategory: "Management",
  tags: ["get.tags.usage", "get.tags.margin"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...creditUsageFilterFields,
      onReport: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.title",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      creditsPurchased: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.creditsPurchased",
      }),
      creditsUnused: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.creditsUnused",
      }),
      creditsSpent: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.creditsSpent",
      }),
      spendUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.spendUsd",
      }),
      activeSpenders: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.activeSpenders",
        description: "widget.hint.peopleAll",
      }),
      answers: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.answers",
        description: "widget.hint.answers",
      }),
      guestShare: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.guestShare",
        description: "widget.hint.guestShare",
      }),
      freeShare: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.freeShare",
        description: "widget.hint.freeShare",
      }),
      paidShare: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.paidShare",
      }),
      upstreamCostUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.upstreamCostUsd",
        description: "widget.chart.costNote",
      }),
      planValueUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.kpi.planValueUsd",
        description: "widget.hint.planValueUsd",
      }),
      freeCostUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.freeCost",
        description: "widget.extra.freeCostHint",
      }),
      marginUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.markup",
        description: "widget.hint.marginUsd",
      }),
      marginPct: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.markupPct",
        description: "widget.hint.marginPct",
      }),
      costedSpendUsd: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.costedSpend",
      }),
      originMissingShare: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.unknownPct",
      }),
      costCoverage: senseFigureField(scopedTranslation, "scalar", {
        label: "widget.extra.costedPct",
      }),
      topSpenders: senseFigureField(scopedTranslation, "records", {
        label: "widget.breakdown.topSpenders",
      }),
      spendByActor: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.actor",
      }),
      spendByFunding: senseFigureField(scopedTranslation, "series", {
        label: "widget.extra.fundingChart",
      }),
      costVsSpend: senseFigureField(scopedTranslation, "series", {
        label: "widget.extra.costChart",
      }),
      creditsByDay: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.creditsByDay",
      }),
      costByDay: senseFigureField(scopedTranslation, "series", {
        label: "widget.chart.costByDay",
      }),
      byModel: senseFigureField(scopedTranslation, "groups", {
        label: "widget.breakdown.byModel",
      }),
      byFeature: senseFigureField(scopedTranslation, "groups", {
        label: "widget.breakdown.byFeature",
      }),
      byProvider: senseFigureField(scopedTranslation, "groups", {
        label: "widget.breakdown.byProvider",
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
    requests: { default: { figures: ["creditsSpent"] } },
    responses: {
      default: {
        creditsSpent: {
          kind: "scalar",
          current: { value: 1240, state: "ready" },
          baseline: { value: 980, state: "ready" },
        },
      },
    },
  },
});

export type CreditFiguresRequestOutput = typeof GET.types.RequestOutput;
export type CreditFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
