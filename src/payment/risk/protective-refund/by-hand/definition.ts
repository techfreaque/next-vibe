import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import oversight from "../../oversight/definition";
import { scopedTranslation } from "../i18n";

const widget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.RefundedByHandWidget,
  })),
);
const error = {
  title: "byHand.errorTitle",
  description: "byHand.notOpen",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "risk", "protective-refund", "by-hand"],
  aliases: ["protective-refund-by-hand"],
  title: "byHand.title",
  titleShort: "byHand.title",
  description: "byHand.description",
  category: "payments",
  subCategory: "Providers",
  icon: "shield",
  tags: ["title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  ui: { kind: "action", job: "get-paid", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        await apiClient.refetchEndpointVariants(oversight.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: widget,
    usage: { request: "data", response: true },
    children: {
      paymentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "byHand.payment",
        prefillDisplay: { variant: "card" },
        schema: z.uuid(),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "byHand.amount",
        description: "byHand.amountHint",
        step: 0.01,
        schema: z.coerce.number().positive().max(1_000_000),
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "byHand.reference",
        description: "byHand.referenceHint",
        schema: z.string().trim().min(6).max(200),
      }),
      submit: submitButton(scopedTranslation, {
        label: "byHand.submit",
        loadingText: "byHand.submit",
        usage: { request: "data" },
      }),
      bookedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "byHand.amount",
        schema: z.number(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "byHand.amount",
        schema: z.enum(CurrenciesArr),
      }),
      bookedReference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "byHand.reference",
        schema: z.string(),
      }),
      recordedBy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "byHand.recordedBy",
        schema: z.string(),
      }),
      complete: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: error,
    [EndpointErrorTypes.FORBIDDEN]: error,
    [EndpointErrorTypes.NOT_FOUND]: error,
    [EndpointErrorTypes.VALIDATION_FAILED]: error,
    [EndpointErrorTypes.CONFLICT]: error,
    [EndpointErrorTypes.SERVER_ERROR]: error,
    [EndpointErrorTypes.NETWORK_ERROR]: error,
    [EndpointErrorTypes.UNSAVED_CHANGES]: error,
    [EndpointErrorTypes.UNKNOWN_ERROR]: error,
  },
  successTypes: { title: "byHand.saved", description: "byHand.description" },
  examples: {
    requests: {
      default: {
        paymentId: "00000000-0000-4000-8000-000000000002",
        amount: 20,
        reference: "0x5c504ed432cb51138bcf09aa5e8a410dd4a1e204ef84bfed1be16",
      },
    },
    responses: {
      default: {
        bookedAmount: 20,
        currency: "USD",
        bookedReference:
          "0x5c504ed432cb51138bcf09aa5e8a410dd4a1e204ef84bfed1be16",
        recordedBy: "Demo admin",
        complete: true,
      },
    },
  },
});

export type RefundedByHandRequest = typeof POST.types.RequestOutput;
export type RefundedByHandResponse = typeof POST.types.ResponseOutput;

export default { POST };
