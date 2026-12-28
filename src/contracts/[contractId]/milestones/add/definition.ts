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

import { milestoneInputSchema } from "../../../create/definition";
import { scopedTranslation } from "../../../i18n";
import {
  contractErrorTypes,
  contractRoles,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_MILESTONE_ID,
} from "../../../shared/endpoint-basics";

const MilestoneAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MilestoneAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "[contractId]", "milestones", "add"],
  aliases: ["contract-milestone-add"],
  allowedRoles: contractRoles,
  title: "milestoneAdd.title" as const,
  titleShort: "milestoneAdd.titleShort" as const,
  description: "milestoneAdd.description" as const,
  category: "sales",
  icon: "plus" as const,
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
    render: MilestoneAddWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.milestoneTitle" as const,
        schema: milestoneInputSchema.shape.title,
      }),
      dueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.dueDate" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: milestoneInputSchema.shape.dueDate,
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount" as const,
        description: "fields.amountHint" as const,
        schema: milestoneInputSchema.shape.amount,
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().trim().max(2000).optional(),
      }),

      milestoneId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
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
    title: "milestoneAdd.success" as const,
    description: "milestoneAdd.description" as const,
  },
  examples: {
    urlPathParams: { default: { contractId: EXAMPLE_CONTRACT_ID } },
    requests: {
      default: { title: "Go-live", dueDate: "2027-04-30", amount: 6000 },
    },
    responses: {
      default: {
        milestoneId: EXAMPLE_MILESTONE_ID,
        contractNumber: "CT-2026-0001",
      },
    },
  },
});

export type MilestoneAddRequest = typeof POST.types.RequestOutput;
export type MilestoneAddResponse = typeof POST.types.ResponseOutput;

export default { POST };
