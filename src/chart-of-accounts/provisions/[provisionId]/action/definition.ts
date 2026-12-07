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
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ISO_DATE_REGEX,
  PROVISION_EVENT_TYPES,
  PROVISION_STATUSES,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const ProvisionActionWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionActionWidget })),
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

const eventTypeOptions = [
  { value: "POST", label: "eventType.POST" as const },
  { value: "INCREASE", label: "eventType.INCREASE" as const },
  { value: "UTILIZE", label: "eventType.UTILIZE" as const },
  { value: "RELEASE", label: "eventType.RELEASE" as const },
] as const;

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_PROVISION_ID = "00000000-0000-4000-8000-000000000060";
const EXAMPLE_EVENT_ID = "00000000-0000-4000-8000-000000000061";
const EXAMPLE_JOURNAL_ENTRY_ID = "00000000-0000-4000-8000-000000000070";
const EXAMPLE_PERIOD_ID = "00000000-0000-4000-8000-000000000080";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "provisions", "[provisionId]", "action"],
  aliases: ["coa-provisions-action"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "action.title" as const,
  titleShort: "action.titleShort" as const,
  description: "action.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "check" as const,
  tags: [
    "tags.provisions" as const,
    "tags.impairment" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "action", recordOf: "provision", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ProvisionActionWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      provisionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.provisionId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      eventType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.eventType" as const,
        options: [...eventTypeOptions],
        schema: z.enum(PROVISION_EVENT_TYPES),
      }),
      eventDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.eventDate" as const,
        placeholder: "placeholders.effectiveDate" as const,
        schema: z.string().regex(ISO_DATE_REGEX),
      }),
      amountCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amountCents" as const,
        schema: z.coerce.number().int().positive().optional(),
      }),
      counterAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.counterAccountId" as const,
        schema: z
          .union([z.uuid(), z.literal("")])
          .optional()
          .transform((v) => (v === "" ? undefined : v)),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.notes" as const,
        placeholder: "placeholders.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.idempotencyKey" as const,
        placeholder: "placeholders.idempotencyKey" as const,
        schema: z.string().trim().min(1).max(160),
      }),

      eventId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      provisionIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      provisionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionNumber" as const,
        schema: z.string(),
      }),
      eventTypeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.eventType" as const,
        schema: z.enum(PROVISION_EVENT_TYPES),
      }),
      eventDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.eventDate" as const,
        schema: z.string(),
      }),
      amountCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amountCents" as const,
        schema: z.number().int().positive(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      counterAccountIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryNumber" as const,
        schema: z.string(),
      }),
      periodId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(PROVISION_STATUSES),
      }),
      originalAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.originalAmountCents" as const,
        schema: z.number().int().positive(),
      }),
      releasedAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.releasedAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      utilizedAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.utilizedAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      remainingAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "action.success" as const,
    description: "action.description" as const,
  },
  examples: {
    urlPathParams: {
      default: {
        provisionId: EXAMPLE_PROVISION_ID,
      },
    },
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        eventType: "POST",
        eventDate: "2026-12-31",
        amountCents: 250000,
        idempotencyKey: "prv-2026-0001-post",
      },
    },
    responses: {
      default: {
        eventId: EXAMPLE_EVENT_ID,
        provisionIdOut: EXAMPLE_PROVISION_ID,
        companyIdOut: EXAMPLE_COMPANY_ID,
        provisionNumber: "PRV-2026-0001",
        eventTypeOut: "POST",
        eventDateOut: "2026-12-31",
        amountCentsOut: 250000,
        currency: "EUR",
        counterAccountIdOut: null,
        journalEntryId: EXAMPLE_JOURNAL_ENTRY_ID,
        journalEntryNumber: "JE-2026-0001",
        periodId: EXAMPLE_PERIOD_ID,
        status: "POSTED",
        originalAmountCents: 250000,
        releasedAmountCents: 0,
        utilizedAmountCents: 0,
        remainingAmountCents: 250000,
        idempotentReplay: false,
        createdAt: "2026-12-31T09:15:00.000Z",
      },
    },
  },
});

export type ProvisionActionRequest = typeof POST.types.RequestOutput;
export type ProvisionActionUrlParams = typeof POST.types.UrlVariablesOutput;
export type ProvisionActionResponse = typeof POST.types.ResponseOutput;

export default { POST };
