/** One offset: its documents, the letter to the other business and its state. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MUTUAL_OFFSET_SIDES, MUTUAL_OFFSET_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";
import { EXAMPLE_DISCLAIMER, EXAMPLE_LETTER } from "../shared/examples";

const MutualOffsetRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MutualOffsetRecordWidget })),
);

const allocationSchema = z.object({
  id: z.uuid(),
  side: z.enum(MUTUAL_OFFSET_SIDES),
  invoiceId: z.uuid().nullable(),
  billId: z.uuid().nullable(),
  documentNumber: z.string(),
  openBefore: z.string(),
  amount: z.string(),
  journalEntryId: z.uuid().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "offsetting", "[offsetId]"],
  aliases: ["payment-offsetting-get"],
  title: "record.title" as const,
  titleShort: "record.title" as const,
  description: "record.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "repeat" as const,
  tags: ["tags.payment" as const, "tags.offsetting" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "record", recordOf: "mutual-offset", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },

  fields: customWidgetObject({
    render: MutualOffsetRecordWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      offsetId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "record.title" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      offsetNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.offsetNumber" as const,
        schema: z.string(),
      }),
      counterpartyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.counterpartyName" as const,
        schema: z.string(),
      }),
      counterpartyTaxId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.counterpartyTaxId" as const,
        schema: z.string().nullable(),
      }),
      offsetDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.offsetDate" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.totalOffsetFormatted" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.currency" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.status" as const,
        schema: z.enum(MUTUAL_OFFSET_STATUSES),
      }),
      writtenNoticeReference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.fields.writtenNoticeReference.label" as const,
        schema: z.string().nullable(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.notes" as const,
        schema: z.string().nullable(),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.postedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      reversedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.reversedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.createdAt" as const,
        schema: z.coerce.date(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      noticeDisclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      noticeMarkdown: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      allocations: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "record.documents" as const,
        schema: z.array(allocationSchema),
      }),
    },
  }),

  errorTypes: {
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
  },

  successTypes: {
    title: "record.loaded" as const,
    description: "record.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { offsetId: "33333333-3333-4333-8333-333333333333" },
    },
    responses: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        offsetNumber: "OFF-2026-0001",
        counterpartyName: "Danube Partner s.r.o.",
        counterpartyTaxId: "SK2020123456",
        offsetDate: "2026-12-07",
        total: "600.00",
        currency: "EUR",
        status: "DRAFT",
        writtenNoticeReference: "NET-2026-01",
        notes: null,
        postedAt: null,
        reversedAt: null,
        createdAt: new Date("2026-12-07T10:00:00.000Z"),
        canManage: true,
        noticeDisclaimer: EXAMPLE_DISCLAIMER,
        noticeMarkdown: EXAMPLE_LETTER,
        allocations: [
          {
            id: "66666666-6666-4666-8666-666666666666",
            side: "RECEIVABLE",
            invoiceId: "11111111-1111-4111-8111-111111111111",
            billId: null,
            documentNumber: "INV-2026-001",
            openBefore: "1000.00",
            amount: "600.00",
            journalEntryId: null,
          },
          {
            id: "77777777-7777-4777-8777-777777777777",
            side: "PAYABLE",
            invoiceId: null,
            billId: "22222222-2222-4222-8222-222222222222",
            documentNumber: "BILL-2026-001",
            openBefore: "600.00",
            amount: "600.00",
            journalEntryId: null,
          },
        ],
      },
    },
  },
});

export type MutualOffsetRecord = typeof GET.types.ResponseOutput;

export default { GET };
