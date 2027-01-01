/**
 * Payment Batch Create Endpoint Definition
 * POST: put supplier bills into one payment run. With `items` or `billIds` it
 * pays exactly those; without them it pays what the payment plan has due by the
 * execution date (or the `selectedBillIds`) and names what it leaves out.
 * With `batchId` it changes that run instead of adding one.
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

import { PaymentBatchStatusDB } from "../enum";
import { scopedTranslation } from "../i18n";
import { billProblemSchema, paymentProblemSchema } from "../problems";

const PaymentBatchCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchCreateWidget })),
);

const paymentBatchItemInputSchema = z.object({
  billId: z.uuid(),
  amount: z.number().positive().max(999_999_999_999.99).optional(),
  creditorIban: z.string().trim().min(1).max(42).optional(),
  creditorBic: z.string().trim().max(11).optional(),
  remittanceInfo: z.string().trim().max(140).optional(),
  endToEndId: z.string().trim().max(35).optional(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-batch", "create"],
  aliases: ["payment-batch-create", "payment-plan-release"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-plus" as const,
  tags: [
    "tags.payment" as const,
    "tags.bill" as const,
    "tags.ap" as const,
    "tags.paymentBatch" as const,
    "tags.sepa" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: {
    kind: "action",
    recordOf: "payment-batch",
    job: "pay-bills",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) =>
        (await import("../[batchId]/shared/refresh")).refreshPaymentRun(logger),
    },
  },

  fields: customWidgetObject({
    render: PaymentBatchCreateWidgetLazy,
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
      batchId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "create.fields.batchId.label" as const,
        description: "create.fields.batchId.description" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      expectedRevision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "approve.fields.expectedRevision.label" as const,
        description: "approve.fields.expectedRevision.description" as const,
        hidden: true,
        schema: z.number().int().min(1).optional(),
      }),
      requestedExecutionDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.requestedExecutionDate.label" as const,
        description:
          "create.fields.requestedExecutionDate.description" as const,
        placeholder:
          "create.fields.requestedExecutionDate.placeholder" as const,
        schema: z
          .string()
          .trim()
          .regex(/^\d{4}-\d{2}-\d{2}$/),
      }),
      debtorName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.debtorName.label" as const,
        description: "create.fields.debtorName.description" as const,
        placeholder: "create.fields.debtorName.placeholder" as const,
        schema: z.string().trim().min(1).max(70).optional(),
      }),
      debtorIban: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.debtorIban.label" as const,
        description: "create.fields.debtorIban.description" as const,
        placeholder: "create.fields.debtorIban.placeholder" as const,
        schema: z.string().trim().min(1).max(42).optional(),
      }),
      debtorBic: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.debtorBic.label" as const,
        description: "create.fields.debtorBic.description" as const,
        placeholder: "create.fields.debtorBic.placeholder" as const,
        schema: z.string().trim().max(11).optional(),
      }),
      selectedBillIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "create.titleShort",
        description: "create.fields.selectedBillIds.description" as const,
        hidden: true,
        schema: z.array(z.uuid()).min(1).max(500).optional(),
      }),
      paymentCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "create.fields.paymentCurrency.label" as const,
        description: "create.fields.paymentCurrency.description" as const,
        schema: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{3}$/)
          .transform((value) => value.toUpperCase())
          .optional(),
      }),
      billIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "create.fields.billIds.label" as const,
        description: "create.fields.billIds.description" as const,
        schema: z.array(z.uuid()).max(500).optional(),
      }),
      items: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "create.fields.items.label" as const,
        description: "create.fields.items.description" as const,
        schema: z.array(paymentBatchItemInputSchema).max(500).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "create.fields.idempotencyKey.label" as const,
        description: "create.fields.idempotencyKey.description" as const,
        placeholder: "create.fields.idempotencyKey.placeholder" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      saveAsDraft: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "create.fields.saveAsDraft.label" as const,
        description: "create.fields.saveAsDraft.description" as const,
        schema: z.boolean().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "create.fields.dryRun.label" as const,
        description: "create.fields.dryRun.description" as const,
        schema: z.boolean().optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.id" as const,
        schema: z.uuid().nullable(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.status" as const,
        schema: z.enum(PaymentBatchStatusDB),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.currency" as const,
        schema: z.string(),
      }),
      debtorNameResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorName" as const,
        schema: z.string(),
      }),
      debtorIbanResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorIban" as const,
        schema: z.string(),
      }),
      debtorBicResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorBic" as const,
        schema: z.string().nullable(),
      }),
      requestedExecutionDateResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.requestedExecutionDate" as const,
        schema: z.string(),
      }),
      itemCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.itemCount" as const,
        schema: z.number().int().positive(),
      }),
      controlSum: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.controlSum" as const,
        schema: z.string(),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.revision" as const,
        schema: z.number().int().min(1),
      }),
      dryRunResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.dryRun" as const,
        schema: z.boolean(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.response.skipped" as const,
        schema: z.array(billProblemSchema),
      }),
      dayWarnings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(paymentProblemSchema),
      }),
      warnings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "problems.warnings" as const,
        schema: z.array(billProblemSchema),
      }),
      preparedItems: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            billId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            supplierName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.supplier" as const,
              schema: z.string(),
            }),
            billNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.billNumber" as const,
              schema: z.string(),
            }),
            creditorIban: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.creditorIban" as const,
              schema: z.string(),
            }),
            creditorBic: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.creditorBic" as const,
              schema: z.string().nullable(),
            }),
            remittanceInfo: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.remittanceInfo" as const,
              schema: z.string(),
            }),
            endToEndId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.endToEndId" as const,
              schema: z.string(),
            }),
            amount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.amount" as const,
              schema: z.string(),
            }),
            currency: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "create.response.currency" as const,
              schema: z.string(),
            }),
            billOpenAmountAtPrep: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.openAtPrep" as const,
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
        requestedExecutionDate: "2026-12-10",
        debtorIban: "DE89370400440532013000",
        debtorBic: "COBADEFFXXX",
        items: [
          {
            billId: "456e7890-e89b-12d3-a456-426614174000",
            creditorIban: "SK3112000000198742637541",
            creditorBic: "GIBASKBX",
            remittanceInfo: "Bill INV-2026-001",
          },
        ],
        idempotencyKey: "pay-batch-2026-12-10-a",
      },
    },
    responses: {
      default: {
        id: "11111111-1111-4111-8111-111111111111",
        batchNumber: "PAY-2026-0001",
        status: "PENDING_APPROVAL",
        currency: "EUR",
        debtorNameResponse: "Acme GmbH",
        debtorIbanResponse: "DE89370400440532013000",
        debtorBicResponse: "COBADEFFXXX",
        requestedExecutionDateResponse: "2026-12-10",
        itemCount: 1,
        controlSum: "123.45",
        revision: 1,
        dryRunResult: false,
        idempotentReplay: false,
        skipped: [],
        dayWarnings: [],
        warnings: [],
        preparedItems: [
          {
            billId: "456e7890-e89b-12d3-a456-426614174000",
            supplierName: "Danube Parts s.r.o.",
            billNumber: "INV-2026-001",
            creditorIban: "SK3112000000198742637541",
            creditorBic: "GIBASKBX",
            remittanceInfo: "Bill INV-2026-001",
            endToEndId: "E2E-PAY-2026-0001-1",
            amount: "123.45",
            currency: "EUR",
            billOpenAmountAtPrep: "123.45",
          },
        ],
      },
    },
  },
});

export type PaymentBatchCreateRequestInput = typeof POST.types.RequestInput;
export type PaymentBatchCreateRequestOutput = typeof POST.types.RequestOutput;
export type PaymentBatchCreateResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
