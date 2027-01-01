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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "./i18n";

const BillVatCorrectionWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.BillVatCorrectionWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "[billId]", "vat-correction"],
  aliases: ["bill-vat-correction"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text",
  tags: ["tags.payment", "tags.bill"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger, data.pathParams.billId);
      },
    },
  },
  fields: customWidgetObject({
    render: BillVatCorrectionWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "billId",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),
      documentNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "documentNumber",
        placeholder: "documentNumberPlaceholder",
        schema: z.string().trim().min(1).max(64),
      }),
      receivedOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "receivedOn",
        schema: accountingDateSchema,
      }),
      amount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "amount",
        schema: z.number(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      bookedOn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "bookedOn",
        schema: z.iso.date(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    urlPathParams: {
      default: { billId: "00000000-0000-4000-8000-000000000001" },
    },
    requests: {
      default: { documentNumber: "OF-2027-014", receivedOn: "2027-01-20" },
    },
    responses: {
      default: { amount: 0.38, currency: "EUR", bookedOn: "2027-01-20" },
    },
  },
});

export type BillVatCorrectionRequest = typeof POST.types.RequestOutput;
export type BillVatCorrectionResponse = typeof POST.types.ResponseOutput;
export default { POST };
