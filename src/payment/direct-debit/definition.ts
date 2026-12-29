/**
 * Direct debit: the collection files of a company, what is ready to be
 * collected next, and what still has to be set up. A row opens its file.
 */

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

import collectionGet from "./collection/[collectionId]/definition";
import { SequenceType } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  candidateSchema,
  collectionRowSchema,
  ddDateSchema,
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COLLECTION_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_INVOICE_ID,
  profileSchema,
} from "./shared/endpoint-basics";

const DirectDebitWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitWidget })),
);

const DirectDebitControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitControls })),
);

export const DIRECT_DEBIT_ALIAS = "direct-debit" as const;

const fields = customWidgetObject({
  render: DirectDebitWidgetLazy,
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
    collectionDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.collectionDate" as const,
      description: "fields.collectionDateHint" as const,
      placeholder: "fields.datePlaceholder" as const,
      includeInCacheKey: true,
      schema: ddDateSchema.optional(),
    }),
    withReturns: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.withReturns" as const,
      description: "fields.withReturnsHint" as const,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),

    profile: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.rules" as const,
      schema: profileSchema,
    }),
    collectionDateOut: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.collectionDate" as const,
      schema: z.string(),
    }),
    creditorId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.creditorId" as const,
      schema: z.string().nullable(),
    }),
    creditorIban: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.creditorIban" as const,
      schema: z.string().nullable(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    canSetup: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    activeMandates: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "mandates.title" as const,
      schema: z.number().int().nonnegative(),
    }),
    withReturnsCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.withReturns" as const,
      schema: z.number().int().nonnegative(),
    }),
    candidates: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.candidates" as const,
      schema: z.array(candidateSchema),
    }),
    collections: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: collectionRowSchema.shape.id,
          }),
          collectionNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.collectionNumber" as const,
            schema: collectionRowSchema.shape.collectionNumber,
          }),
          collectionDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.collectionDate" as const,
            fieldType: FieldDataType.DATE,
            schema: collectionRowSchema.shape.collectionDate,
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.createdAt" as const,
            fieldType: FieldDataType.DATE,
            schema: collectionRowSchema.shape.createdAt,
          }),
          itemCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.itemCount" as const,
            schema: collectionRowSchema.shape.itemCount,
          }),
          returnedCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.returnedCount" as const,
            schema: collectionRowSchema.shape.returnedCount,
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.total" as const,
            schema: collectionRowSchema.shape.total,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: collectionRowSchema.shape.currency,
          }),
          fileName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.fileName" as const,
            schema: collectionRowSchema.shape.fileName,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "direct-debit"],
  aliases: [DIRECT_DEBIT_ALIAS, "sepa-direct-debit"],
  allowedRoles: directDebitRoles,
  title: "overview.title" as const,
  titleShort: "overview.titleShort" as const,
  description: "overview.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "banknote" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: {
    kind: "collection",
    recordOf: "direct-debit-collection",
    job: "get-paid",
    scope: "company",
    view: {
      rows: "collections",
      identity: "id",
      title: "collectionNumber",
      presentation: { priority: ["collectionDate", "total", "returnedCount"] },
      columns: [
        "collectionNumber",
        "collectionDate",
        "createdAt",
        "itemCount",
        "returnedCount",
        "total",
      ],
      money: [{ field: "total", currency: "currency" }],
      filters: ["withReturns"],
      paging: { kind: "complete", max: 5000 },
      calendar: { basis: "date", field: "collectionDate" },
      company: { request: "companyId" },
      savable: ["withReturns"],
      presets: [
        {
          id: "returns",
          title: "fields.withReturns",
          request: { withReturns: true },
          count: "withReturnsCount",
        },
      ],
      create: false,
      empty: { title: "overview.empty", hint: "overview.emptyHint" },
      controls: DirectDebitControls,
      open: resourceViewRef(fields, "collections", collectionGet.GET, {
        urlPathParams: { collectionId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "overview.success" as const,
    description: "overview.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, collectionDate: "2026-12-30" },
    },
    responses: {
      default: {
        profile: {
          country: "SK",
          available: true,
          currency: "EUR",
          preNotificationDays: 14,
          leadBusinessDays: 1,
          mandateExpiryMonths: 36,
          earliestCollectionDate: "2026-12-14",
          legalBasis: "EPC SEPA Direct Debit Core and B2B rulebooks",
        },
        collectionDateOut: "2026-12-30",
        creditorId: "DE98ZZZ09999999999",
        creditorIban: "DE89370400440532013000",
        canManage: true,
        canSetup: true,
        activeMandates: 1,
        withReturnsCount: 0,
        candidates: [
          {
            invoiceId: EXAMPLE_INVOICE_ID,
            invoiceNumber: "INV-2026-0101",
            invoiceDate: "2026-12-01",
            dueDate: "2026-12-15",
            partnerName: "Example Customer GmbH",
            currency: "EUR",
            amount: "240.00",
            mandateReference: "MNDT-0001",
            sequenceType: SequenceType.FRST,
            skipReason: null,
          },
        ],
        collections: [
          {
            id: EXAMPLE_COLLECTION_ID,
            collectionNumber: "DD-2026-0001",
            collectionDate: "2026-11-30",
            createdAt: "2026-11-27",
            itemCount: 1,
            returnedCount: 0,
            total: "240.00",
            currency: "EUR",
            fileName: "dd-2026-0001-pain.008.001.02.xml",
          },
        ],
      },
    },
  },
});

export type DirectDebitRequest = typeof GET.types.RequestOutput;
export type DirectDebitResponse = typeof GET.types.ResponseOutput;

export default { GET };
