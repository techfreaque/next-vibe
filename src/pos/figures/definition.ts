/**
 * Every figure about a company's tills, sales and refunds. Dashboards pick
 * from these; what they show and where lies with the dashboard.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { posAllowedRoles } from "../allowed-roles";
import { POS_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["pos", "figures"],
  aliases: [POS_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "pos",
  subCategory: "POS: Terminals",
  icon: "bar-chart-2",
  tags: ["tags.pos"],
  allowedRoles: posAllowedRoles,
  ui: { scope: "company" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.fields.companyId.label",
        description: "get.fields.companyId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.fields.range",
        figures: "get.fields.figures",
      }),
      grossSales: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.grossSales.label",
      }),
      netSales: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.netSales.label",
        description: "get.figures.netSales.description",
      }),
      refunds: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.refunds.label",
      }),
      openTills: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openTills.label",
      }),
      tills: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.tills.label",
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
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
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
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: { default: { figures: ["openTills"] } },
    responses: {
      default: {
        openTills: {
          kind: "scalar",
          current: { value: 4, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type PosFiguresRequestOutput = typeof GET.types.RequestOutput;
export type PosFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
