/**
 * Time Off Allocation Create
 * POST: grant an employee days or hours of a type for one year
 * (e.g. 25 days paid leave for 2026).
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

import { TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import { timeOffMutationOptions } from "../../shared/refresh";
import { allocationResponse } from "../shared/fields";
import { HR_ALLOCATE_ALIAS } from "./constants";

const AllocationCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AllocationCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "time-off", "allocation", "create"],
  aliases: [HR_ALLOCATE_ALIAS],
  title: "allocationCreate.title" as const,
  titleShort: "allocationCreate.titleShort" as const,
  description: "allocationCreate.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "plus" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-allocation", scope: "company" },

  fields: customWidgetObject({
    render: AllocationCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.employeeId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../../employee/list/definition")).default.GET,
        labelField: "name",
      }),
      typeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.typeId.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.typeId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../type/list/definition")).default.GET,
        labelField: "name",
      }),
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "year",
        label: "fields.year.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.year.description" as const,
        columns: 4,
        schema: z.coerce.number().int().min(2000).max(2100),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.allocationAmount.description" as const,
        columns: 4,
        schema: z.coerce.number().min(-366).max(2000),
      }),
      carryFromYear: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "year",
        label: "allocationCreate.carry.from" as const,
        hidden: true,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.note.label" as const,
        description: "fields.note.description" as const,
        placeholder: "fields.note.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(500).optional(),
      }),

      allocation: allocationResponse,
    },
  }),

  options: { mutationOptions: timeOffMutationOptions },
  errorTypes: hrErrorTypes,

  successTypes: {
    title: "allocationCreate.success.title" as const,
    description: "allocationCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        employeeId: HR_EXAMPLE_IDS.employee,
        typeId: HR_EXAMPLE_IDS.type,
        year: 2026,
        amount: 25,
      },
    },
    responses: {
      default: {
        allocation: {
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
      },
    },
  },
});

export type AllocationCreateRequestOutput = typeof POST.types.RequestOutput;
export type AllocationCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
