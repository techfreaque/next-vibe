import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { ContractKindDB, ContractStatusDB } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  companyPickerEndpoint,
  contractDateSchema,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
} from "../shared/endpoint-basics";
import { CONTRACT_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "figures"],
  aliases: [CONTRACT_FIGURES_ALIAS],
  allowedRoles: contractRoles,
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  category: "sales",
  icon: "handshake",
  tags: ["tags.contracts"],
  ui: { scope: "company" },
  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId",
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "figures.range",
        figures: "figures.title",
      }),
      priceCheckKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.kind",
        schema: z.enum(ContractKindDB).optional(),
      }),
      priceCheckFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.from",
        schema: contractDateSchema.optional(),
      }),
      priceCheckTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.to",
        schema: contractDateSchema.optional(),
      }),
      priceCheckReportDates: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "figures.range",
        schema: z.boolean().optional(),
      }),
      priceCheckOverpaid: senseFigureField(scopedTranslation, "scalar", {
        label: "priceCheck.overpaid",
        description: "priceCheck.description",
      }),
      priceCheckUnderbilled: senseFigureField(scopedTranslation, "scalar", {
        label: "priceCheck.underbilled",
        description: "priceCheck.description",
      }),
      priceCheckAudit: senseFigureField(scopedTranslation, "status", {
        label: "figureNames.priceCheckAudit",
        description: "priceCheck.description",
      }),
      priceCheckDifferences: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.priceCheckDifferences",
        description: "priceCheck.description",
      }),
      profitabilityKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.kind",
        schema: z.enum(ContractKindDB).optional(),
      }),
      profitabilityStatus: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.status",
        schema: z.enum(ContractStatusDB).optional(),
      }),
      profitabilityAllTime: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "figures.range",
        schema: z.boolean().optional(),
      }),
      profitabilityRevenue: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.profitabilityRevenue",
        description: "profitability.description",
      }),
      profitabilityCost: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.profitabilityCost",
        description: "profitability.description",
      }),
      profitabilityMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "figureNames.profitabilityMargin",
        description: "profitability.description",
      }),
      profitabilityContracts: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.profitabilityContracts",
        description: "profitability.description",
      }),
      monthlyOutgoingCosts: senseFigureField(scopedTranslation, "records", {
        label: "figures.monthlyOutgoingCosts",
        description: "figures.description",
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: { title: "list.success", description: "figures.description" },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        figures: ["monthlyOutgoingCosts"],
      },
    },
    responses: { default: {} },
  },
});

export type ContractFiguresRequest = typeof GET.types.RequestOutput;
export type ContractFiguresResponse = typeof GET.types.ResponseOutput;

export default { GET };
