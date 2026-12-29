/**
 * Time Off Type Update
 * PATCH: rename a type, change its rules or archive it.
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

import { TimeOffUnit } from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../../shared/definition-shared";
import {
  timeOffTypeEditableFields,
  timeOffTypeResponse,
} from "../../shared/fields";

const TypeUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffTypeUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["hr", "time-off", "type", "[typeId]", "update"],
  aliases: ["hr-time-off-type-update"],
  title: "typeUpdate.title" as const,
  titleShort: "typeUpdate.titleShort" as const,
  description: "typeUpdate.description" as const,
  category: "hr",
  subCategory: "HR: Configuration",
  icon: "pencil" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "action", recordOf: "hr-time-off-type", scope: "company" },

  fields: customWidgetObject({
    render: TypeUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      typeId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.typeId.label" as const,
        description: "fields.typeId.description" as const,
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
        description: "fields.typeName.description" as const,
        placeholder: "fields.typeName.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(120).optional(),
      }),
      ...timeOffTypeEditableFields,
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isActive.label" as const,
        description: "fields.typeActive.description" as const,
        columns: 4,
        schema: z.boolean().optional(),
      }),

      type: timeOffTypeResponse,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "typeUpdate.success.title" as const,
    description: "typeUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { typeId: HR_EXAMPLE_IDS.type } },
    requests: { default: { requiresApproval: false } },
    responses: {
      default: {
        type: {
          id: HR_EXAMPLE_IDS.type,
          companyId: HR_EXAMPLE_IDS.company,
          name: "Sick leave",
          code: "SICK_LEAVE",
          unit: TimeOffUnit.DAYS,
          isActive: true,
        },
      },
    },
  },
});

export type TimeOffTypeUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type TimeOffTypeUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
