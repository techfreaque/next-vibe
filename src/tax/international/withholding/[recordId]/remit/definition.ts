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

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { taxAllowedRoles } from "../../../../allowed-roles";
import { scopedTranslation } from "../../../i18n";
import {
  EXAMPLE_RECORD_ID,
  intlTaxErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  EXAMPLE_RECORD,
  withholdingRecordSchema,
} from "../../shared/record-fields";

const WithholdingRemitWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingRemitWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["tax", "international", "withholding", "[recordId]", "remit"],
  allowedRoles: taxAllowedRoles,
  title: "withholdingRemit.title" as const,
  titleShort: "withholdingRemit.titleShort" as const,
  description: "withholdingRemit.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "check-circle" as const,
  tags: ["tags.tax" as const, "tags.withholding" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshWithholding } = await import("../../shared/refresh");
        await refreshWithholding(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: WithholdingRemitWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      recordId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.records" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      settledOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.settledOn" as const,
        schema: accountingDateSchema,
      }),
      settlementRef: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.settlementRef" as const,
        schema: z.string().trim().min(1).max(200),
      }),

      record: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.records" as const,
        schema: withholdingRecordSchema,
      }),
    },
  }),
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "withholdingRemit.success" as const,
    description: "withholdingRemit.description" as const,
  },
  examples: {
    requests: {
      default: {
        settledOn: new Date("2026-04-14"),
        settlementRef: "Bank transfer 2026-04-14",
      },
    },
    urlPathParams: { default: { recordId: EXAMPLE_RECORD_ID } },
    responses: {
      default: {
        record: {
          ...EXAMPLE_RECORD,
          status: "enums.status.remitted",
          settledOn: "2026-04-14",
          settlementRef: "Bank transfer 2026-04-14",
        },
      },
    },
  },
});

export type WithholdingRemitRequest = typeof POST.types.RequestOutput;
export type WithholdingRemitResponse = typeof POST.types.ResponseOutput;
export type WithholdingRemitUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
