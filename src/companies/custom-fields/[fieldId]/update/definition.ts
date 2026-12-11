/**
 * Custom fields: rename a field, change its choices, order or list column,
 * or archive it. Stored values stay under the field's key.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { customFieldErrorTypes } from "../../errors";
import { scopedTranslation } from "../../i18n";

const CustomFieldUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CustomFieldUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["companies", "custom-fields", "[fieldId]", "update"],
  aliases: ["custom-field-update"] as const,
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "pencil" as const,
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
          import("../../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CustomFieldUpdateWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      fieldId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.fieldId" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "label",
      }),
      label: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.label" as const,
        description: "fields.labelHint" as const,
        placeholder: "fields.labelPlaceholder" as const,
        schema: z.string().trim().min(1).max(80).optional(),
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
        schema: z.boolean().optional(),
      }),
      showInList: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.showInList" as const,
        description: "fields.showInListHint" as const,
        schema: z.boolean().optional(),
      }),
      position: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.position" as const,
        schema: z.coerce.number().int().min(0).max(999).optional(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isActive" as const,
        description: "fields.isActiveHint" as const,
        schema: z.boolean().optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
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
    title: "update.success" as const,
    description: "update.description" as const,
  },
  examples: {
    urlPathParams: {
      default: { fieldId: "00000000-0000-0000-0000-000000000101" },
    },
    requests: {
      default: { label: "Sales region", optionsText: "North\nSouth\nExport" },
    },
    responses: {
      default: {
        id: "00000000-0000-0000-0000-000000000101",
        savedLabel: "Sales region",
      },
    },
  },
});

export type CustomFieldUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type CustomFieldUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
