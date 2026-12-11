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

import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_COUNT_ID,
  EXAMPLE_LINE_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { AssetCountResult } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  countHeaderSchema,
  countLineSchema,
  EXAMPLE_COUNT_HEADER,
} from "../fields";

const AssetCountDetailWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountDetailWidget })),
);

const countDetailSchema = countHeaderSchema.extend({
  companyId: z.uuid(),
  notes: z.string().nullable(),
  approvedAt: z.string().nullable(),
  approvalNote: z.string().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "register", "counts", "[countId]"],
  aliases: ["assets-count"],
  allowedRoles: registerRoles,
  title: "counts.detail.title" as const,
  titleShort: "counts.detail.titleShort" as const,
  description: "counts.detail.description" as const,
  category: "assets",
  icon: "square-check" as const,
  tags: ["tags.assets" as const, "tags.counts" as const],
  ui: { kind: "record", recordOf: "fixed-asset-count", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: AssetCountDetailWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      countId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.countNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      count: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.countNumber" as const,
        schema: countDetailSchema,
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(countLineSchema),
      }),
      missingCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.missingCost" as const,
        schema: z.array(z.object({ currency: z.string(), amount: z.string() })),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canRecord: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.detail.success" as const,
    description: "counts.detail.description" as const,
  },
  examples: {
    urlPathParams: { default: { countId: EXAMPLE_COUNT_ID } },
    responses: {
      default: {
        count: {
          ...EXAMPLE_COUNT_HEADER,
          companyId: EXAMPLE_COMPANY_ID,
          notes: null,
          approvedAt: null,
          approvalNote: null,
        },
        lines: [
          {
            id: EXAMPLE_LINE_ID,
            assetId: EXAMPLE_ASSET_ID,
            inventoryNumber: "FA-001",
            description: "Workshop drill",
            expectedLocation: "Workshop",
            expectedResponsible: "Alex Novak",
            bookCost: "1250.0000",
            currency: "EUR",
            result: AssetCountResult.MISSING,
            observedLocation: null,
            note: null,
            countedAt: "2026-12-31T09:00:00.000Z",
          },
        ],
        missingCost: [{ currency: "EUR", amount: "1250.0000" }],
        canManage: true,
        canRecord: true,
      },
    },
  },
});

export type AssetCountDetailResponse = typeof GET.types.ResponseOutput;
export type AssetCountDetailUrlParams = typeof GET.types.UrlVariablesOutput;

export default { GET };
