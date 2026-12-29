/**
 * Custom fields: the company's extra fields on contacts, products and
 * projects, with how many records already hold a value.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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

import updateDefinition from "../[fieldId]/update/definition";
import {
  CustomFieldEntity,
  CustomFieldEntityDB,
  CustomFieldEntityOptions,
  CustomFieldStatusFilter,
  CustomFieldStatusFilterDB,
  CustomFieldStatusFilterOptions,
  CustomFieldType,
  CustomFieldTypeDB,
  CustomFieldTypeOptions,
} from "../enum";
import { customFieldErrorTypes } from "../errors";
import { scopedTranslation } from "../i18n";

const CustomFieldListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CustomFieldListWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: CustomFieldListWidget,
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    entity: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.entity" as const,
      description: "fields.entityHint" as const,
      options: CustomFieldEntityOptions,
      schema: z.enum(CustomFieldEntityDB).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      options: CustomFieldStatusFilterOptions,
      schema: z
        .enum(CustomFieldStatusFilterDB)
        .default(CustomFieldStatusFilter.ACTIVE),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      label: "fields.canManage" as const,
      schema: z.boolean(),
    }),
    canCreate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.fieldsTotal" as const,
      schema: z.number().int().nonnegative(),
    }),
    fields: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid(),
          }),
          label: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.label" as const,
            schema: z.string(),
          }),
          entity: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.entity" as const,
            options: CustomFieldEntityOptions,
            schema: z.enum(CustomFieldEntityDB),
          }),
          fieldType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.fieldType" as const,
            options: CustomFieldTypeOptions,
            schema: z.enum(CustomFieldTypeDB),
          }),
          optionsText: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            label: "fields.options" as const,
            schema: z.string(),
          }),
          optionsLabel: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.options" as const,
            schema: z.string(),
          }),
          canManage: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean(),
          }),
          required: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.required" as const,
            schema: z.boolean(),
          }),
          showInList: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.showInList" as const,
            schema: z.boolean(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive" as const,
            schema: z.boolean(),
          }),
          position: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.position" as const,
            schema: z.number().int(),
          }),
          key: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.key" as const,
            schema: z.string(),
          }),
          usage: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.usage" as const,
            schema: z.number().int().nonnegative(),
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.updatedAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "custom-fields", "list"],
  aliases: ["custom-fields"] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "list" as const,
  tags: ["tags.customFields" as const, "tags.settings" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  fields,
  ui: {
    kind: "collection",
    recordOf: "custom-field",
    scope: "company",
    view: {
      rows: "fields",
      identity: "id",
      title: "label",
      presentation: { priority: ["entity", "fieldType", "usage"] },
      columns: [
        "label",
        "entity",
        "fieldType",
        "optionsLabel",
        "required",
        "showInList",
        "usage",
      ],
      filters: ["entity", "status"],
      paging: { kind: "complete", max: 200 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "entity", filter: "entity" },
      savable: ["entity", "status"],
      empty: { title: "list.empty", hint: "list.emptyHint" },
      actions: [
        resourceViewRef(
          fields,
          "fields",
          updateDefinition.PATCH,
          {
            urlPathParams: { fieldId: "id" },
            data: {
              label: "label",
              optionsText: "optionsText",
              required: "required",
              showInList: "showInList",
              position: "position",
              isActive: "isActive",
            },
          },
          { placement: "button", when: { field: "canManage", in: [true] } },
        ),
      ],
    },
  },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  errorTypes: customFieldErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        status: CustomFieldStatusFilter.ACTIVE,
      },
    },
    responses: {
      default: {
        selectedCompanyId: EXAMPLE_COMPANY_ID,
        canManage: true,
        canCreate: true,
        total: 1,
        fields: [
          {
            id: "00000000-0000-4000-8000-000000000101",
            label: "Region",
            entity: CustomFieldEntity.CONTACT_PARTNER,
            fieldType: CustomFieldType.CHOICE,
            optionsText: "North\nSouth",
            optionsLabel: "North, South",
            canManage: true,
            required: false,
            showInList: true,
            isActive: true,
            position: 0,
            key: "region",
            usage: 4,
            updatedAt: "2026-12-11T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type CustomFieldListRequestOutput = typeof GET.types.RequestOutput;
export type CustomFieldListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
