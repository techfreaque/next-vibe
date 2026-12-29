/**
 * Mutual AR/AP Offsetting Create Endpoint Definition
 * POST — creates a balanced DRAFT bilateral offset (`OFF-YYYY-NNNN`)
 * after validating same company, same currency, bilateral equality,
 * and live AR/AP open balances.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MUTUAL_OFFSET_SIDES, MUTUAL_OFFSET_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";
import { EXAMPLE_DISCLAIMER, EXAMPLE_LETTER } from "../shared/examples";

const MutualOffsetCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MutualOffsetCreateWidget })),
);

const receivableAllocationInputSchema = z.object({
  invoiceId: z.uuid(),
  allocatedCents: z.number().int().positive().max(99_999_999_999),
});

const payableAllocationInputSchema = z.object({
  billId: z.uuid(),
  allocatedCents: z.number().int().positive().max(99_999_999_999),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "offsetting", "create"],
  aliases: ["payment-offsetting-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-plus" as const,
  tags: [
    "tags.payment" as const,
    "tags.offsetting" as const,
    "tags.ar" as const,
    "tags.ap" as const,
    "tags.netting" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshOffsets } = await import("../shared/refresh");
        await refreshOffsets(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: MutualOffsetCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "create.fields.companyId.label" as const,
        description: "create.fields.companyId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      counterpartyName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.counterpartyName.label" as const,
        description: "create.fields.counterpartyName.description" as const,
        placeholder: "create.fields.counterpartyName.placeholder" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      counterpartyTaxId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.counterpartyTaxId.label" as const,
        description: "create.fields.counterpartyTaxId.description" as const,
        placeholder: "create.fields.counterpartyTaxId.placeholder" as const,
        schema: z.string().trim().max(64).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "create.fields.currency.label" as const,
        description: "create.fields.currency.description" as const,
        placeholder: "create.fields.currency.placeholder" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{3}$/),
      }),
      offsetDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.offsetDate.label" as const,
        description: "create.fields.offsetDate.description" as const,
        placeholder: "create.fields.offsetDate.placeholder" as const,
        schema: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/),
      }),
      arAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.arAccountId.label" as const,
        description: "create.fields.arAccountId.description" as const,
        schema: z.uuid().optional(),
      }),
      apAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.apAccountId.label" as const,
        description: "create.fields.apAccountId.description" as const,
        schema: z.uuid().optional(),
      }),
      writtenNoticeReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.writtenNoticeReference.label" as const,
        description:
          "create.fields.writtenNoticeReference.description" as const,
        placeholder:
          "create.fields.writtenNoticeReference.placeholder" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "create.fields.notes.label" as const,
        description: "create.fields.notes.description" as const,
        placeholder: "create.fields.notes.placeholder" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.idempotencyKey.label" as const,
        description: "create.fields.idempotencyKey.description" as const,
        placeholder: "create.fields.idempotencyKey.placeholder" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      receivableAllocations: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "create.fields.receivableAllocations.label" as const,
        description: "create.fields.receivableAllocations.description" as const,
        schema: z.array(receivableAllocationInputSchema).min(1).max(200),
      }),
      payableAllocations: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "create.fields.payableAllocations.label" as const,
        description: "create.fields.payableAllocations.description" as const,
        schema: z.array(payableAllocationInputSchema).min(1).max(200),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.id" as const,
        schema: z.uuid(),
      }),
      offsetNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.offsetNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.status" as const,
        schema: z.enum(MUTUAL_OFFSET_STATUSES),
      }),
      counterpartyNameResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.counterpartyName" as const,
        schema: z.string(),
      }),
      counterpartyTaxIdResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.counterpartyTaxId" as const,
        schema: z.string().nullable(),
      }),
      currencyResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.currency" as const,
        schema: z.string(),
      }),
      offsetDateResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.offsetDate" as const,
        schema: z.string(),
      }),
      totalOffsetCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.totalOffsetCents" as const,
        schema: z.number().int().positive(),
      }),
      totalOffsetFormatted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.totalOffsetFormatted" as const,
        schema: z.string(),
      }),
      arAccountIdResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      apAccountIdResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.idempotentReplay" as const,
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
      allocations: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            side: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.side" as const,
              schema: z.enum(MUTUAL_OFFSET_SIDES),
            }),
            invoiceId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            billId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            documentNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.documentNumber" as const,
              schema: z.string(),
            }),
            allocatedCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.allocatedFormatted" as const,
              schema: z.number().int().positive(),
            }),
            allocatedFormatted: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.allocatedFormatted" as const,
              schema: z.string(),
            }),
            openBeforeCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.openBeforeCents" as const,
              schema: z.number().int().nonnegative(),
            }),
            openBeforeFormatted: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.openBeforeFormatted" as const,
              schema: z.string(),
            }),
          },
        }),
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
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        counterpartyName: "Danube Partner s.r.o.",
        counterpartyTaxId: "SK2020123456",
        currency: "EUR",
        offsetDate: "2026-12-07",
        writtenNoticeReference: "NET-2026-01",
        notes: "Bilateral netting per agreement",
        idempotencyKey: "offset-2026-12-07-a",
        receivableAllocations: [
          {
            invoiceId: "11111111-1111-4111-8111-111111111111",
            allocatedCents: 60_000,
          },
        ],
        payableAllocations: [
          {
            billId: "22222222-2222-4222-8222-222222222222",
            allocatedCents: 60_000,
          },
        ],
      },
    },
    responses: {
      default: {
        id: "33333333-3333-4333-8333-333333333333",
        offsetNumber: "OFF-2026-0001",
        status: "DRAFT",
        counterpartyNameResponse: "Danube Partner s.r.o.",
        counterpartyTaxIdResponse: "SK2020123456",
        currencyResponse: "EUR",
        offsetDateResponse: "2026-12-07",
        totalOffsetCents: 60_000,
        totalOffsetFormatted: "600.00",
        arAccountIdResponse: "44444444-4444-4444-8444-444444444444",
        apAccountIdResponse: "55555555-5555-4555-8555-555555555555",
        idempotentReplay: false,
        noticeDisclaimer: EXAMPLE_DISCLAIMER,
        noticeMarkdown: EXAMPLE_LETTER,
        allocations: [
          {
            id: "66666666-6666-4666-8666-666666666666",
            side: "RECEIVABLE",
            invoiceId: "11111111-1111-4111-8111-111111111111",
            billId: null,
            documentNumber: "INV-2026-001",
            allocatedCents: 60_000,
            allocatedFormatted: "600.00",
            openBeforeCents: 100_000,
            openBeforeFormatted: "1000.00",
          },
          {
            id: "77777777-7777-4777-8777-777777777777",
            side: "PAYABLE",
            invoiceId: null,
            billId: "22222222-2222-4222-8222-222222222222",
            documentNumber: "BILL-2026-001",
            allocatedCents: 60_000,
            allocatedFormatted: "600.00",
            openBeforeCents: 60_000,
            openBeforeFormatted: "600.00",
          },
        ],
      },
    },
  },
});

export type MutualOffsetCreateRequestInput = typeof POST.types.RequestInput;
export type MutualOffsetCreateRequestOutput = typeof POST.types.RequestOutput;
export type MutualOffsetCreateResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
