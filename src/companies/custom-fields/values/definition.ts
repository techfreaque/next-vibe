/**
 * Custom field values of one record: the company's fields for the record
 * type and what this record holds. Record pages embed it as a panel.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { customColumnValuesSchema } from "next-vibe/core/definition/custom-columns";
import {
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

import {
  CustomFieldEntity,
  CustomFieldEntityDB,
  CustomFieldEntityOptions,
} from "../enum";
import { customFieldErrorTypes } from "../errors";
import { scopedTranslation } from "../i18n";
import {
  customFieldInputSchema,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_FIELDS,
  EXAMPLE_RECORD_ID,
} from "../schema";

const CustomFieldValuesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CustomFieldValuesWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "custom-fields", "values"],
  aliases: ["custom-field-values"] as const,
  title: "values.title" as const,
  titleShort: "values.titleShort" as const,
  description: "values.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "list" as const,
  tags: ["tags.customFields" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  options: {
    autoFetchRequires: ["companyId", "entity", "recordId"],
    formOptions: { autoSubmit: true, persistForm: false },
  },
  fields: customWidgetObject({
    render: CustomFieldValuesWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      entity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.entity" as const,
        options: CustomFieldEntityOptions,
        hidden: true,
        schema: z.enum(CustomFieldEntityDB),
      }),
      recordId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.recordId" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      record: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.recordId" as const,
        hidden: true,
        schema: z.object({
          companyId: z.uuid(),
          entity: z.enum(CustomFieldEntityDB),
          recordId: z.uuid(),
        }),
      }),
      canEdit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.canEdit" as const,
        schema: z.boolean(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.canManage" as const,
        schema: z.boolean(),
      }),
      fields: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fieldsTotal" as const,
        schema: z.array(customFieldInputSchema),
      }),
      values: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.values" as const,
        schema: customColumnValuesSchema,
      }),
    },
  }),
  errorTypes: customFieldErrorTypes,
  successTypes: {
    title: "values.success" as const,
    description: "values.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        entity: CustomFieldEntity.CONTACT_PARTNER,
        recordId: EXAMPLE_RECORD_ID,
      },
    },
    responses: {
      default: {
        record: {
          companyId: EXAMPLE_COMPANY_ID,
          entity: CustomFieldEntity.CONTACT_PARTNER,
          recordId: EXAMPLE_RECORD_ID,
        },
        canEdit: true,
        canManage: true,
        fields: EXAMPLE_FIELDS,
        values: { region: "North" },
      },
    },
  },
});

export type CustomFieldValuesRequestOutput = typeof GET.types.RequestOutput;
export type CustomFieldValuesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
