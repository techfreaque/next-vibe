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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ACCRUAL_INSTALLMENT_STATUSES,
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
  AccrualInstallmentStatusOptions,
  AccrualKindOptions,
  AccrualStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const AccrualScheduleWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AccrualScheduleWidget })),
);

const errorTypes = {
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
} as const;

const EXAMPLE_ID = "00000000-0000-4000-8000-0000000000";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "accruals", "[scheduleId]"],
  aliases: ["coa-journal-accruals-get"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "calendar" as const,
  tags: ["tags.journal" as const, "tags.accruals" as const],
  ui: { kind: "record", recordOf: "accrual-schedule", scope: "company" },
  fields: customWidgetObject({
    render: AccrualScheduleWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      scheduleId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.titleShort" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "name",
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scheduleId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      scheduleNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scheduleNumber" as const,
        schema: z.string(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string(),
      }),
      description: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.description" as const,
        schema: z.string(),
      }),
      kind: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.kind" as const,
        options: [...AccrualKindOptions],
        schema: z.enum(ACCRUAL_SCHEDULE_KINDS),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.status" as const,
        options: [...AccrualStatusOptions],
        schema: z.enum(ACCRUAL_SCHEDULE_STATUSES),
      }),
      evidenceReference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.evidenceReference" as const,
        schema: z.string(),
      }),
      debitAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.debitAccountId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      debitAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.debitAccountId" as const,
        schema: z.string(),
      }),
      creditAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditAccountId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      creditAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditAccountId" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      totalAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalAmount" as const,
        schema: z.string(),
      }),
      postedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postedAmount" as const,
        schema: z.string(),
      }),
      remainingAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingAmount" as const,
        schema: z.string(),
      }),
      startMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startMonth" as const,
        schema: z.string(),
      }),
      installmentCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.installmentCount" as const,
        schema: z.number().int(),
      }),
      postedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.postedInstallments" as const,
        schema: z.number().int(),
      }),
      pendingCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.pendingInstallments" as const,
        schema: z.number().int(),
      }),
      autoPost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.autoPost" as const,
        schema: z.boolean(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.createdAt" as const,
        schema: z.string(),
      }),
      installments: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.installments" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            installmentIndex: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.installmentIndex" as const,
              schema: z.number().int(),
            }),
            periodMonth: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.periodMonth" as const,
              schema: z.string(),
            }),
            postingDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.postingDate" as const,
              schema: z.string(),
            }),
            amount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.amount" as const,
              schema: z.string(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.status" as const,
              options: [...AccrualInstallmentStatusOptions],
              schema: z.enum(ACCRUAL_INSTALLMENT_STATUSES),
            }),
            journalEntryId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            journalEntryNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              schema: z.string().nullable(),
            }),
            lastError: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.lastError" as const,
              schema: z.string().nullable(),
            }),
            postedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.postedAt" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "get.title" as const,
    description: "get.description" as const,
  },
  examples: {
    urlPathParams: { default: { scheduleId: `${EXAMPLE_ID}50` } },
    responses: {
      default: {
        id: `${EXAMPLE_ID}50`,
        companyId: `${EXAMPLE_ID}01`,
        canWrite: true,
        scheduleNumber: "ACC-2026-0001",
        name: "Annual insurance",
        description: "Monthly share of the insurance",
        kind: "PREPAID_EXPENSE",
        status: "ACTIVE",
        evidenceReference: "POL-2026-01",
        debitAccountId: `${EXAMPLE_ID}20`,
        debitAccount: "548 Insurance expense",
        creditAccountId: `${EXAMPLE_ID}21`,
        creditAccount: "381 Prepaid expenses",
        currency: "EUR",
        totalAmount: "100.00",
        postedAmount: "0.00",
        remainingAmount: "100.00",
        startMonth: "2026-01",
        installmentCount: 1,
        postedCount: 0,
        pendingCount: 1,
        autoPost: false,
        createdAt: "2026-01-05T09:00:00.000Z",
        installments: [
          {
            id: `${EXAMPLE_ID}51`,
            installmentIndex: 1,
            periodMonth: "2026-01",
            postingDate: "2026-01-31",
            amount: "100.00",
            status: "PENDING",
            journalEntryId: null,
            journalEntryNumber: null,
            lastError: null,
            postedAt: null,
          },
        ],
      },
    },
  },
});

export type AccrualScheduleResponse = typeof GET.types.ResponseOutput;

export default { GET };
