/**
 * One mandate: what the customer signed, whether it still holds, and what was
 * collected with it.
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

import {
  DirectDebitItemStatus,
  MandateScheme,
  MandateStatus,
  SequenceType,
} from "../../enum";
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
  EXAMPLE_PARTNER_ID,
  mandateRowSchema,
} from "../../shared/endpoint-basics";

const MandateRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MandateRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "direct-debit", "mandate", "[mandateId]"],
  aliases: ["direct-debit-mandate-get"],
  allowedRoles: directDebitRoles,
  title: "mandate.title" as const,
  titleShort: "mandate.titleShort" as const,
  description: "mandate.recordDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "record", recordOf: "direct-debit-mandate", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: MandateRecordWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      mandateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.mandateId" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      mandate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mandateId" as const,
        schema: mandateRowSchema,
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
    title: "mandate.loaded" as const,
    description: "mandate.recordDescription" as const,
  },
  examples: {
    urlPathParams: { default: { mandateId: EXAMPLE_MANDATE_ID } },
    responses: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        mandate: {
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
          revokedOn: null,
          revokeReason: null,
          note: null,
        },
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

export type MandateRecordResponse = typeof GET.types.ResponseOutput;

export default { GET };
