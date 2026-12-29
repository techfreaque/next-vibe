import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  billPickerEndpoint,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_DOCUMENT_ID,
  invoicePickerEndpoint,
} from "../../shared/endpoint-basics";

const ContractDocumentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractDocumentWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "[contractId]", "documents"],
  aliases: ["contract-document"],
  allowedRoles: contractRoles,
  title: "documents.title" as const,
  titleShort: "documents.titleShort" as const,
  description: "documents.description" as const,
  category: "sales",
  icon: "link" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshContractViews } = await import("../../shared/refresh");
        await refreshContractViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ContractDocumentWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoice" as const,
        description: "documents.invoiceHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: invoicePickerEndpoint,
        labelField: "invoiceNumber",
      }),
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.bill" as const,
        description: "documents.billHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: billPickerEndpoint,
        labelField: "billNumber",
      }),
      milestoneId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.milestoneTitle" as const,
        description: "documents.milestoneHint" as const,
        schema: z.uuid().optional(),
      }),
      unlink: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "documents.unlink" as const,
        schema: z.boolean().optional(),
      }),

      linked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "documents.linkedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      contractNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractNumber" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "documents.success" as const,
    description: "documents.description" as const,
  },
  examples: {
    urlPathParams: { default: { contractId: EXAMPLE_CONTRACT_ID } },
    requests: { default: { invoiceId: EXAMPLE_DOCUMENT_ID } },
    responses: { default: { linked: 3, contractNumber: "CT-2026-0001" } },
  },
});

export type ContractDocumentRequest = typeof POST.types.RequestOutput;
export type ContractDocumentResponse = typeof POST.types.ResponseOutput;

export default { POST };
