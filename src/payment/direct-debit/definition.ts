/**
 * Direct debit overview: creditor setup, mandates, what a collection on a
 * day would take, and past collection files.
 */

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
  candidateSchema,
  collectionItemSchema,
  collectionRowSchema,
  ddDateSchema,
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COLLECTION_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_INVOICE_ID,
  EXAMPLE_ITEM_ID,
  EXAMPLE_MANDATE_ID,
  EXAMPLE_PARTNER_ID,
  mandateRowSchema,
  profileSchema,
} from "./definition-shared";
import {
  DirectDebitItemStatus,
  MandateScheme,
  MandateStatus,
  SequenceType,
} from "./enum";
import { scopedTranslation } from "./i18n";

const DirectDebitWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitWidget })),
);

export const DIRECT_DEBIT_ALIAS = "direct-debit" as const;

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
  ui: { kind: "collection", job: "get-paid", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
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

      profile: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profile" as const,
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
      mandates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mandates" as const,
        schema: z.array(mandateRowSchema),
      }),
      candidates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.candidates" as const,
        schema: z.array(candidateSchema),
      }),
      collections: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.collections" as const,
        schema: z.array(collectionRowSchema),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(collectionItemSchema),
      }),
    },
  }),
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
        mandates: [
          {
            id: EXAMPLE_MANDATE_ID,
            partnerId: EXAMPLE_PARTNER_ID,
            partnerName: "Example Customer GmbH",
            reference: "MNDT-0001",
            scheme: MandateScheme.CORE,
            signedOn: "2026-11-02",
            debtorName: "Example Customer GmbH",
            iban: "AT611904300234573201",
            bic: null,
            status: MandateStatus.ACTIVE,
            lastCollectionOn: null,
            revokeReason: null,
          },
        ],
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
            total: "240.00",
            itemCount: 1,
            returnedCount: 0,
            fileName: "dd-2026-0001-pain.008.001.02.xml",
            createdAt: "2026-11-27",
          },
        ],
        items: [
          {
            id: EXAMPLE_ITEM_ID,
            collectionNumber: "DD-2026-0001",
            invoiceNumber: "INV-2026-0090",
            partnerName: "Example Customer GmbH",
            amount: "240.00",
            sequenceType: SequenceType.FRST,
            status: DirectDebitItemStatus.SUBMITTED,
            returnReason: null,
          },
        ],
      },
    },
  },
});

export type DirectDebitRequest = typeof GET.types.RequestOutput;
export type DirectDebitResponse = typeof GET.types.ResponseOutput;

export default { GET };
