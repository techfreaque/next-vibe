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

import {
  companyPickerEndpoint,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
} from "../shared/endpoint-basics";
import { CONTRACT_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./localization";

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
