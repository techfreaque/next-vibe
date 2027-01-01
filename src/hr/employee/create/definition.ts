/**
 * Employee Create
 * POST: add an employee to a company. A login is optional: link one by the
 * email of a company member.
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

import { EmploymentType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../shared/definition-shared";
import {
  employeeDirectoryFields,
  employeePrivateFields,
  employeeSummaryResponse,
} from "../shared/fields";

const EmployeeCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "employee", "create"],
  aliases: ["hr-employee-create"],
  title: "employeeCreate.title" as const,
  titleShort: "employeeCreate.titleShort" as const,
  description: "employeeCreate.description" as const,
  category: "hr",
  subCategory: "HR: Employees",
  icon: "user-plus" as const,
  tags: ["tags.hr" as const, "tags.employee" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-employee", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ responseData, logger }) => {
        const [{ markJustSaved }, { apiClient }, list] = await Promise.all([
          import("next-vibe/unified-ui/hooks/use-just-saved"),
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        markJustSaved(responseData.employee.id);
        await apiClient.refetchEndpointVariants(list.default.GET, logger);
      },
    },
  },

  fields: customWidgetObject({
    render: EmployeeCreateWidgetLazy,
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
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(200),
      }),
      ...employeeDirectoryFields,
      ...employeePrivateFields,

      employee: employeeSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "employeeCreate.success.title" as const,
    description: "employeeCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        name: "Anna Weber",
        employeeNumber: "E-0001",
        jobTitle: "Warehouse lead",
        employmentType: EmploymentType.FULL_TIME,
        weeklyHours: 40,
        startDate: "2026-01-05",
        workEmail: "anna.weber@example.com",
      },
    },
    responses: {
      default: {
        employee: {
          id: HR_EXAMPLE_IDS.employee,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Anna Weber",
          jobTitle: "Warehouse lead",
          isActive: true,
        },
      },
    },
  },
});

export type EmployeeCreateRequestOutput = typeof POST.types.RequestOutput;
export type EmployeeCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
