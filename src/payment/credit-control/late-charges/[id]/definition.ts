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

import { scopedTranslation } from "../../i18n";
import {
  allowedRoles,
  errorTypes,
  lateChargeDraftItemSchema,
} from "./shared/fields";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LateChargeRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "late-charges", "[id]"],
  aliases: ["credit-control-late-charge"],
  title: "lateCharges.draftsSection",
  titleShort: "lateCharges.draftsSection",
  description: "lateCharges.description",
  category: "payments",
  icon: "scale",
  tags: ["tags.payment", "tags.creditControl", "tags.lateCharges"],
  allowedRoles,
  ui: { kind: "record", recordOf: "late-charge-draft", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: RecordWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.draftId",
        schema: z.uuid(),
        hidden: true,
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId",
        schema: z.uuid(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.disclaimer",
        schema: z.string(),
      }),
      draft: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.drafts",
        schema: lateChargeDraftItemSchema,
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "lateCharges.loadSuccess",
    description: "lateCharges.description",
  },
  examples: {
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000001" } },
    responses: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000002",
        canManage: true,
        disclaimer: "Check this calculation before charging fees.",
        draft: {
          id: "00000000-0000-4000-8000-000000000001",
          invoiceId: "00000000-0000-4000-8000-000000000003",
          invoiceNumber: "INV-001",
          asOfDate: "2026-07-01",
          daysOverdue: 30,
          principalAmount: "1000.00",
          currency: "EUR",
          regime: "STATUTORY_B2B_DRAFT",
          annualInterestRatePercent: "11.150",
          dayCountBasis: 365,
          interestAmount: "9.16",
          flatRecoveryAmount: "40.00",
          contractualPenaltyAmount: "0.00",
          totalChargeAmount: "49.16",
          status: "DRAFT",
          note: null,
          createdByUserId: null,
          createdAt: "2026-07-01T10:00:00.000Z",
        },
      },
    },
  },
});

export default { GET };
