/**
 * Time Off Type Create
 * POST: add a kind of time off (e.g. parental leave, training days).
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
import {
  timeOffTypeEditableFields,
  timeOffTypeResponse,
} from "../shared/fields";

const TypeCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffTypeCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hr", "time-off", "type", "create"],
  aliases: ["hr-time-off-type-create"],
  title: "typeCreate.title" as const,
  titleShort: "typeCreate.titleShort" as const,
  description: "typeCreate.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "plus" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-type", scope: "company" },

  fields: customWidgetObject({
    render: TypeCreateWidgetLazy,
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
        description: "fields.typeName.description" as const,
        placeholder: "fields.typeName.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(120),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.code.label" as const,
        description: "fields.typeCode.description" as const,
        placeholder: "fields.typeCode.placeholder" as const,
        columns: 4,
        schema: z.string().trim().min(1).max(40),
      }),
      ...timeOffTypeEditableFields,

      type: timeOffTypeResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "typeCreate.success.title" as const,
    description: "typeCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        name: "Training days",
        code: "TRAINING",
        unit: TimeOffUnit.DAYS,
        isPaid: true,
        requiresApproval: true,
        requiresAllocation: true,
      },
    },
    responses: {
      default: {
        type: {
          id: HR_EXAMPLE_IDS.type,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Training days",
          code: "TRAINING",
          unit: TimeOffUnit.DAYS,
          isActive: true,
        },
      },
    },
  },
});

export type TimeOffTypeCreateRequestOutput = typeof POST.types.RequestOutput;
export type TimeOffTypeCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
