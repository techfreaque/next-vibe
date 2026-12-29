/**
 * External Payroll Journal Import Post / Reverse Endpoint Definition
 * POST - atomically posts a RECONCILED payroll batch as one balanced
 * multi-leg journal entry (`action: "POST"`) or reverses a posted batch
 * (`action: "REVERSE"`). Strictly idempotent on `idempotencyKey`.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ISO_DATE_REGEX,
  PAYROLL_BATCH_STATUSES,
  PAYROLL_GL_LINE_SIDES,
  PAYROLL_LEG_KEYS,
  PAYROLL_POST_ACTIONS,
  PayrollPostActionOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { refreshPayroll } from "../../shared/refresh";

const PayrollPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayrollPostWidget })),
);

const EXAMPLE_BATCH_ID = "33333333-3333-4333-8333-333333333333";
const EXAMPLE_ENTRY_ID = "88888888-8888-4888-8888-888888888888";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  options: {
    mutationOptions: { onSuccess: ({ logger }) => refreshPayroll(logger) },
  },
  path: ["finance", "payroll-import", "[batchId]", "post"],
  aliases: ["finance-payroll-import-post"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "check-circle" as const,
  tags: [
    "tags.finance" as const,
    "tags.payroll" as const,
    "tags.import" as const,
    "tags.reconciliation" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "close-month", scope: "company" },

  fields: customWidgetObject({
    render: PayrollPostWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.fields.batchId.label" as const,
        description: "post.fields.batchId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "batchNumber",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.fields.action.label" as const,
        description: "post.fields.action.description" as const,
        options: PayrollPostActionOptions,
        schema: z.enum(PAYROLL_POST_ACTIONS).default("POST"),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.idempotencyKey.label" as const,
        description: "post.fields.idempotencyKey.description" as const,
        placeholder: "post.fields.idempotencyKey.placeholder" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      reversalDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.reversalDate.label" as const,
        description: "post.fields.reversalDate.description" as const,
        placeholder: "post.fields.reversalDate.placeholder" as const,
        schema: z.string().trim().regex(ISO_DATE_REGEX).optional(),
      }),
      reversalReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.fields.reversalReason.label" as const,
        description: "post.fields.reversalReason.description" as const,
        placeholder: "post.fields.reversalReason.placeholder" as const,
        schema: z.string().trim().max(500).optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.id" as const,
        schema: z.uuid(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.status" as const,
        schema: z.enum(PAYROLL_BATCH_STATUSES),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.currency" as const,
        schema: z.string(),
      }),
      totalGrossCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.totalGross" as const,
        schema: z.number().int().nonnegative(),
      }),
      totalNetPayableCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.totalNetPayable" as const,
        schema: z.number().int().nonnegative(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.journalEntryId" as const,
        schema: z.uuid().nullable(),
      }),
      reversalJournalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.reversalJournalEntryId" as const,
        schema: z.uuid().nullable(),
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
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "import.response.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.disclaimer" as const,
        schema: z.string(),
      }),
      journalLines: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            legKey: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.legKey" as const,
              schema: z.enum(PAYROLL_LEG_KEYS).nullable(),
            }),
            side: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.side" as const,
              schema: z.enum(PAYROLL_GL_LINE_SIDES),
            }),
            accountCode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.accountCode" as const,
              schema: z.string(),
            }),
            accountName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.accountName" as const,
              schema: z.string(),
            }),
            amountCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.amount" as const,
              schema: z.number().int().positive(),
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
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        action: "POST",
        idempotencyKey: "post-pay-2026-01-001",
      },
    },
    urlPathParams: {
      default: { batchId: EXAMPLE_BATCH_ID },
    },
    responses: {
      default: {
        id: EXAMPLE_BATCH_ID,
        batchNumber: "PAY-2026-01-001",
        status: "POSTED",
        currency: "EUR",
        totalGrossCents: 300_000,
        totalNetPayableCents: 218_000,
        journalEntryId: EXAMPLE_ENTRY_ID,
        reversalJournalEntryId: null,
        postedAt: new Date("2026-02-10T12:00:00.000Z"),
        reversedAt: null,
        idempotentReplay: false,
        disclaimer:
          "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.",
        journalLines: [
          {
            legKey: "GROSS_WAGE_EXPENSE",
            side: "DEBIT",
            accountCode: "521",
            accountName: "Wage costs",
            amountCents: 300_000,
          },
          {
            legKey: "NET_WAGES_PAYABLE",
            side: "CREDIT",
            accountCode: "331",
            accountName: "Employees",
            amountCents: 218_000,
          },
        ],
      },
    },
  },
});

export type PayrollPostRequestOutput = typeof POST.types.RequestOutput;
export type PayrollPostUrlPathParams = typeof POST.types.UrlVariablesOutput;
export type PayrollPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
