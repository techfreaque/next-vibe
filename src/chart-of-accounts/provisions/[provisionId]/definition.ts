import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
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
  PROVISION_EVENT_TYPES,
  PROVISION_KINDS,
  PROVISION_STATUSES,
  ProvisionEventTypeOptions,
  ProvisionKindOptions,
  ProvisionStatusOptions,
} from "../enum";
import { provisionErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";

const ProvisionWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionWidget })),
);

const EXAMPLE_ID = "00000000-0000-4000-8000-0000000000";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "provisions", "[provisionId]"],
  aliases: ["coa-provisions-get"],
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
  icon: "shield" as const,
  tags: ["tags.provisions" as const, "tags.accounting" as const],
  ui: { kind: "record", recordOf: "provision", scope: "company" },
  fields: customWidgetObject({
    render: ProvisionWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      provisionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.titleShort" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "title",
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionId" as const,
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
      provisionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionNumber" as const,
        schema: z.string(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title" as const,
        schema: z.string(),
      }),
      description: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.description" as const,
        schema: z.string().nullable(),
      }),
      kind: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.kind" as const,
        options: [...ProvisionKindOptions],
        schema: z.enum(PROVISION_KINDS),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.status" as const,
        options: [...ProvisionStatusOptions],
        schema: z.enum(PROVISION_STATUSES),
      }),
      basisSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.basisSummary" as const,
        schema: z.string(),
      }),
      counterpartyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.counterpartyName" as const,
        schema: z.string().nullable(),
      }),
      sourceDocumentRef: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sourceDocumentRef" as const,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      originalAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.originalAmount" as const,
        schema: z.string(),
      }),
      utilizedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.utilizedAmount" as const,
        schema: z.string(),
      }),
      releasedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.releasedAmount" as const,
        schema: z.string(),
      }),
      remainingAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingAmount" as const,
        schema: z.string(),
      }),
      expenseAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseAccountId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      expenseAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseAccountId" as const,
        schema: z.string(),
      }),
      provisionAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionAccountId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      provisionAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionAccountId" as const,
        schema: z.string(),
      }),
      effectiveDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.effectiveDate" as const,
        schema: z.string(),
      }),
      reviewDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reviewDate" as const,
        schema: z.string().nullable(),
      }),
      events: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.eventType" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            eventType: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.eventType" as const,
              options: [...ProvisionEventTypeOptions],
              schema: z.enum(PROVISION_EVENT_TYPES),
            }),
            eventDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.eventDate" as const,
              schema: z.string(),
            }),
            amount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.amount" as const,
              schema: z.string(),
            }),
            counterAccount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.counterAccountId" as const,
              schema: z.string().nullable(),
            }),
            journalEntryId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            journalEntryNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              schema: z.string(),
            }),
            notes: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.notes" as const,
              schema: z.string().nullable(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.eventDate" as const,
              hidden: true,
              schema: z.string(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes: provisionErrorTypes,
  successTypes: {
    title: "get.title" as const,
    description: "get.description" as const,
  },
  examples: {
    urlPathParams: { default: { provisionId: `${EXAMPLE_ID}60` } },
    responses: {
      default: {
        id: `${EXAMPLE_ID}60`,
        companyId: `${EXAMPLE_ID}01`,
        canWrite: true,
        provisionNumber: "PRV-2026-0001",
        title: "Overdue invoices 2026",
        description: null,
        kind: "BAD_DEBT_ALLOWANCE",
        status: "POSTED",
        basisSummary: "Half of all invoices older than 180 days",
        counterpartyName: "Example Industrial Ltd.",
        sourceDocumentRef: "INV-2026-042",
        currency: "EUR",
        originalAmount: "2500.00",
        utilizedAmount: "0.00",
        releasedAmount: "0.00",
        remainingAmount: "2500.00",
        expenseAccountId: `${EXAMPLE_ID}20`,
        expenseAccount: "547 Bad debt allowance expense",
        provisionAccountId: `${EXAMPLE_ID}21`,
        provisionAccount: "391 Allowance for doubtful receivables",
        effectiveDate: "2026-12-31",
        reviewDate: "2027-03-31",
        events: [
          {
            id: `${EXAMPLE_ID}61`,
            eventType: "POST",
            eventDate: "2026-12-31",
            amount: "2500.00",
            counterAccount: null,
            journalEntryId: `${EXAMPLE_ID}70`,
            journalEntryNumber: "JE-2026-0001",
            notes: null,
            createdAt: "2026-12-31T09:15:00.000Z",
          },
        ],
      },
    },
  },
});

export type ProvisionResponse = typeof GET.types.ResponseOutput;

export default { GET };
