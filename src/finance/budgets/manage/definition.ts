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
  requestDataArrayOptionalField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  BUDGET_ACCOUNT_TYPES,
  BUDGET_MANAGE_ACTIONS,
  BUDGET_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const BudgetsManageWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BudgetsManageWidget })),
);

const BudgetsSaveWidgetLazy = lazyWidget(() =>
  import("./save-widget").then((m) => ({ default: m.BudgetsSaveWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const errorTypes = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
} as const;

const statusOptions = [
  { value: "DRAFT", label: "status.DRAFT" as const },
  { value: "ACTIVE", label: "status.ACTIVE" as const },
  { value: "ARCHIVED", label: "status.ARCHIVED" as const },
] as const;

const manageActionOptions = [
  { value: "CREATE_BUDGET", label: "manageActions.CREATE_BUDGET" as const },
  { value: "UPDATE_BUDGET", label: "manageActions.UPDATE_BUDGET" as const },
  { value: "UPSERT_LINES", label: "manageActions.UPSERT_LINES" as const },
  { value: "SET_STATUS", label: "manageActions.SET_STATUS" as const },
] as const;

const budgetSummarySchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  name: z.string(),
  fiscalYear: z.number().int(),
  currency: z.string(),
  status: z.enum(BUDGET_STATUSES),
  dimensionId: z.uuid().nullable(),
  dimensionCode: z.string().nullable(),
  dimensionName: z.string().nullable(),
  totalRevenueBudget: z.number(),
  totalExpenseBudget: z.number(),
  lineCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const budgetLineResponseSchema = z.object({
  id: z.uuid(),
  budgetId: z.uuid(),
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  accountType: z.enum(BUDGET_ACCOUNT_TYPES),
  month: z.number().int().min(1).max(12),
  budgetAmount: z.number(),
  note: z.string().nullable(),
});

const planAccountSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  accountType: z.enum(BUDGET_ACCOUNT_TYPES),
  /** Booked amounts of the year before, January to December. */
  lastYear: z.array(z.number()).length(12),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_BUDGET_ID = "00000000-0000-4000-8000-000000000301";
const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-000000000302";
const EXAMPLE_ACCOUNT_ID = "00000000-0000-4000-8000-000000000303";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "budgets", "manage"],
  aliases: ["finance-budgets-manage"],
  allowedRoles,
  title: "manage.title" as const,
  titleShort: "manage.titleShort" as const,
  description: "manage.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "target" as const,
  tags: [
    "tags.finance" as const,
    "tags.budgets" as const,
    "tags.planning" as const,
  ],
  ui: { kind: "collection", recordOf: "finance-budget", scope: "company" },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: BudgetsManageWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "fields.companyId" as const,
        placeholder: "placeholders.companyId" as const,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.uuid().optional(),
      }),
      fiscalYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        includeInCacheKey: true,
        label: "fields.fiscalYear" as const,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        includeInCacheKey: true,
        label: "fields.status" as const,
        options: [...statusOptions],
        schema: z.enum(BUDGET_STATUSES).optional(),
      }),
      budgetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        includeInCacheKey: true,
        hidden: true,
        label: "fields.budgetId" as const,
        schema: z.uuid().optional(),
      }),

      planYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        includeInCacheKey: true,
        label: "fields.planYear" as const,
        description: "fields.planYearHint" as const,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        schema: z.string(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      planCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        hidden: true,
        schema: z.string(),
      }),
      planAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planYear" as const,
        schema: z.array(planAccountSchema),
      }),
      budgets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgets" as const,
        schema: z.array(budgetSummarySchema),
      }),
      selectedBudgetLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(budgetLineResponseSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "manage.success" as const,
    description: "manage.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, fiscalYear: 2026 },
    },
    responses: {
      default: {
        reportCompanyId: EXAMPLE_COMPANY_ID,
        reportCompanyName: "Example company",
        canWrite: true,
        planCurrency: "EUR",
        planAccounts: [],
        budgets: [
          {
            id: EXAMPLE_BUDGET_ID,
            companyId: EXAMPLE_COMPANY_ID,
            name: "FY 2026 Operating Budget",
            fiscalYear: 2026,
            currency: "EUR",
            status: "ACTIVE",
            dimensionId: null,
            dimensionCode: null,
            dimensionName: null,
            totalRevenueBudget: 120_000,
            totalExpenseBudget: 84_000,
            lineCount: 12,
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
        ],
        selectedBudgetLines: [
          {
            id: EXAMPLE_LINE_ID,
            budgetId: EXAMPLE_BUDGET_ID,
            accountId: EXAMPLE_ACCOUNT_ID,
            accountCode: "518",
            accountName: "Cloud Services",
            accountType: "EXPENSE",
            month: 1,
            budgetAmount: 7000,
            note: "Baseline hosting",
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "budgets", "manage"],
  aliases: ["finance-budgets-save"],
  allowedRoles,
  title: "fields.budgetId" as const,
  titleShort: "fields.budgetId" as const,
  description: "manage.saveDescription" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "plus" as const,
  tags: [
    "tags.finance" as const,
    "tags.budgets" as const,
    "tags.planning" as const,
  ],
  ui: { kind: "action", recordOf: "finance-budget", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpointVariants(GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: BudgetsSaveWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        placeholder: "placeholders.companyId" as const,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.uuid(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: [...manageActionOptions],
        schema: z.enum(BUDGET_MANAGE_ACTIONS).default("CREATE_BUDGET"),
      }),
      budgetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.budgetId" as const,
        schema: z.uuid().optional(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name" as const,
        placeholder: "placeholders.name" as const,
        schema: z.string().trim().min(1).max(160).optional(),
      }),
      fiscalYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fiscalYear" as const,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        placeholder: "placeholders.currency" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        options: [...statusOptions],
        schema: z.enum(BUDGET_STATUSES).optional(),
      }),
      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.dimensionId" as const,
        schema: z.uuid().nullable().optional(),
      }),
      replaceAll: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.replaceAll" as const,
        schema: z.boolean().optional(),
      }),
      lines: requestDataArrayOptionalField(
        scopedTranslation,
        {
          type: WidgetType.CONTAINER,
          title: "fields.lines" as const,
        },
        objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.lines" as const,
          usage: { request: "data" },
          children: {
            accountId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.accountId" as const,
              schema: z.uuid(),
            }),
            month: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.month" as const,
              schema: z.coerce.number().int().min(1).max(12),
            }),
            budgetAmount: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.budgetAmount" as const,
              schema: z.number().nonnegative(),
            }),
            note: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.note" as const,
              placeholder: "placeholders.note" as const,
              schema: z.string().trim().max(240).nullable().optional(),
            }),
          },
        }),
      ),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      actionOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(BUDGET_MANAGE_ACTIONS),
      }),
      budget: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgetId" as const,
        schema: budgetSummarySchema,
      }),
      savedLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(budgetLineResponseSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "manage.saveSuccess" as const,
    description: "manage.saveDescription" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        action: "CREATE_BUDGET",
        name: "FY 2026 Operating Budget",
        fiscalYear: 2026,
        currency: "EUR",
        status: "ACTIVE",
        lines: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            month: 1,
            budgetAmount: 7000,
            note: "Baseline hosting",
          },
        ],
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        actionOut: "CREATE_BUDGET",
        budget: {
          id: EXAMPLE_BUDGET_ID,
          companyId: EXAMPLE_COMPANY_ID,
          name: "FY 2026 Operating Budget",
          fiscalYear: 2026,
          currency: "EUR",
          status: "ACTIVE",
          dimensionId: null,
          dimensionCode: null,
          dimensionName: null,
          totalRevenueBudget: 0,
          totalExpenseBudget: 7000,
          lineCount: 1,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
        savedLines: [
          {
            id: EXAMPLE_LINE_ID,
            budgetId: EXAMPLE_BUDGET_ID,
            accountId: EXAMPLE_ACCOUNT_ID,
            accountCode: "518",
            accountName: "Cloud Services",
            accountType: "EXPENSE",
            month: 1,
            budgetAmount: 7000,
            note: "Baseline hosting",
          },
        ],
      },
    },
  },
});

export type BudgetsListRequest = typeof GET.types.RequestOutput;
export type BudgetsListResponse = typeof GET.types.ResponseOutput;
export type BudgetsSaveRequest = typeof POST.types.RequestOutput;
export type BudgetsSaveResponse = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
