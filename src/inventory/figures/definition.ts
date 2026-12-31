/**
 * Every figure about a company's stock, transfers and warehouses. Dashboards pick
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

import { inventoryAllowedRoles } from "../allowed-roles";
import { valuationScopeFields } from "../valuation/definition";
import { INVENTORY_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./translations";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "figures"],
  aliases: [INVENTORY_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "bar-chart-2",
  tags: ["tags.inventory"],
  allowedRoles: inventoryAllowedRoles,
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
      productsInStock: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.productsInStock.label",
      }),
      productsOutOfStock: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.productsOutOfStock.label",
      }),
      productsLowOnStock: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.productsLowOnStock.label",
      }),
      transfersInTransit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.transfersInTransit.label",
      }),
      warehouses: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.warehouses.label",
      }),
      stockToWatch: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.stockToWatch.label",
      }),
      ...valuationScopeFields,
      valuationView: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.links.valuation",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      stockCurrencyTotals: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.stockValue.label",
      }),
      stockProductValues: senseFigureField(scopedTranslation, "groups", {
        label: "get.columns.product",
      }),
      stockValue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.stockValue.label",
        description: "get.figures.stockValue.description",
      }),
      expiringValue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.expiringValue.label",
        description: "get.figures.expiringValue.description",
      }),
      expiredValue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.expiredValue.label",
        description: "get.figures.expiredValue.description",
      }),
      stockByAge: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.stockByAge.label",
        description: "get.figures.stockByAge.description",
      }),
      digitalStockYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "digitalStock.fields.year",
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),
      digitalStockProvider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "digitalStock.fields.provider",
        schema: z.string().max(120).optional(),
      }),
      digitalStockProductPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "digitalStock.get.productsSection",
        schema: z.coerce.number().int().min(1).optional(),
      }),
      prepaidLedger: senseFigureField(scopedTranslation, "scalar", {
        label: "digitalStock.fields.prepaidLedgerBalance",
      }),
      prepaidDifference: senseFigureField(scopedTranslation, "scalar", {
        label: "digitalStock.fields.unbookedPrepaid",
      }),
      prepaidMovements: senseFigureField(scopedTranslation, "records", {
        label: "digitalStock.get.movementsSection",
      }),
      digitalProducts: senseFigureField(scopedTranslation, "records", {
        label: "digitalStock.get.productsSection",
      }),
      prepaidValue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.prepaidValue.label",
        description: "get.figures.prepaidValue.description",
      }),
      prepaidLow: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.prepaidLow.label",
        description: "get.figures.prepaidLow.description",
      }),
      prepaidBalances: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.prepaidBalances.label",
        description: "get.figures.prepaidBalances.description",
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
    requests: { default: { figures: ["productsInStock"] } },
    responses: {
      default: {
        productsInStock: {
          kind: "scalar",
          current: { value: 4, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type InventoryFiguresRequestOutput = typeof GET.types.RequestOutput;
export type InventoryFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
