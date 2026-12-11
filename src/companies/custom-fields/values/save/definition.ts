/**
 * Custom field values of one record: save the values the user changed.
 * Checked against the field definitions (type, choices, required).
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
} from "../../enum";
import { customFieldErrorTypes } from "../../errors";
import { scopedTranslation } from "../../i18n";
import { EXAMPLE_COMPANY_ID, EXAMPLE_RECORD_ID } from "../../schema";

const CustomFieldSaveWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CustomFieldSaveWidget })),
);

const { PUT } = createEndpoint({
  scopedTranslation,
  method: Methods.PUT,
  path: ["companies", "custom-fields", "values", "save"],
  aliases: ["custom-field-values-save"] as const,
  title: "save.title" as const,
  titleShort: "save.titleShort" as const,
  description: "save.description" as const,
  category: "companies",
  subCategory: "Company Management",
  icon: "save" as const,
  tags: ["tags.customFields" as const],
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
        const [{ apiClient }, valuesDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(valuesDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: CustomFieldSaveWidget,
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
        options: CustomFieldEntityOptions,
        schema: z.enum(CustomFieldEntityDB),
      }),
      recordId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.recordId" as const,
        schema: z.uuid(),
      }),
      values: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.values" as const,
        schema: customColumnValuesSchema,
      }),

      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.values" as const,
        schema: customColumnValuesSchema,
      }),
    },
  }),
  errorTypes: customFieldErrorTypes,
  successTypes: {
    title: "save.success" as const,
    description: "save.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        entity: CustomFieldEntity.CONTACT_PARTNER,
        recordId: EXAMPLE_RECORD_ID,
        values: { region: "South", contract_number: "K-2026-17" },
      },
    },
    responses: {
      default: { saved: { region: "South", contract_number: "K-2026-17" } },
    },
  },
});

export type CustomFieldSaveRequestOutput = typeof PUT.types.RequestOutput;
export type CustomFieldSaveResponseOutput = typeof PUT.types.ResponseOutput;

const definitions = { PUT } as const;
export default definitions;
