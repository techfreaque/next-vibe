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

import { common, exampleBill } from "../fields";
import { scopedTranslation } from "../i18n";
import { MAX_REVIEW_TOKEN } from "../limits";
import { billReceiptSchema } from "../model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "accounting-import", "apply"],
  aliases: ["accounting-import-apply"],
  title: "apply",
  titleShort: "apply",
  description: "applyHelp",
  icon: "file",
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, responseData }) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(logger, responseData.receipt.billId);
      },
    },
  },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "token",
        schema: z.string().min(1).max(MAX_REVIEW_TOKEN),
      }),
      confirmed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "apply",
        schema: z.boolean().default(false),
      }),
      receipt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "applied",
        schema: billReceiptSchema,
      }),
    },
  }),
  successTypes: { title: "applied", description: "appliedHelp" },
  examples: {
    requests: { default: { token: "review-token", confirmed: true } },
    responses: {
      default: {
        receipt: {
          billId: exampleBill,
          alreadyApplied: false,
          bookNumber: "AP-2026-001",
          supplierNumber: "SUP-26-01",
          currency: "EUR",
          totals: { net: 100, tax: 23, gross: 123 },
        },
      },
    },
  },
});

export default { POST } as const;
