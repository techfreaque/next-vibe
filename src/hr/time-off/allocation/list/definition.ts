/**
 * Time Off Allocation List
 * GET: who was granted how many days or hours of which type, per year.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import {
  HR_COMPANY_BINDING,
  HR_PAGING,
  hrCompanyFilterField,
  hrListResponseFields,
  hrPagingFields,
} from "../../../shared/list-fields";
import { allocationRowChildren } from "../shared/fields";
import { HR_ALLOCATIONS_ALIAS } from "./constants";

const AllocationListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AllocationListWidget })),
);

const AllocationListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AllocationListControls })),
);

const fields = customWidgetObject({
  render: AllocationListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: hrCompanyFilterField,
    employeeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.employeeId.label" as const,
      description: "fields.employeeFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../../employee/list/definition")).default.GET,
      labelField: "name",
    }),
    typeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.typeId.label",
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    year: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "year",
      label: "fields.year.label" as const,
      description: "fields.yearFilter.description" as const,
      columns: 4,
      schema: z.coerce.number().int().min(2000).max(2100).optional(),
    }),
    ...hrPagingFields,

    ...hrListResponseFields,
    allocations: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: allocationRowChildren,
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "time-off", "allocation", "list"],
  aliases: [HR_ALLOCATIONS_ALIAS] as const,
  title: "allocationList.title" as const,
  titleShort: "allocationList.titleShort" as const,
  description: "allocationList.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "calendar" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    recordOf: "hr-time-off-allocation",
    scope: "company",
    view: {
      controls: AllocationListControls,
      rows: "allocations",
      identity: "id",
      title: "employeeName",
      presentation: {
        priority: ["amount", "typeName", "year", "note"],
      },
      empty: {
        title: "widget.emptyAllocations",
        hint: "widget.emptyAllocationsHint",
      },
      columns: ["employeeName", "typeName", "year", "amount", "note"],
      filters: ["employeeId", "year", "typeId"],
      paging: HR_PAGING,
      company: HR_COMPANY_BINDING,
      group: { field: "typeName" },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "allocationList.success.title" as const,
    description: "allocationList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        year: 2026,
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        selectedCompanyId: HR_EXAMPLE_IDS.company,
        canWrite: true,
        allocations: [
          {
            id: HR_EXAMPLE_IDS.allocation,
            employeeId: HR_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            typeId: HR_EXAMPLE_IDS.type,
            typeName: "Paid leave",
            unit: TimeOffUnit.DAYS,
            year: 2026,
            amount: 25,
            note: null,
          },
        ],
      },
    },
  },
});

export type AllocationListRequestOutput = typeof GET.types.RequestOutput;
export type AllocationListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
