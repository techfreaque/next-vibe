/**
 * Department Archive
 * POST: archive a department nobody works in any more.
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
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import { departmentSummaryResponse } from "../../shared/fields";

const DepartmentArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepartmentArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "department", "[departmentId]", "archive"],
  aliases: ["hr-department-archive"],
  title: "departmentArchive.title" as const,
  titleShort: "departmentArchive.titleShort" as const,
  description: "departmentArchive.description" as const,
  category: "hr",
  subCategory: "HR: Departments",
  icon: "archive" as const,
  tags: ["tags.hr" as const, "tags.department" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-department", scope: "company" },

  fields: customWidgetObject({
    render: DepartmentArchiveWidgetLazy,
    usage: { request: "urlPathParams", response: true },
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

      department: departmentSummaryResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "departmentArchive.success.title" as const,
    description: "departmentArchive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { departmentId: HR_EXAMPLE_IDS.department } },
    responses: {
      default: {
        department: {
          id: HR_EXAMPLE_IDS.department,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Warehouse",
          code: "WH",
          dimensionId: null,
          isActive: false,
        },
      },
    },
  },
});

export type DepartmentArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
