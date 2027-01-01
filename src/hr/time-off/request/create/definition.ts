/**
 * Time Off Request Create
 * POST: save a draft or record time off immediately. Days follow the employee’s
 * work calendar; hourly types use the hours entered.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffRequestStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrDateSchema,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import { timeOffMutationOptions } from "../../shared/refresh";
import {
  timeOffRequestExample,
  timeOffRequestResponse,
} from "../shared/fields";

const RequestCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffRequestCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "time-off", "request", "create"],
  aliases: ["hr-time-off-request"],
  title: "requestCreate.title" as const,
  titleShort: "requestCreate.titleShort" as const,
  description: "requestCreate.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "calendar" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-request", scope: "company" },

  fields: customWidgetObject({
    render: RequestCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.requestEmployee.description" as const,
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
      startDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.startDate.label" as const,
        theme: { style: "asterisk" } as const,
        description: "fields.requestStart.description" as const,
        columns: 6,
        schema: hrDateSchema,
      }),
      endDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.endDate.label" as const,
        description: "fields.requestEnd.description" as const,
        columns: 6,
        schema: hrDateSchema.optional(),
      }),
      hours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.hours.label" as const,
        description: "fields.hours.description" as const,
        columns: 4,
        schema: z.coerce.number().min(0.25).max(2000).optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason.label" as const,
        description: "fields.reason.description" as const,
        placeholder: "fields.reason.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(1000).optional(),
      }),

      recordNow: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "workflow.recordTimeOff",
        description: "workflow.recordNow",
        columns: 12,
        schema: z.boolean().optional(),
      }),
      maximumNewAllowance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "workflow.grantDays",
        schema: z.number().min(0).max(999999.99).optional(),
      }),
      request: timeOffRequestResponse,
      addedAllowance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.allocated",
        schema: z.number().optional(),
      }),
    },
  }),

  options: { mutationOptions: timeOffMutationOptions },
  errorTypes: hrErrorTypes,

  successTypes: {
    title: "requestCreate.success.title" as const,
    description: "requestCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        employeeId: HR_EXAMPLE_IDS.employee,
        typeId: HR_EXAMPLE_IDS.type,
        startDate: "2026-08-03",
        endDate: "2026-08-07",
        reason: "Summer holiday",
      },
    },
    responses: {
      default: {
        request: timeOffRequestExample(TimeOffRequestStatus.DRAFT),
      },
    },
  },
});

export type TimeOffRequestCreateRequestOutput = typeof POST.types.RequestOutput;
export type TimeOffRequestCreateResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
