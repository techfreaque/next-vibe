import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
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
  assetRoles,
  exampleAssetId,
  exampleCompanyId,
} from "../../endpoint-fields";
import { ASSET_LIFECYCLE_EVENT_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";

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

export const lifecycleJournalLineSchema = z.object({
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  side: z.enum(["DEBIT", "CREDIT"]),
  amountCents: z.number().int().positive(),
  currency: z.string(),
});

export const lifecycleEventItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  assetId: z.uuid(),
  inventoryNumber: z.string(),
  assetName: z.string(),
  eventType: z.enum(ASSET_LIFECYCLE_EVENT_TYPES),
  eventDate: z.string(),
  currency: z.string(),
  amountCents: z.number().int().positive(),
  accumulatedDepreciationCents: z.number().int().nonnegative(),
  proceedsCents: z.number().int().nonnegative(),
  netBookValueCents: z.number().int().nonnegative(),
  gainOrLossCents: z.number().int(),
  journalEntryId: z.uuid(),
  journalEntryNumber: z.string(),
  notes: z.string().nullable(),
  idempotencyKey: z.string(),
  lines: z.array(lifecycleJournalLineSchema),
  createdAt: z.string(),
});

const EXAMPLE_EVENT_ID = "00000000-0000-4000-8000-000000000070";
const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000071";
const EXAMPLE_ASSET_ACCOUNT_ID = "00000000-0000-4000-8000-000000000072";
const EXAMPLE_CLEARING_ACCOUNT_ID = "00000000-0000-4000-8000-000000000073";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "lifecycle", "list"],
  aliases: ["assets-lifecycle-list"],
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
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: AssetLifecycleListWidgetLazy,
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
      events: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.events" as const,
        schema: z.array(lifecycleEventItemSchema),
      }),
    },
  }),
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
            companyId: exampleCompanyId,
            assetId: exampleAssetId,
            inventoryNumber: "FA-001",
            assetName: "CNC Milling Machine",
            eventType: "ACQUISITION_POST",
            eventDate: "2026-01-15",
            currency: "EUR",
            amountCents: 1_200_000,
            accumulatedDepreciationCents: 0,
            proceedsCents: 0,
            netBookValueCents: 1_200_000,
            gainOrLossCents: 0,
            journalEntryId: EXAMPLE_ENTRY_ID,
            journalEntryNumber: "JE-2026-0001",
            notes: "Initial capitalization",
            idempotencyKey: "asset-acq-2026-001",
            lines: [
              {
                accountId: EXAMPLE_ASSET_ACCOUNT_ID,
                accountCode: "022",
                accountName: "Machinery and equipment",
                side: "DEBIT",
                amountCents: 1_200_000,
                currency: "EUR",
              },
              {
                accountId: EXAMPLE_CLEARING_ACCOUNT_ID,
                accountCode: "042",
                accountName: "Fixed asset acquisition clearing",
                side: "CREDIT",
                amountCents: 1_200_000,
                currency: "EUR",
              },
            ],
            createdAt: "2026-01-15T10:00:00.000Z",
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
