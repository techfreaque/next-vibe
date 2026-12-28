/**
 * Build a SEPA direct debit collection file (pain.008) for the bank.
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
  ddDateSchema,
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COLLECTION_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_INVOICE_ID,
} from "../definition-shared";
import { SequenceType } from "../enum";
import { scopedTranslation } from "../i18n";

const CollectionWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitCollectionWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "direct-debit", "collection"],
  aliases: ["direct-debit-collection", "sepa-collection"],
  allowedRoles: directDebitRoles,
  title: "collection.title" as const,
  titleShort: "collection.titleShort" as const,
  description: "collection.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "download" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "action", job: "get-paid", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, overview] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(overview.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CollectionWidgetLazy,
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
      collectionDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.collectionDate" as const,
        description: "fields.collectionDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: ddDateSchema,
      }),
      excludeInvoices: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.excludeInvoices" as const,
        description: "fields.excludeInvoicesHint" as const,
        schema: z.string().trim().max(5000).optional(),
      }),
      preview: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.preview" as const,
        description: "fields.previewHint" as const,
        schema: z.boolean().default(true),
      }),

      existingCollectionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.existingCollectionId" as const,
        description: "fields.existingCollectionIdHint" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),

      collectionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      collectionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.collectionNumber" as const,
        schema: z.string().nullable(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.string(),
      }),
      itemCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.itemCount" as const,
        schema: z.number().int(),
      }),
      included: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.included" as const,
        schema: z.array(candidateSchema),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skipped" as const,
        schema: z.array(candidateSchema),
      }),
      fileName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fileName" as const,
        schema: z.string().nullable(),
      }),
      sha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sha256" as const,
        schema: z.string().nullable(),
      }),
      content: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.content" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "collection.success" as const,
    description: "collection.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        collectionDate: "2026-12-30",
        preview: false,
      },
    },
    responses: {
      default: {
        collectionId: EXAMPLE_COLLECTION_ID,
        collectionNumber: "DD-2026-0002",
        total: "240.00",
        itemCount: 1,
        included: [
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
        skipped: [],
        fileName: "dd-2026-0002-pain.008.001.02.xml",
        sha256:
          "0000000000000000000000000000000000000000000000000000000000000000",
        content:
          '<?xml version="1.0" encoding="UTF-8"?>\n<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.008.001.02"></Document>\n',
      },
    },
  },
});

export type DirectDebitCollectionRequest = typeof POST.types.RequestOutput;
export type DirectDebitCollectionResponse = typeof POST.types.ResponseOutput;

export default { POST };
