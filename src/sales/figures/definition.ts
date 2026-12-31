/**
 * Every figure about a company's quotes, orders and sales. Dashboards pick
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

import { salesAllowedRoles } from "../order/shared/endpoint-basics";
import { SALES_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "figures"],
  aliases: [SALES_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "bar-chart-2",
  tags: ["tags.sales"],
  allowedRoles: salesAllowedRoles,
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
      openQuotes: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openQuotes.label",
      }),
      quotedAmount: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.quotedAmount.label",
      }),
      ordersToShip: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ordersToShip.label",
      }),
      ordersToInvoice: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ordersToInvoice.label",
      }),
      confirmedOrders: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.confirmedOrders.label",
      }),
      soldAmount: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.soldAmount.label",
      }),
      salesByMonth: senseFigureField(scopedTranslation, "series", {
        label: "get.figures.salesByMonth.label",
      }),
      productProfit: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.productProfit.label",
        description: "get.figures.productProfit.description",
      }),
      productRevenue: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.productRevenue.label",
        description: "get.figures.productRevenue.description",
      }),
      requestList: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.requestList.label",
      }),
      draftOrderList: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.draftOrderList.label",
      }),
      orderToInvoiceList: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.orderToInvoiceList.label",
      }),
      latestDocuments: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.latestDocuments.label",
      }),
      commission: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.commission.label",
        description: "get.figures.commission.description",
      }),
      commissionSummary: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.commissionSummary",
      }),
      commissionWarnings: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.commission.label",
      }),
      commissionAttribution: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.commissionAttribution",
      }),
      commissionByPerson: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.commissionByPerson.label",
        description: "get.figures.commissionByPerson.description",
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
    requests: { default: { figures: ["openQuotes"] } },
    responses: {
      default: {
        openQuotes: {
          kind: "scalar",
          current: { value: 4, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type SalesFiguresRequestOutput = typeof GET.types.RequestOutput;
export type SalesFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
