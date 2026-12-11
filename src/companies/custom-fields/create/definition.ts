/**
 * Custom fields: add a field to every contact, product or project of the
 * company. The label is stored exactly as typed.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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
  CustomFieldType,
  CustomFieldTypeDB,
  CustomFieldTypeOptions,
} from "../enum";
import { customFieldErrorTypes } from "../errors";
import { scopedTranslation } from "../i18n";

const CustomFieldCreateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CustomFieldCreateWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-0000-0000-000000000001";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["companies", "custom-fields", "create"],
  aliases: ["custom-field-create"] as const,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "plus" as const,
  tags: ["tags.customFields" as const, "tags.settings" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", recordOf: "custom-field", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CustomFieldCreateWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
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
        schema: z.enum(CustomFieldEntityDB),
      }),
      label: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.label" as const,
        description: "fields.labelHint" as const,
        placeholder: "fields.labelPlaceholder" as const,
        schema: z.string().trim().min(1).max(80),
      }),
      fieldType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.fieldType" as const,
        options: CustomFieldTypeOptions,
        schema: z.enum(CustomFieldTypeDB).default(CustomFieldType.TEXT),
      }),
      optionsText: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.options" as const,
        description: "fields.optionsHint" as const,
        placeholder: "fields.optionsPlaceholder" as const,
        schema: z.string().max(4000).optional(),
      }),
      required: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.required" as const,
        description: "fields.requiredHint" as const,
        schema: z.boolean().default(false),
      }),
      showInList: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.showInList" as const,
        description: "fields.showInListHint" as const,
        schema: z.boolean().default(true),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      key: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.key" as const,
        schema: z.string(),
      }),
      savedLabel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.label" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: customFieldErrorTypes,
  successTypes: {
    title: "create.success" as const,
    description: "create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        entity: CustomFieldEntity.CONTACT_PARTNER,
        label: "Region",
        fieldType: CustomFieldType.CHOICE,
        optionsText: "North\nSouth",
        required: false,
        showInList: true,
      },
    },
    responses: {
      default: {
        id: "00000000-0000-0000-0000-000000000101",
        key: "region",
        savedLabel: "Region",
      },
    },
  },
});

export type CustomFieldCreateRequestOutput = typeof POST.types.RequestOutput;
export type CustomFieldCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
