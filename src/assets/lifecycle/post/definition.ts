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
import { assetDateSchema } from "../../schema";
import {
  ASSET_LIFECYCLE_EVENT_TYPES,
  POSTABLE_ASSET_LIFECYCLE_EVENT_TYPES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const lifecycleJournalLineSchema = z.object({
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  side: z.enum(["DEBIT", "CREDIT"]),
  amountCents: z.number().int().positive(),
  currency: z.string(),
});

const AssetLifecyclePostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetLifecyclePostWidget })),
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
] as const;

const EXAMPLE_EVENT_ID = "00000000-0000-4000-8000-000000000070";
const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000071";
const EXAMPLE_ASSET_ACCOUNT_ID = "00000000-0000-4000-8000-000000000072";
const EXAMPLE_CLEARING_ACCOUNT_ID = "00000000-0000-4000-8000-000000000073";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "lifecycle", "post"],
  aliases: ["assets-lifecycle-post"],
  allowedRoles: assetRoles,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "assets",
  icon: "book-open" as const,
  tags: ["tags.assets" as const, "tags.lifecycle" as const],
  ui: {
    kind: "action",
    recordOf: "fixed-asset-lifecycle-event",
    scope: "company",
  },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, taxPlanListDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../../tax-plan/list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(taxPlanListDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: AssetLifecyclePostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      eventType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.eventType" as const,
        options: [...eventTypeOptions],
        schema: z
          .enum(POSTABLE_ASSET_LIFECYCLE_EVENT_TYPES)
          .default("ACQUISITION_POST"),
      }),
      eventDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.eventDate" as const,
        schema: assetDateSchema,
      }),
      amountCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amountCents" as const,
        schema: z.coerce.number().int().positive(),
      }),
      accumulatedDepreciationCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.accumulatedDepreciationCents" as const,
        schema: z.coerce.number().int().nonnegative().default(0),
      }),
      proceedsCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.proceedsCents" as const,
        schema: z.coerce.number().int().nonnegative().default(0),
      }),
      assetAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.assetAccountId" as const,
        schema: z.uuid(),
      }),
      clearingAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.clearingAccountId" as const,
        schema: z.uuid().optional(),
      }),
      accumulatedDepAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.accumulatedDepAccountId" as const,
        schema: z.uuid().optional(),
      }),
      receivableOrClearingAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.receivableOrClearingAccountId" as const,
        schema: z.uuid().optional(),
      }),
      disposalGainAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.disposalGainAccountId" as const,
        schema: z.uuid().optional(),
      }),
      disposalLossAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.disposalLossAccountId" as const,
        schema: z.uuid().optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        placeholder: "placeholders.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.idempotencyKey" as const,
        placeholder: "placeholders.idempotencyKey" as const,
        schema: z.string().trim().min(1).max(128),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      assetIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      inventoryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assetId" as const,
        schema: z.string(),
      }),
      assetName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assetId" as const,
        schema: z.string(),
      }),
      eventTypeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.eventType" as const,
        schema: z.enum(ASSET_LIFECYCLE_EVENT_TYPES),
      }),
      eventDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.eventDate" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      amountCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amountCents" as const,
        schema: z.number().int().positive(),
      }),
      accumulatedDepreciationCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.accumulatedDepreciationCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      proceedsCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.proceedsCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      netBookValueCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netBookValueCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      gainOrLossCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.gainOrLossCents" as const,
        schema: z.number().int(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntry" as const,
        schema: z.string(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      totalDebitCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.totalDebit" as const,
        schema: z.number().int().positive(),
      }),
      totalCreditCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.totalCredit" as const,
        schema: z.number().int().positive(),
      }),
      postedLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntry" as const,
        schema: z.array(lifecycleJournalLineSchema),
      }),
      notesOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.notes" as const,
        schema: z.string().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "post.success" as const,
    description: "post.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: exampleCompanyId,
        assetId: exampleAssetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-01-15",
        amountCents: 1_200_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: EXAMPLE_ASSET_ACCOUNT_ID,
        clearingAccountId: EXAMPLE_CLEARING_ACCOUNT_ID,
        notes: "Initial capitalization",
        idempotencyKey: "asset-acq-2026-001",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_EVENT_ID,
        companyIdOut: exampleCompanyId,
        assetIdOut: exampleAssetId,
        inventoryNumber: "FA-001",
        assetName: "CNC Milling Machine",
        eventTypeOut: "ACQUISITION_POST",
        eventDateOut: "2026-01-15",
        currency: "EUR",
        amountCentsOut: 1_200_000,
        accumulatedDepreciationCentsOut: 0,
        proceedsCentsOut: 0,
        netBookValueCents: 1_200_000,
        gainOrLossCents: 0,
        journalEntryId: EXAMPLE_ENTRY_ID,
        journalEntryNumber: "JE-2026-0001",
        idempotentReplay: false,
        totalDebitCents: 1_200_000,
        totalCreditCents: 1_200_000,
        postedLines: [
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
        notesOut: "Initial capitalization",
        createdAt: "2026-01-15T10:00:00.000Z",
      },
    },
  },
});

export type AssetLifecyclePostRequest = typeof POST.types.RequestOutput;
export type AssetLifecyclePostResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
