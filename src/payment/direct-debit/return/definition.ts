/**
 * Record a direct debit the bank returned (R-transaction).
 */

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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_ITEM_ID,
} from "../definition-shared";
import { DirectDebitItemStatus, DirectDebitItemStatusDB } from "../enum";
import { scopedTranslation } from "../i18n";

const ReturnWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitReturnWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "direct-debit", "return"],
  aliases: ["direct-debit-return"],
  allowedRoles: directDebitRoles,
  title: "returned.title" as const,
  titleShort: "returned.titleShort" as const,
  description: "returned.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "rotate-ccw" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "action", job: "get-paid", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, overview] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(overview.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ReturnWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      itemId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.itemId" as const,
        description: "fields.itemIdHint" as const,
        schema: z.uuid(),
      }),
      reasonCode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reasonCode" as const,
        description: "fields.reasonCodeHint" as const,
        placeholder: "fields.reasonCodePlaceholder" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z0-9]{4}$/),
      }),

      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(DirectDebitItemStatusDB),
      }),
      invoiceNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.invoiceNumber" as const,
        schema: z.string(),
      }),
      mandateRevoked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mandateRevoked" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "returned.success" as const,
    description: "returned.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        itemId: EXAMPLE_ITEM_ID,
        reasonCode: "AM04",
      },
    },
    responses: {
      default: {
        status: DirectDebitItemStatus.RETURNED,
        invoiceNumber: "INV-2026-0090",
        mandateRevoked: false,
      },
    },
  },
});

export type DirectDebitReturnRequest = typeof POST.types.RequestOutput;
export type DirectDebitReturnResponse = typeof POST.types.ResponseOutput;

export default { POST };
