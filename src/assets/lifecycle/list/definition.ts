import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import journalEntry from "@/chart-of-accounts/journal/[entryId]/get/definition";

import {
  assetRoles,
  exampleAssetId,
  exampleCompanyId,
} from "../../endpoint-fields";
import { ASSET_LIFECYCLE_EVENT_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";
import { ASSET_LIFECYCLE_LIST_ALIAS } from "./layout";

const AssetLifecycleListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetLifecycleListWidget })),
);

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

const eventTypeOptions = [
  {
    value: "ACQUISITION_POST",
    label: "eventType.ACQUISITION_POST" as const,
  },
  {
    value: "TECHNICAL_IMPROVEMENT",
    label: "eventType.TECHNICAL_IMPROVEMENT" as const,
  },
  {
    value: "DISPOSAL_SALE",
    label: "eventType.DISPOSAL_SALE" as const,
  },
  {
    value: "DISPOSAL_SCRAP",
    label: "eventType.DISPOSAL_SCRAP" as const,
  },
  {
    value: "LOW_VALUE_EXPENSE",
    label: "eventType.LOW_VALUE_EXPENSE" as const,
  },
] as const;

const LifecycleControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LifecycleControls })),
);

const EXAMPLE_EVENT_ID = "00000000-0000-4000-8000-000000000070";
const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000071";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.eventDate",
});

const fields = customWidgetObject({
  render: AssetLifecycleListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.eventDate",
      figures: "fields.amount",
    }),
    lifecycleAmounts: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.lifecycleAmounts",
    }),
    lifecycleGainOrLoss: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.lifecycleGainOrLoss",
    }),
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
    assetId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.assetId" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../list/definition")).default.GET,
      labelField: "name",
    }),
    eventType: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.eventType" as const,
      includeInCacheKey: true,
      options: [...eventTypeOptions],
      schema: z.enum(ASSET_LIFECYCLE_EVENT_TYPES).optional(),
    }),
    scopeCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency" as const,
      schema: z.string(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.total" as const,
      schema: z.number().int().nonnegative(),
    }),
    events: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.journalEntry" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          assetId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assetId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          journalEntryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.journalEntry" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          assetName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assetId" as const,
            schema: z.string(),
          }),
          inventoryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.inventoryNumber" as const,
            schema: z.string(),
          }),
          eventType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.eventType" as const,
            options: [...eventTypeOptions],
            schema: z.enum(ASSET_LIFECYCLE_EVENT_TYPES),
          }),
          eventDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.eventDate" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.amount" as const,
            schema: z.number(),
          }),
          netBookValue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.netBookValueCents" as const,
            schema: z.number(),
          }),
          gainOrLoss: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.gainOrLossCents" as const,
            schema: z.number(),
          }),
          journalEntryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.journalEntry" as const,
            schema: z.string(),
          }),
          notes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.notes" as const,
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "lifecycle", "list"],
  aliases: [ASSET_LIFECYCLE_LIST_ALIAS],
  allowedRoles: assetRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "assets",
  icon: "layers" as const,
  tags: ["tags.assets" as const, "tags.lifecycle" as const],
  ui: {
    kind: "collection",
    recordOf: "fixed-asset-lifecycle-event",
    scope: "company",
    view: {
      rows: "events",
      identity: "id",
      title: "assetName",
      presentation: {
        reference: "inventoryNumber",
        priority: ["eventDate", "eventType", "journalEntryNumber", "amount"],
      },
      columns: [
        "eventDate",
        "assetName",
        "inventoryNumber",
        "eventType",
        "journalEntryNumber",
        "amount",
        "netBookValue",
        "gainOrLoss",
      ],
      money: [{ field: "netBookValue", currency: "currency" }],
      sums: [
        { field: "amount", currency: "currency", selectionOnly: true },
        { field: "gainOrLoss", currency: "currency", selectionOnly: true },
      ],
      filters: ["eventType", "assetId"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["eventType", "assetId"],
      empty: { title: "list.emptyTitle", hint: "list.emptyDescription" },
      controls: LifecycleControls,
      open: resourceViewRef(fields, "events", journalEntry.GET, {
        urlPathParams: { entryId: "journalEntryId" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: exampleCompanyId },
    },
    responses: {
      default: {
        scopeCompanyId: exampleCompanyId,
        currency: "EUR",
        canWrite: true,
        total: 1,
        events: [
          {
            id: EXAMPLE_EVENT_ID,
            assetId: exampleAssetId,
            journalEntryId: EXAMPLE_ENTRY_ID,
            assetName: "CNC Milling Machine",
            inventoryNumber: "FA-001",
            eventType: "ACQUISITION_POST",
            eventDate: "2026-01-15",
            currency: "EUR",
            amount: 12_000,
            netBookValue: 12_000,
            gainOrLoss: 0,
            journalEntryNumber: "JE-2026-0001",
            notes: "Initial capitalization",
          },
        ],
      },
    },
  },
});

export type AssetLifecycleListRequest = typeof GET.types.RequestOutput;
export type AssetLifecycleListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
