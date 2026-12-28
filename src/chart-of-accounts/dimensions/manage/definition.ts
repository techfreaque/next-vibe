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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { DIMENSION_MANAGE_ACTIONS, DIMENSION_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";

const DimensionsManageWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DimensionsManageWidget })),
);

const DimensionsSaveWidgetLazy = lazyWidget(() =>
  import("./save-widget").then((m) => ({ default: m.DimensionsSaveWidget })),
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

const dimensionTypeOptions = [
  { value: "COST_CENTRE", label: "dimensionType.COST_CENTRE" as const },
  { value: "PROJECT", label: "dimensionType.PROJECT" as const },
  { value: "DEPARTMENT", label: "dimensionType.DEPARTMENT" as const },
] as const;

const manageActionOptions = [
  {
    value: "CREATE_DIMENSION",
    label: "manageActions.CREATE_DIMENSION" as const,
  },
  {
    value: "UPDATE_DIMENSION",
    label: "manageActions.UPDATE_DIMENSION" as const,
  },
  {
    value: "DEACTIVATE_DIMENSION",
    label: "manageActions.DEACTIVATE_DIMENSION" as const,
  },
  { value: "CREATE_RULE", label: "manageActions.CREATE_RULE" as const },
  { value: "UPDATE_RULE", label: "manageActions.UPDATE_RULE" as const },
  { value: "DELETE_RULE", label: "manageActions.DELETE_RULE" as const },
] as const;

const dimensionItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  dimensionType: z.enum(DIMENSION_TYPES),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  allocationCount: z.number().int().nonnegative(),
  ruleCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const dimensionRuleItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  dimensionId: z.uuid(),
  dimensionCode: z.string(),
  dimensionName: z.string(),
  dimensionType: z.enum(DIMENSION_TYPES),
  accountId: z.uuid().nullable(),
  accountCode: z.string().nullable(),
  accountName: z.string().nullable(),
  keywordPattern: z.string().nullable(),
  priority: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_DIMENSION_ID = "00000000-0000-4000-8000-000000000101";
const EXAMPLE_RULE_ID = "00000000-0000-4000-8000-000000000102";
const EXAMPLE_ACCOUNT_ID = "00000000-0000-4000-8000-000000000103";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "dimensions", "manage"],
  aliases: ["coa-dimensions-manage"],
  allowedRoles,
  title: "manage.title" as const,
  titleShort: "manage.titleShort" as const,
  description: "manage.description" as const,
  category: "accounting",
  subCategory: "Accounts",
  icon: "layers" as const,
  tags: [
    "tags.accounting" as const,
    "tags.dimensions" as const,
    "tags.costCentres" as const,
  ],
  ui: {
    kind: "collection",
    recordOf: "accounting-dimension",
    scope: "company",
  },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: DimensionsManageWidgetLazy,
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
      dimensionType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        includeInCacheKey: true,
        label: "fields.dimensionType" as const,
        options: [...dimensionTypeOptions],
        schema: z.enum(DIMENSION_TYPES).optional(),
      }),
      includeInactive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        includeInCacheKey: true,
        label: "fields.includeInactive" as const,
        schema: z
          .union([
            z.boolean(),
            z.enum(["true", "false"]).transform((value) => value === "true"),
          ])
          .optional(),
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
      dimensions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensions" as const,
        schema: z.array(dimensionItemSchema),
      }),
      rules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rules" as const,
        schema: z.array(dimensionRuleItemSchema),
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
      default: { companyId: EXAMPLE_COMPANY_ID },
    },
    responses: {
      default: {
        reportCompanyId: EXAMPLE_COMPANY_ID,
        reportCompanyName: "Example company",
        canWrite: true,
        dimensions: [
          {
            id: EXAMPLE_DIMENSION_ID,
            companyId: EXAMPLE_COMPANY_ID,
            dimensionType: "COST_CENTRE",
            code: "CC-100",
            name: "Engineering",
            description: "Product engineering cost centre",
            isActive: true,
            allocationCount: 2,
            ruleCount: 1,
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
        ],
        rules: [
          {
            id: EXAMPLE_RULE_ID,
            companyId: EXAMPLE_COMPANY_ID,
            dimensionId: EXAMPLE_DIMENSION_ID,
            dimensionCode: "CC-100",
            dimensionName: "Engineering",
            dimensionType: "COST_CENTRE",
            accountId: EXAMPLE_ACCOUNT_ID,
            accountCode: "518",
            accountName: "Cloud Services",
            keywordPattern: "Cloud Hosting",
            priority: 100,
            isActive: true,
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "dimensions", "manage"],
  aliases: ["coa-dimensions-save"],
  allowedRoles,
  title: "manage.saveTitle" as const,
  titleShort: "manage.saveTitleShort" as const,
  description: "manage.saveDescription" as const,
  category: "accounting",
  subCategory: "Accounts",
  icon: "plus" as const,
  tags: [
    "tags.accounting" as const,
    "tags.dimensions" as const,
    "tags.costCentres" as const,
  ],
  ui: { kind: "action", recordOf: "accounting-dimension", scope: "company" },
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
    render: DimensionsSaveWidgetLazy,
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
        schema: z.enum(DIMENSION_MANAGE_ACTIONS).default("CREATE_DIMENSION"),
      }),
      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.dimensionId" as const,
        schema: z.uuid().optional(),
      }),
      ruleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.ruleId" as const,
        schema: z.uuid().optional(),
      }),
      dimensionType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.dimensionType" as const,
        options: [...dimensionTypeOptions],
        schema: z.enum(DIMENSION_TYPES).optional(),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.code" as const,
        placeholder: "placeholders.code" as const,
        schema: z.string().trim().min(1).max(64).optional(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name" as const,
        placeholder: "placeholders.name" as const,
        schema: z.string().trim().min(1).max(160).optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        placeholder: "placeholders.description" as const,
        schema: z.string().trim().max(400).nullable().optional(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isActive" as const,
        schema: z.boolean().optional(),
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.accountId" as const,
        schema: z.uuid().nullable().optional(),
        listEndpoint: async () =>
          (await import("../../account/list/definition")).default.GET,
        labelField: "name",
      }),
      keywordPattern: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.keywordPattern" as const,
        placeholder: "placeholders.keywordPattern" as const,
        schema: z.string().trim().max(160).nullable().optional(),
      }),
      priority: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.priority" as const,
        schema: z.coerce.number().int().min(1).max(10_000).optional(),
      }),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      actionOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(DIMENSION_MANAGE_ACTIONS),
      }),
      dimension: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensionId" as const,
        schema: dimensionItemSchema.nullable(),
      }),
      rule: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.ruleId" as const,
        schema: dimensionRuleItemSchema.nullable(),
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
        action: "CREATE_DIMENSION",
        dimensionType: "COST_CENTRE",
        code: "CC-100",
        name: "Engineering",
        description: "Product engineering cost centre",
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        actionOut: "CREATE_DIMENSION",
        dimension: {
          id: EXAMPLE_DIMENSION_ID,
          companyId: EXAMPLE_COMPANY_ID,
          dimensionType: "COST_CENTRE",
          code: "CC-100",
          name: "Engineering",
          description: "Product engineering cost centre",
          isActive: true,
          allocationCount: 0,
          ruleCount: 0,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
        rule: null,
      },
    },
  },
});

export type DimensionsListRequest = typeof GET.types.RequestOutput;
export type DimensionsListResponse = typeof GET.types.ResponseOutput;
export type DimensionsSaveRequest = typeof POST.types.RequestOutput;
export type DimensionsSaveResponse = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
