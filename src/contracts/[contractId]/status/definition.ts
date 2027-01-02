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

import {
  ContractAction,
  ContractActionDB,
  ContractActionOptions,
  ContractStatus,
  ContractStatusDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  contractDateSchema,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_CONTRACT_ID,
} from "../../shared/endpoint-basics";

const ContractStatusWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractStatusWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "[contractId]", "status"],
  aliases: ["contract-status"],
  allowedRoles: contractRoles,
  title: "status.title" as const,
  titleShort: "status.titleShort" as const,
  description: "status.description" as const,
  category: "sales",
  icon: "refresh-cw" as const,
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
    render: ContractStatusWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: ContractActionOptions,
        schema: z.enum(ContractActionDB),
      }),
      newEndDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.newEndDate" as const,
        description: "fields.newEndDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema.optional(),
      }),
      effectiveDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.effectiveDate" as const,
        description: "fields.effectiveDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema.optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        description: "fields.noteHint" as const,
        schema: z.string().trim().max(2000).optional(),
      }),

      contractNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractNumber" as const,
        schema: z.string(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(ContractStatusDB),
      }),
      endDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.endDate" as const,
        schema: z.string().nullable(),
      }),
      version: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.version" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "status.success" as const,
    description: "status.description" as const,
  },
  examples: {
    urlPathParams: { default: { contractId: EXAMPLE_CONTRACT_ID } },
    requests: {
      default: { action: ContractAction.RENEW, newEndDate: "2027-12-31" },
    },
    responses: {
      default: {
        contractNumber: "CT-2026-0001",
        title: "Office cleaning",
        status: ContractStatus.ACTIVE,
        endDate: "2027-12-31",
        version: 3,
      },
    },
  },
});

export type ContractStatusRequest = typeof POST.types.RequestOutput;
export type ContractStatusResponse = typeof POST.types.ResponseOutput;

export default { POST };
