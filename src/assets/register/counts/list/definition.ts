import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EXAMPLE_COMPANY_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { AssetCountStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import countDetail from "../[countId]/definition";
import {
  countHeaderSchema,
  countTalliesSchema,
  EXAMPLE_COUNT_HEADER,
  EXAMPLE_TALLIES,
} from "../fields";

const AssetCountsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountsWidget })),
);

const AssetCountsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetCountsControls })),
);

export const ASSET_COUNTS_ALIAS = "assets-counts" as const;

const fields = customWidgetObject({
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
    counts: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.countNumber" as const,
            hidden: true,
            schema: countHeaderSchema.shape.id,
          }),
          countNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.countNumber" as const,
            schema: countHeaderSchema.shape.countNumber,
          }),
          countDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.countDate" as const,
            schema: countHeaderSchema.shape.countDate,
          }),
          scopeLocation: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.location" as const,
            schema: countHeaderSchema.shape.scopeLocation,
          }),
          scopeDepartment: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.department" as const,
            schema: countHeaderSchema.shape.scopeDepartment,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...AssetCountStatusOptions],
            schema: countHeaderSchema.shape.status,
          }),
          expected: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.expected" as const,
            schema: countTalliesSchema.shape.expected,
          }),
          pending: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.pending" as const,
            schema: countTalliesSchema.shape.pending,
          }),
          found: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.found" as const,
            schema: countTalliesSchema.shape.found,
          }),
          moved: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.moved" as const,
            schema: countTalliesSchema.shape.moved,
          }),
          damaged: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.damaged" as const,
            schema: countTalliesSchema.shape.damaged,
          }),
          missing: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.missing" as const,
            schema: countTalliesSchema.shape.missing,
          }),
          unregistered: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.unregistered" as const,
            schema: countTalliesSchema.shape.unregistered,
          }),
        },
      }),
    }),
  },
});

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
  ui: {
    kind: "collection",
    recordOf: "fixed-asset-count",
    scope: "company",
    view: {
      rows: "counts",
      identity: "id",
      title: "countNumber",
      presentation: {
        priority: ["countDate", "scopeLocation", "status", "missing"],
      },
      columns: [
        "countNumber",
        "countDate",
        "scopeLocation",
        "scopeDepartment",
        "expected",
        "pending",
        "missing",
        "moved",
        "status",
      ],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      empty: { title: "counts.list.empty", hint: "counts.list.emptyMessage" },
      controls: AssetCountsControls,
      open: resourceViewRef(fields, "counts", countDetail.GET, {
        urlPathParams: { countId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "counts.list.success" as const,
    description: "counts.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canManage: true,
        counts: [{ ...EXAMPLE_COUNT_HEADER, ...EXAMPLE_TALLIES }],
      },
    },
  },
});

export type AssetCountsRequest = typeof GET.types.RequestOutput;
export type AssetCountsResponse = typeof GET.types.ResponseOutput;

export default { GET };
