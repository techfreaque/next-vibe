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
  dimensionItemSchema,
  dimensionRuleItemSchema,
  errorTypes,
} from "../shared/schema";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DimensionRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "dimensions", "manage", "[id]"],
  aliases: ["coa-dimensions-get"],
  allowedRoles,
  title: "manage.title",
  titleShort: "manage.titleShort",
  description: "manage.description",
  category: "accounting",
  subCategory: "Accounts",
  icon: "layers",
  tags: ["tags.accounting", "tags.dimensions"],
  ui: { kind: "record", recordOf: "accounting-dimension", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: RecordWidget,
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        includeInCacheKey: true,
        label: "fields.companyId",
        schema: z.uuid(),
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        includeInCacheKey: true,
        label: "fields.action",
        schema: z.enum(["dimension", "rule"]),
      }),
      dimension: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: dimensionItemSchema.nullable(),
      }),
      rule: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: dimensionRuleItemSchema.nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "manage.success", description: "manage.description" },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        kind: "dimension",
      },
    },
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000101" } },
    responses: {
      default: {
        dimension: {
          id: "00000000-0000-4000-8000-000000000101",
          companyId: "00000000-0000-4000-8000-000000000001",
          dimensionType: "COST_CENTRE",
          code: "CC-100",
          name: "Engineering",
          description: null,
          isActive: true,
          allocationCount: 0,
          ruleCount: 0,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
        rule: null,
        canWrite: true,
      },
    },
  },
});

export type DimensionRecordRequest = typeof GET.types.RequestOutput;
export type DimensionRecordResponse = typeof GET.types.ResponseOutput;
export default { GET };
