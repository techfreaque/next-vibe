/**
 * Employee Archive
 * POST: archive an employee who left. Refused while they still manage active
 * employees.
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
  hrDateSchema,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import { employeeSummaryResponse } from "../../shared/fields";

const EmployeeArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "employee", "[employeeId]", "archive"],
  aliases: ["hr-employee-archive"],
  title: "employeeArchive.title" as const,
  titleShort: "employeeArchive.titleShort" as const,
  description: "employeeArchive.description" as const,
  category: "hr",
  subCategory: "HR: Employees",
  icon: "archive" as const,
  tags: ["tags.hr" as const, "tags.employee" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-employee", scope: "company" },

  fields: customWidgetObject({
    render: EmployeeArchiveWidgetLazy,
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
      endDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.endDate.label" as const,
        description: "fields.archiveEndDate.description" as const,
        schema: hrDateSchema.optional(),
      }),

      employee: employeeSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "employeeArchive.success.title" as const,
    description: "employeeArchive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { employeeId: HR_EXAMPLE_IDS.employee } },
    requests: { default: { endDate: "2026-12-31" } },
    responses: {
      default: {
        employee: {
          id: HR_EXAMPLE_IDS.employee,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Anna Weber",
          jobTitle: "Warehouse lead",
          isActive: false,
        },
      },
    },
  },
});

export type EmployeeArchiveRequestOutput = typeof POST.types.RequestOutput;
export type EmployeeArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
