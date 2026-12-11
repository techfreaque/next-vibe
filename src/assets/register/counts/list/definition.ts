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
  EXAMPLE_COMPANY_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";
import { countHeaderSchema, EXAMPLE_COUNT_HEADER } from "../fields";

const AssetCountsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountsWidget })),
);

export const ASSET_COUNTS_ALIAS = "assets-counts" as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "register", "counts", "list"],
  aliases: [ASSET_COUNTS_ALIAS],
  allowedRoles: registerRoles,
  title: "counts.list.title" as const,
  titleShort: "counts.list.titleShort" as const,
  description: "counts.list.description" as const,
  category: "assets",
  icon: "square-check" as const,
  tags: ["tags.assets" as const, "tags.counts" as const],
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: AssetCountsWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      counts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.counts" as const,
        schema: z.array(countHeaderSchema),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.list.success" as const,
    description: "counts.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: { canManage: true, counts: [EXAMPLE_COUNT_HEADER] },
    },
  },
});

export type AssetCountsRequest = typeof GET.types.RequestOutput;
export type AssetCountsResponse = typeof GET.types.ResponseOutput;

export default { GET };
