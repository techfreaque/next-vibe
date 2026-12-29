import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import {
  allowedRoles,
  errorTypes,
  voucherSummarySchema,
} from "../shared/schema";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InternalVoucherRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  path: ["chart-of-accounts", "journal", "internal-voucher", "[id]"],
  method: Methods.GET,
  aliases: ["coa-internal-voucher-get"],
  allowedRoles,
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "accounting",
  subCategory: "Journal",
  icon: "file-text",
  tags: ["tags.journal", "tags.voucher"],
  ui: { kind: "record", recordOf: "internal-voucher", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    usage: { request: "urlPathParams", response: true },
    render: RecordWidget,
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        schema: z.uuid(),
      }),
      voucher: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.voucherNumber",
        schema: voucherSummarySchema,
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "list.success", description: "list.description" },
  examples: {
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000040" } },
    responses: {
      default: {
        voucher: {
          id: "00000000-0000-4000-8000-000000000040",
          companyId: "00000000-0000-4000-8000-000000000001",
          voucherNumber: "IV-2026-0001",
          voucherType: "ACCRUAL",
          accountingDate: "2026-03-31",
          currency: "EUR",
          description: "Monthly utility accrual",
          evidenceReference: "MEMO-2026-03",
          templateId: null,
          journalEntryId: "00000000-0000-4000-8000-000000000041",
          journalEntryNumber: "JE-2026-0001",
          periodId: "00000000-0000-4000-8000-000000000042",
          status: "POSTED",
          totalDebit: 500,
          totalCredit: 500,
          lines: [],
          createdAt: "2026-03-31T10:00:00.000Z",
        },
      },
    },
  },
});

export default { GET };
