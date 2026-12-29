/**
 * Employee Update
 * PATCH: change an employee. Undefined keeps a value, an empty text clears it.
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
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import {
  employeeDirectoryFields,
  employeePrivateFields,
  employeeSummaryResponse,
} from "../../shared/fields";

const EmployeeUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["hr", "employee", "[employeeId]", "update"],
  aliases: ["hr-employee-update"],
  title: "employeeUpdate.title" as const,
  titleShort: "employeeUpdate.titleShort" as const,
  description: "employeeUpdate.description" as const,
  category: "hr",
  subCategory: "HR: Employees",
  icon: "pencil" as const,
  tags: ["tags.hr" as const, "tags.employee" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-employee", scope: "company" },

  fields: customWidgetObject({
    render: EmployeeUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      employeeId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        description: "fields.employeeId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(200).optional(),
      }),
      ...employeeDirectoryFields,
      ...employeePrivateFields,

      employee: employeeSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "employeeUpdate.success.title" as const,
    description: "employeeUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { employeeId: HR_EXAMPLE_IDS.employee } },
    requests: {
      default: { jobTitle: "Head of warehouse", managerId: null },
    },
    responses: {
      default: {
        employee: {
          id: HR_EXAMPLE_IDS.employee,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Anna Weber",
          jobTitle: "Head of warehouse",
          isActive: true,
        },
      },
    },
  },
});

export type EmployeeUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type EmployeeUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
