/**
 * Department Update
 * PATCH: rename, move, set the head or add the matching dimension.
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
  departmentEditableFields,
  departmentSummaryResponse,
} from "../../shared/fields";

const DepartmentUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepartmentUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["hr", "department", "[departmentId]", "update"],
  aliases: ["hr-department-update"],
  title: "departmentUpdate.title" as const,
  titleShort: "departmentUpdate.titleShort" as const,
  description: "departmentUpdate.description" as const,
  category: "hr",
  subCategory: "HR: Departments",
  icon: "pencil" as const,
  tags: ["tags.hr" as const, "tags.department" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-department", scope: "company" },

  fields: customWidgetObject({
    render: DepartmentUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      departmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.departmentId.label" as const,
        description: "fields.departmentId.description" as const,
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
        description: "fields.departmentName.description" as const,
        placeholder: "fields.departmentName.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(120).optional(),
      }),
      ...departmentEditableFields,

      department: departmentSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "departmentUpdate.success.title" as const,
    description: "departmentUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { departmentId: HR_EXAMPLE_IDS.department } },
    requests: { default: { managerEmployeeId: HR_EXAMPLE_IDS.manager } },
    responses: {
      default: {
        department: {
          id: HR_EXAMPLE_IDS.department,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Warehouse",
          code: "WH",
          dimensionId: null,
          isActive: true,
        },
      },
    },
  },
});

export type DepartmentUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type DepartmentUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
