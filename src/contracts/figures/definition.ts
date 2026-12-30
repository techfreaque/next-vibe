import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import {
  objectField,
  requestField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ContractKindDB } from "../enum";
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
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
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
        label: "priceCheck.differences",
        description: "priceCheck.description",
      }),
      priceCheckDifferences: senseFigureField(scopedTranslation, "records", {
        label: "priceCheck.differences",
        description: "priceCheck.description",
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
