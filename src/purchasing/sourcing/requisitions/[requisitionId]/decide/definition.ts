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
  EXAMPLE_REQUISITION_ID,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../../definition-shared";
import {
  RequisitionDecision,
  RequisitionDecisionDB,
  RequisitionDecisionOptions,
  RequisitionStatus,
  RequisitionStatusDB,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";

const RequisitionDecideWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionDecideWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "requisitions", "[requisitionId]", "decide"],
  aliases: ["purchasing-requisition-decide"],
  allowedRoles: sourcingRoles,
  title: "requisitions.decide.title" as const,
  titleShort: "requisitions.decide.titleShort" as const,
  description: "requisitions.decide.description" as const,
  category: "purchasing",
  icon: "check" as const,
  tags: ["tags.purchasing" as const, "tags.requisitions" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, detailDef, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
          import("../../list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: RequisitionDecideWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      requisitionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.requisitionNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      decision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.decision" as const,
        options: RequisitionDecisionOptions,
        schema: z.enum(RequisitionDecisionDB),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.decisionNote" as const,
        description: "fields.decisionNoteHint" as const,
        schema: z.string().trim().max(1000).optional(),
      }),

      requisitionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.requisitionNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(RequisitionStatusDB),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "requisitions.decide.success" as const,
    description: "requisitions.decide.description" as const,
  },
  examples: {
    urlPathParams: { default: { requisitionId: EXAMPLE_REQUISITION_ID } },
    requests: { default: { decision: RequisitionDecision.APPROVE } },
    responses: {
      default: {
        requisitionNumber: "PR-2026-0001",
        status: RequisitionStatus.APPROVED,
      },
    },
  },
});

export type RequisitionDecideRequest = typeof POST.types.RequestOutput;
export type RequisitionDecideResponse = typeof POST.types.ResponseOutput;

export default { POST };
