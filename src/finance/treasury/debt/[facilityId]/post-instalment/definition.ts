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

import { DEBT_FACILITY_STATUSES, ISO_DATE_REGEX } from "../../enum";
import { scopedTranslation } from "../../i18n";

const DebtPostInstalmentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtPostInstalmentWidget })),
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

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FACILITY_ID = "00000000-0000-4000-8000-000000000101";
const EXAMPLE_INSTALMENT_ID = "00000000-0000-4000-8000-000000000102";
const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000201";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "treasury", "debt", "[facilityId]", "post-instalment"],
  aliases: ["treasury-debt-post-instalment"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "postInstalment.title" as const,
  titleShort: "postInstalment.titleShort" as const,
  description: "postInstalment.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "check" as const,
  tags: [
    "tags.finance" as const,
    "tags.treasury" as const,
    "tags.debt" as const,
    "tags.leases" as const,
  ],
  ui: { kind: "action", recordOf: "treasury-debt", scope: "company" },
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
    render: DebtPostInstalmentWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      facilityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.facilityId" as const,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      instalmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.instalmentId" as const,
        schema: z.uuid().optional(),
      }),
      instalmentNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.instalmentNumber" as const,
        schema: z.coerce.number().int().min(1).max(360).optional(),
      }),
      postingDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.postingDate" as const,
        placeholder: "placeholders.postingDate" as const,
        schema: z.string().regex(ISO_DATE_REGEX).optional(),
      }),
      liabilityAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.liabilityAccountId" as const,
        schema: z.uuid().optional(),
      }),
      interestExpenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.interestExpenseAccountId" as const,
        schema: z.uuid().optional(),
      }),
      cashAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.cashAccountId" as const,
        schema: z.uuid().optional(),
      }),
      exchangeRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.exchangeRate" as const,
        placeholder: "placeholders.exchangeRate" as const,
        schema: z.coerce.number().positive().optional(),
      }),

      facilityIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      facilityNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityNumber" as const,
        schema: z.string(),
      }),
      facilityStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(DEBT_FACILITY_STATUSES),
      }),
      instalmentIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.instalmentId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      instalmentNumberOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.instalmentNumber" as const,
        schema: z.number().int().min(1),
      }),
      dueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dueDate" as const,
        schema: z.string(),
      }),
      postingDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postingDate" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      principalPayment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.principalPayment" as const,
        schema: z.string(),
      }),
      interestPayment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.interestPayment" as const,
        schema: z.string(),
      }),
      totalPayment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalPayment" as const,
        schema: z.string(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryId" as const,
        schema: z.uuid(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryNumber" as const,
        schema: z.string(),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postedAt" as const,
        schema: z.string(),
      }),
      remainingInstalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingInstalments" as const,
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "postInstalment.success" as const,
    description: "postInstalment.description" as const,
  },
  examples: {
    urlPathParams: {
      default: { facilityId: EXAMPLE_FACILITY_ID },
    },
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        instalmentId: EXAMPLE_INSTALMENT_ID,
        postingDate: "2026-02-01",
      },
    },
    responses: {
      default: {
        facilityIdOut: EXAMPLE_FACILITY_ID,
        facilityNumber: "LOAN-2026-0001",
        facilityStatus: "ACTIVE",
        instalmentIdOut: EXAMPLE_INSTALMENT_ID,
        instalmentNumberOut: 1,
        dueDate: "2026-02-01",
        postingDateOut: "2026-02-01",
        currency: "EUR",
        principalPayment: "1000.00",
        interestPayment: "15.00",
        totalPayment: "1015.00",
        journalEntryId: EXAMPLE_ENTRY_ID,
        journalEntryNumber: "JE-2026-0001",
        postedAt: "2026-02-01T10:00:00.000Z",
        remainingInstalments: 2,
      },
    },
  },
});

export type DebtPostInstalmentRequest = typeof POST.types.RequestOutput &
  typeof POST.types.UrlVariablesOutput;
export type DebtPostInstalmentResponse = typeof POST.types.ResponseOutput;

export default { POST };
