/**
 * Payment Batch Get Endpoint Definition
 * GET — inspect a payment batch, its items, maker-checker audit trail, and allowed actions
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PaymentBatchStatusOptions, PaymentRunStageDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { paymentProblemSchema } from "../../problems";

const PaymentBatchGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentBatchGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "payment-batch", "[batchId]", "get"],
  aliases: ["payment-batch-get"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: [
    "tags.payment" as const,
    "tags.bill" as const,
    "tags.ap" as const,
    "tags.paymentBatch" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: {
    kind: "record",
    recordOf: "payment-batch",
    job: "pay-bills",
    scope: "company",
    // Submit, approve and export move the batch; cancelled shows only then.
    status: {
      field: "status",
      stages: [
        "DRAFT" as const,
        "PENDING_APPROVAL" as const,
        "APPROVED" as const,
        "EXPORTED" as const,
        "PAID" as const,
      ],
    },
  },

  fields: customWidgetObject({
    render: PaymentBatchGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.fields.batchId.label" as const,
        description: "get.fields.batchId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "batchNumber",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.id" as const,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "create.fields.companyId.label" as const,
        schema: z.string(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: PaymentBatchStatusOptions,
        schema: z.enum(PaymentRunStageDB),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.currency" as const,
        schema: z.string(),
      }),
      debtorName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorName" as const,
        schema: z.string(),
      }),
      debtorIban: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorIban" as const,
        schema: z.string(),
      }),
      debtorBic: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.debtorBic" as const,
        schema: z.string().nullable(),
      }),
      requestedExecutionDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.requestedExecutionDate" as const,
        schema: z.string(),
      }),
      isPayDayOver: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "payDay.short" as const,
        schema: z.boolean(),
      }),
      /** Suppliers somebody confirmed to share one bank account. */
      sharedAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(
          z.object({
            suppliers: z.array(z.string()),
            confirmedByEmail: z.string().nullable(),
            confirmedAt: z.string().nullable(),
          }),
        ),
      }),
      itemCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.itemCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      controlSum: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.controlSum" as const,
        schema: z.string(),
      }),
      preparedByUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      preparedByEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.preparedBy" as const,
        schema: z.string().nullable(),
      }),
      approvedByUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      approvedByEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.approvedBy" as const,
        schema: z.string().nullable(),
      }),
      approvedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "approve.response.approvedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      approvalNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.approvalNote" as const,
        schema: z.string().nullable(),
      }),
      exportedByUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      exportedByEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.exportedBy" as const,
        schema: z.string().nullable(),
      }),
      /** The day the last bill of a paid run was settled. */
      paidAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.paidOn" as const,
        schema: z.coerce.date().nullable(),
      }),
      exportedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "export.response.exportedAt" as const,
        schema: z.coerce.date().nullable(),
      }),
      exportSha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.exportSha256" as const,
        schema: z.string().nullable(),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.revision" as const,
        schema: z.number().int().min(1),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.coerce.date(),
      }),
      canApprove: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      isMakerSelfApprovalBlocked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      isSoleApprover: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canCancel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      approverNames: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(z.string()),
      }),
      canExport: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canEdit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canSubmit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canMarkPaid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canCreateAgain: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      items: responseArrayField(scopedTranslation, {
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
              label: "get.response.currency" as const,
              schema: z.string(),
            }),
            currentOpenAmount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.amount" as const,
              schema: z.string(),
            }),
            vendorId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            problems: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.array(paymentProblemSchema),
            }),
            billOpenAmountAtPrep: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.openAtPrep" as const,
              schema: z.string(),
            }),
            discountAmount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.discount" as const,
              schema: z.string().nullable(),
            }),
            discountUntil: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.widget.discountUntil" as const,
              schema: z.iso.date().nullable(),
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
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { batchId: "11111111-1111-4111-8111-111111111111" },
    },
    responses: {
      default: {
        id: "11111111-1111-4111-8111-111111111111",
        companyId: "00000000-0000-4000-8000-000000000001",
        companyName: "Acme GmbH",
        batchNumber: "PAY-2026-0001",
        status: "PENDING_APPROVAL" as const,
        currency: "EUR",
        debtorName: "Acme GmbH",
        debtorIban: "DE89370400440532013000",
        debtorBic: "COBADEFFXXX",
        requestedExecutionDate: "2026-12-10",
        itemCount: 1,
        controlSum: "123.45",
        preparedByUserId: "22222222-2222-4222-8222-222222222222",
        preparedByEmail: "accountant@example.com",
        approvedByUserId: null,
        approvedByEmail: null,
        approvedAt: null,
        approvalNote: null,
        exportedByUserId: null,
        exportedByEmail: null,
        paidAt: null,
        exportedAt: null,
        exportSha256: null,
        revision: 1,
        createdAt: new Date("2026-12-07T10:00:00.000Z"),
        canApprove: true,
        isMakerSelfApprovalBlocked: false,
        isSoleApprover: false,
        canCancel: true,
        approverNames: ["owner@example.com"],
        canExport: false,
        canEdit: true,
        canSubmit: false,
        canMarkPaid: false,
        canCreateAgain: false,
        isPayDayOver: false,
        sharedAccounts: [],
        items: [
          {
            id: "33333333-3333-4333-8333-333333333333",
            billId: "456e7890-e89b-12d3-a456-426614174000",
            supplierName: "Danube Parts s.r.o.",
            billNumber: "INV-2026-001",
            creditorIban: "SK3112000000198742637541",
            creditorBic: "GIBASKBX",
            remittanceInfo: "Bill INV-2026-001",
            endToEndId: "E2E-PAY-2026-0001-1",
            amount: "123.45",
            currency: "EUR",
            currentOpenAmount: "123.45",
            vendorId: null,
            problems: [],
            billOpenAmountAtPrep: "123.45",
            discountAmount: null,
            discountUntil: null,
          },
        ],
      },
    },
  },
});

export type PaymentBatchGetUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type PaymentBatchGetResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET } as const;
export default endpoints;
