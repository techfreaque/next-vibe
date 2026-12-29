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

import { scopedTranslation } from "../../i18n";
import {
  allowedRoles,
  errorTypes,
  instalmentPlanViewSchema,
} from "./shared/fields";

const PlanWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InstalmentPlanWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "instalments", "[id]"],
  aliases: ["credit-control-instalment-plan"],
  title: "instalments.plansSection",
  titleShort: "instalments.plansSection",
  description: "instalments.description",
  category: "payments",
  icon: "calendar",
  tags: ["tags.payment", "tags.creditControl", "tags.instalments"],
  allowedRoles,
  ui: { kind: "record", recordOf: "instalment-plan", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: PlanWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.planId",
        schema: z.uuid(),
        hidden: true,
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.asOfDate",
        schema: z.iso.date().optional(),
        includeInCacheKey: true,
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
      plan: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planId",
        schema: instalmentPlanViewSchema,
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "instalments.loadSuccess",
    description: "instalments.description",
  },
  examples: {
    requests: { default: {} },
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000001" } },
    responses: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000002",
        canManage: true,
        plan: {
          id: "00000000-0000-4000-8000-000000000001",
          invoiceId: "00000000-0000-4000-8000-000000000003",
          invoiceNumber: "INV-001",
          planNumber: "PLAN-001",
          status: "ACTIVE",
          currency: "EUR",
          totalAgreedAmount: "200.00",
          totalPaidAmount: "0.00",
          totalRemainingAmount: "200.00",
          paidCount: 0,
          overdueCount: 0,
          instalments: [
            {
              index: 1,
              dueDate: "2026-07-01",
              amount: "200.00",
              status: "PENDING",
              paidAmount: "0.00",
            },
          ],
          note: null,
          revision: 1,
          createdAt: "2026-06-01T10:00:00.000Z",
          updatedAt: "2026-06-01T10:00:00.000Z",
        },
      },
    },
  },
});

export default { GET };
