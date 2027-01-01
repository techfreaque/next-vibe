/**
 * Department Create
 * POST: add a department, optionally under a parent and with a matching
 * DEPARTMENT accounting dimension for cost reporting.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../shared/definition-shared";
import {
  departmentEditableFields,
  departmentSummaryResponse,
} from "../shared/fields";

const DepartmentCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepartmentCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "department", "create"],
  aliases: ["hr-department-create"],
  title: "departmentCreate.title" as const,
  titleShort: "departmentCreate.titleShort" as const,
  description: "departmentCreate.description" as const,
  category: "hr",
  subCategory: "HR: Departments",
  icon: "plus" as const,
  tags: ["tags.hr" as const, "tags.department" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-department", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ responseData, logger }) => {
        const [{ markJustSaved }, { apiClient }, list] = await Promise.all([
          import("next-vibe/unified-ui/hooks/use-just-saved"),
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        markJustSaved(responseData.department.id);
        await apiClient.refetchEndpointVariants(list.default.GET, logger);
      },
    },
  },

  fields: customWidgetObject({
    render: DepartmentCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.departmentName.description" as const,
        placeholder: "fields.departmentName.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(120),
      }),
      ...departmentEditableFields,

      department: departmentSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "departmentCreate.success.title" as const,
    description: "departmentCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        name: "Warehouse",
        code: "WH",
        createDimension: true,
      },
    },
    responses: {
      default: {
        department: {
          id: HR_EXAMPLE_IDS.department,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Warehouse",
          code: "WH",
          dimensionId: HR_EXAMPLE_IDS.allocation,
          isActive: true,
        },
      },
    },
  },
});

export type DepartmentCreateRequestOutput = typeof POST.types.RequestOutput;
export type DepartmentCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
