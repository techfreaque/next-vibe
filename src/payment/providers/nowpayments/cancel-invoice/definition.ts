import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const CancelInvoiceWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "providers", "nowpayments", "cancel-invoice"],
  aliases: ["cancel-crypto-invoice"],
  title: "title",
  titleShort: "action",
  description: "description",
  category: "payments",
  subCategory: "Transactions",
  icon: "x-circle",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  options: {
    mutationOptions: {
      onSuccess: async ({ logger, responseData }) => {
        if (responseData.userId) {
          const { apiClient } =
            await import("next-vibe/unified-ui/hooks/store");
          const { GET } = await import("@/users/view/definition");
          await apiClient.refetchEndpoint(GET, logger, {
            requestData: { userId: responseData.userId },
          });
        }
      },
    },
  },
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: CancelInvoiceWidget,
    children: {
      transactionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "transactionId",
        schema: z.uuid(),
      }),
      userId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "userId",
        schema: z.uuid().nullable(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "error",
      description: "transactionId",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "error",
      description: "unavailable",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "error",
      description: "adminRequired",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "error",
      description: "adminRequired",
    },
    [EndpointErrorTypes.SERVER_ERROR]: { title: "error", description: "retry" },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "error",
      description: "retry",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "error",
      description: "retry",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "error",
      description: "retry",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "error",
      description: "unavailable",
    },
  },
  successTypes: { title: "success", description: "description" },
  examples: {
    requests: {
      default: { transactionId: "00000000-0000-4000-8000-000000000001" },
    },
    responses: { default: { userId: "00000000-0000-4000-8000-000000000002" } },
  },
});

export type CancelInvoiceRequest = typeof POST.types.RequestOutput;
export type CancelInvoiceResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
