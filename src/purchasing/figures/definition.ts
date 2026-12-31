/**
 * Every figure about a company's suppliers and purchase orders. Dashboards pick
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

import { purchasingAllowedRoles } from "../allowed-roles";
import { PURCHASING_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "figures"],
  aliases: [PURCHASING_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "purchasing",
  subCategory: "Purchasing: Orders",
  icon: "bar-chart-2",
  tags: ["tags.purchasing"],
  allowedRoles: purchasingAllowedRoles,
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
      paidToSuppliers: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.paidToSuppliers.label",
        description: "get.figures.paidToSuppliers.description",
      }),
      paymentsWithoutBill: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.paymentsWithoutBill.label",
        description: "get.figures.paymentsWithoutBill.description",
      }),
      topSuppliers: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.topSuppliers.label",
      }),
      draftOrders: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.draftOrders.label",
      }),
      confirmedOrders: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.confirmedOrders.label",
      }),
      ordersToReceive: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ordersToReceive.label",
        description: "get.figures.ordersToReceive.description",
      }),
      lateDeliveries: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateDeliveries.label",
      }),
      activeSuppliers: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.activeSuppliers.label",
      }),
      openOrderValue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openOrderValue.label",
        description: "get.figures.openOrderValue.description",
      }),
      upcomingDeliveries: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.upcomingDeliveries.label",
      }),
      supplierPerformanceVendor: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.columns.supplier",
        schema: z.uuid().optional(),
      }),
      supplierPerformanceRanking: senseFigureField(
        scopedTranslation,
        "records",
        {
          label: "get.figures.supplierPerformanceRanking",
        },
      ),
      supplierPerformanceByMonth: senseFigureField(
        scopedTranslation,
        "records",
        {
          label: "get.figures.supplierPerformanceByMonth",
        },
      ),
      supplierReliability: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.supplierReliability.label",
        description: "get.figures.supplierReliability.description",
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
    requests: { default: { figures: ["draftOrders"] } },
    responses: {
      default: {
        draftOrders: {
          kind: "scalar",
          current: { value: 4, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type PurchasingFiguresRequestOutput = typeof GET.types.RequestOutput;
export type PurchasingFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
