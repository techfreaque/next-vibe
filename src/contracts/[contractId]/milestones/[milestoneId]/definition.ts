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
  MilestoneAction,
  MilestoneActionDB,
  MilestoneActionOptions,
  MilestoneStatus,
  MilestoneStatusDB,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  contractErrorTypes,
  contractRoles,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_DOCUMENT_ID,
  EXAMPLE_MILESTONE_ID,
} from "../../../shared/endpoint-basics";

const MilestoneActionWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MilestoneActionWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "[contractId]", "milestones", "[milestoneId]"],
  aliases: ["contract-milestone"],
  allowedRoles: contractRoles,
  title: "milestone.title" as const,
  titleShort: "milestone.titleShort" as const,
  description: "milestone.description" as const,
  category: "sales",
  icon: "check-circle" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshContractViews } =
          await import("../../../shared/refresh");
        await refreshContractViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: MilestoneActionWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      milestoneId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.milestoneTitle" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        description: "milestone.actionHint" as const,
        options: MilestoneActionOptions,
        schema: z.enum(MilestoneActionDB),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.taxRate" as const,
        description: "fields.taxRateHint" as const,
        schema: z.number().min(0).max(100).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().trim().max(2000).optional(),
      }),

      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(MilestoneStatusDB),
      }),
      invoiceId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      invoiceNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "milestone.invoiceNumber" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "milestone.success" as const,
    description: "milestone.description" as const,
  },
  examples: {
    urlPathParams: {
      default: {
        contractId: EXAMPLE_CONTRACT_ID,
        milestoneId: EXAMPLE_MILESTONE_ID,
      },
    },
    requests: { default: { action: MilestoneAction.INVOICE } },
    responses: {
      default: {
        status: MilestoneStatus.INVOICED,
        invoiceId: EXAMPLE_DOCUMENT_ID,
        invoiceNumber: "INV-2026-0042",
      },
    },
  },
});

export type MilestoneActionRequest = typeof POST.types.RequestOutput;
export type MilestoneActionResponse = typeof POST.types.ResponseOutput;

export default { POST };
