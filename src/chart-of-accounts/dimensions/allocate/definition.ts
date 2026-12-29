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

import { accountingDateSchema } from "../../shared/calendar-date";
import {
  DIMENSION_ALLOCATE_MODES,
  DIMENSION_ASSIGNMENT_SOURCES,
  DIMENSION_TYPES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const DimensionsAllocateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DimensionsAllocateWidget })),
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

const allocateModeOptions = [
  { value: "ALLOCATE", label: "allocateModes.ALLOCATE" as const },
  { value: "AUTO_ASSIGN", label: "allocateModes.AUTO_ASSIGN" as const },
] as const;

const dimensionTypeOptions = [
  { value: "COST_CENTRE", label: "dimensionType.COST_CENTRE" as const },
  { value: "PROJECT", label: "dimensionType.PROJECT" as const },
  { value: "DEPARTMENT", label: "dimensionType.DEPARTMENT" as const },
] as const;

const savedAllocationSchema = z.object({
  id: z.uuid(),
  journalEntryLineId: z.uuid(),
  dimensionId: z.uuid(),
  dimensionCode: z.string(),
  dimensionName: z.string(),
  dimensionType: z.enum(DIMENSION_TYPES),
  amount: z.number(),
  percentage: z.number(),
  assignedBy: z.enum(DIMENSION_ASSIGNMENT_SOURCES),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-000000000201";
const EXAMPLE_DIMENSION_ID = "00000000-0000-4000-8000-000000000101";
const EXAMPLE_ALLOC_ID = "00000000-0000-4000-8000-000000000202";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "dimensions", "allocate"],
  aliases: ["coa-dimensions-allocate"],
  allowedRoles,
  title: "allocate.title" as const,
  titleShort: "allocate.titleShort" as const,
  description: "allocate.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "layers" as const,
  tags: [
    "tags.accounting" as const,
    "tags.dimensions" as const,
    "tags.costCentres" as const,
  ],
  ui: { kind: "action", recordOf: "accounting-dimension", scope: "company" },
  options: {
    formOptions: { persistForm: false },
  },
  fields: customWidgetObject({
    render: DimensionsAllocateWidgetLazy,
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
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.mode" as const,
        options: [...allocateModeOptions],
        schema: z.enum(DIMENSION_ALLOCATE_MODES).default("ALLOCATE"),
      }),
      journalEntryLineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.journalEntryLineId" as const,
        schema: z.uuid().optional(),
      }),
      journalEntryId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.journalEntryId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("../../journal/list/definition")).default.GET,
        labelField: "entryNumber",
      }),
      dimensionType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.dimensionType" as const,
        options: [...dimensionTypeOptions],
        schema: z.enum(DIMENSION_TYPES).optional(),
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.from" as const,
        placeholder: "placeholders.from" as const,
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to" as const,
        placeholder: "placeholders.to" as const,
        schema: accountingDateSchema.optional(),
      }),
      includeDrafts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.includeDrafts" as const,
        schema: z.boolean().optional(),
      }),
      allocations: requestDataArrayOptionalField(
        scopedTranslation,
        {
          type: WidgetType.CONTAINER,
          title: "fields.allocations" as const,
        },
        objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.allocations" as const,
          usage: { request: "data" },
          children: {
            dimensionId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.ENTITY_PICKER,
              label: "fields.dimensionId" as const,
              schema: z.uuid(),
              listEndpoint: async () =>
                (await import("../manage/definition")).default.GET,
              labelField: "name",
            }),
            amount: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.amount" as const,
              schema: z.number().positive().optional(),
            }),
            percentage: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              presentation: "percent-points",
              label: "fields.percentage" as const,
              schema: z.number().positive().max(100).optional(),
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
      modeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mode" as const,
        schema: z.enum(DIMENSION_ALLOCATE_MODES),
      }),
      lineIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryLineId" as const,
        schema: z.uuid().nullable(),
      }),
      lineAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amount" as const,
        schema: z.number().nullable(),
      }),
      allocatedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.allocatedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      skippedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skippedCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      savedAllocations: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.allocations" as const,
        schema: z.array(savedAllocationSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "allocate.success" as const,
    description: "allocate.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        mode: "ALLOCATE",
        journalEntryLineId: EXAMPLE_LINE_ID,
        allocations: [
          {
            dimensionId: EXAMPLE_DIMENSION_ID,
            amount: 500,
            percentage: 100,
          },
        ],
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        modeOut: "ALLOCATE",
        lineIdOut: EXAMPLE_LINE_ID,
        lineAmount: 500,
        allocatedCount: 1,
        skippedCount: 0,
        savedAllocations: [
          {
            id: EXAMPLE_ALLOC_ID,
            journalEntryLineId: EXAMPLE_LINE_ID,
            dimensionId: EXAMPLE_DIMENSION_ID,
            dimensionCode: "CC-100",
            dimensionName: "Engineering",
            dimensionType: "COST_CENTRE",
            amount: 500,
            percentage: 100,
            assignedBy: "MANUAL",
          },
        ],
      },
    },
  },
});

export type DimensionsAllocateRequest = typeof POST.types.RequestOutput;
export type DimensionsAllocateResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
