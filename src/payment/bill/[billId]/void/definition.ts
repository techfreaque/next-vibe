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

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../../enum";
import { scopedTranslation } from "./i18n";

const BillVoidWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.BillVoidWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "[billId]", "void"],
  aliases: ["bill-void"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "payments",
  subCategory: "Transactions",
  icon: "x-circle",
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
    render: BillVoidWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "billId",
        schema: z.uuid(),
        hidden: true,
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "reason",
        placeholder: "reasonPlaceholder",
        schema: z.string().trim().min(1).max(500),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),
      voidedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "voidedAt",
        schema: z.coerce.date(),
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
      default: { reason: "Entered twice; the supplier sent one invoice." },
    },
    responses: {
      default: {
        status: BillStatus.VOIDED,
        voidedAt: new Date("2026-12-11T10:00:00.000Z"),
      },
    },
  },
});

export type BillVoidRequest = typeof POST.types.RequestOutput;
export type BillVoidResponse = typeof POST.types.ResponseOutput;
const definitions = { POST } as const;
export default definitions;
