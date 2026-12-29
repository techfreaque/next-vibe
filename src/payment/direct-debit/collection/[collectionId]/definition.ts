/**
 * One collection file: download it, see its invoices and record what the bank
 * sent back.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { DirectDebitItemStatus, SequenceType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  collectedItemSchema,
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COLLECTION_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_INVOICE_ID,
  EXAMPLE_ITEM_ID,
  EXAMPLE_MANDATE_ID,
} from "../../shared/endpoint-basics";

const CollectionRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CollectionRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "direct-debit", "collection", "[collectionId]"],
  aliases: ["direct-debit-collection-get"],
  allowedRoles: directDebitRoles,
  title: "collection.title" as const,
  titleShort: "collection.titleShort" as const,
  description: "collection.recordDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "record", recordOf: "direct-debit-collection", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: CollectionRecordWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      collectionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.collectionNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      collectionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.collectionNumber" as const,
        schema: z.string(),
      }),
      collectionDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.collectionDate" as const,
        schema: z.string(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.createdAt" as const,
        schema: z.string(),
      }),
      creditorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditorId" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fileName" as const,
        schema: z.string(),
      }),
      sha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sha256" as const,
        schema: z.string(),
      }),
      content: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.content" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(collectedItemSchema),
      }),
    },
  }),
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "collection.loaded" as const,
    description: "collection.recordDescription" as const,
  },
  examples: {
    urlPathParams: { default: { collectionId: EXAMPLE_COLLECTION_ID } },
    responses: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        collectionNumber: "DD-2026-0001",
        collectionDate: "2026-11-30",
        createdAt: "2026-11-27",
        creditorId: "DE98ZZZ09999999999",
        total: "240.00",
        currency: "EUR",
        fileName: "dd-2026-0001-pain.008.001.02.xml",
        sha256:
          "0000000000000000000000000000000000000000000000000000000000000000",
        content:
          '<?xml version="1.0" encoding="UTF-8"?>\n<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.008.001.02"></Document>\n',
        canManage: true,
        items: [
          {
            id: EXAMPLE_ITEM_ID,
            collectionId: EXAMPLE_COLLECTION_ID,
            collectionNumber: "DD-2026-0001",
            collectionDate: "2026-11-30",
            invoiceId: EXAMPLE_INVOICE_ID,
            invoiceNumber: "INV-2026-0090",
            invoicePaid: false,
            partnerName: "Example Customer GmbH",
            mandateId: EXAMPLE_MANDATE_ID,
            mandateReference: "MNDT-0001",
            amount: "240.00",
            currency: "EUR",
            sequenceType: SequenceType.FRST,
            status: DirectDebitItemStatus.SUBMITTED,
            returnReason: null,
          },
        ],
      },
    },
  },
});

export type CollectionRecordResponse = typeof GET.types.ResponseOutput;

export default { GET };
