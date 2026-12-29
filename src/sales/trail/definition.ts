/**
 * Course of a sale
 * GET: every record of the sale a deal, quote, order or invoice belongs to, in
 * order, with its state in plain words.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  SaleStepKind,
  SaleStepKindDB,
  SaleStepKindOptions,
  SaleStepStatus,
  SaleStepStatusDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
} from "../order/shared/endpoint-basics";

const TrailWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SaleTrailWidget })),
);

const stepSchema = z.object({
  id: z.uuid(),
  kind: z.enum(SaleStepKindDB),
  /** The record that shows this step: a delivery opens its order. */
  recordId: z.uuid(),
  name: z.string(),
  status: z.enum(SaleStepStatusDB).nullable(),
  amount: z.number().nullable(),
  currency: z.string().nullable(),
  date: dateSchema.nullable(),
  current: z.boolean(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "trail"],
  aliases: ["sales-trail"],
  allowedRoles: salesAllowedRoles,
  title: "saleTrail.title" as const,
  titleShort: "saleTrail.titleShort" as const,
  description: "saleTrail.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "git-branch",
  tags: ["tags.sales" as const, "tags.order" as const],
  options: { autoFetchRequires: ["recordId"] },
  fields: customWidgetObject({
    render: TrailWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      recordType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.recordType.label" as const,
        description: "fields.recordType.description" as const,
        options: SaleStepKindOptions,
        schema: z.enum(SaleStepKindDB).default(SaleStepKind.ORDER),
        includeInCacheKey: true,
      }),
      recordId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.recordId.label" as const,
        description: "fields.recordId.description" as const,
        schema: z.uuid(),
        includeInCacheKey: true,
      }),
      steps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.steps" as const,
        schema: z.array(stepSchema),
      }),
    },
  }),
  errorTypes: salesErrorTypes,
  successTypes: {
    title: "saleTrail.success.title" as const,
    description: "saleTrail.success.description" as const,
  },
  examples: {
    requests: {
      default: {
        recordType: SaleStepKind.ORDER,
        recordId: SALES_EXAMPLE_IDS.order,
      },
    },
    responses: {
      default: {
        steps: [
          {
            id: SALES_EXAMPLE_IDS.order,
            kind: SaleStepKind.ORDER,
            recordId: SALES_EXAMPLE_IDS.order,
            name: "SO-2026-0001",
            status: SaleStepStatus.DELIVERED,
            amount: 963.9,
            currency: "EUR",
            date: new Date("2026-12-07T09:00:00.000Z"),
            current: true,
          },
          {
            id: SALES_EXAMPLE_IDS.invoice,
            kind: SaleStepKind.INVOICE,
            recordId: SALES_EXAMPLE_IDS.invoice,
            name: "INV-000042",
            status: SaleStepStatus.UNPAID,
            amount: 963.9,
            currency: "EUR",
            date: new Date("2026-12-08T10:00:00.000Z"),
            current: false,
          },
        ],
      },
    },
  },
});

export type SaleTrailRequestOutput = typeof GET.types.RequestOutput;
export type SaleTrailResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
