/**
 * Time off balance row, shared by the balance report and the employee record:
 * what is left and, in words, why.
 */

import { LayoutType, WidgetType } from "next-vibe/core/definition/enums";
import {
  objectField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffUnitDB, TimeOffUnitOptions } from "../enum";
import { scopedTranslation } from "../i18n";

export const balanceRowsField = responseArrayField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  columns: 12,
  child: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { response: true },
    children: {
      employeeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.employeeId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      employeeName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.employeeId.label" as const,
        schema: z.string(),
      }),
      typeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.typeId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      typeName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.typeId.label" as const,
        schema: z.string(),
      }),
      unit: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.unit.label" as const,
        options: TimeOffUnitOptions,
        schema: z.enum(TimeOffUnitDB),
      }),
      allocated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.allocated" as const,
        schema: z.number(),
      }),
      carriedIn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.carriedIn" as const,
        schema: z.number(),
      }),
      carriedOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.carriedOut" as const,
        schema: z.number(),
      }),
      taken: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.taken" as const,
        schema: z.number(),
      }),
      pending: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.pending" as const,
        schema: z.number(),
      }),
      remaining: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.remaining" as const,
        schema: z.number().nullable(),
      }),
      left: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.left" as const,
        schema: z.string(),
      }),
      allowanceEntered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.allowanceEntered" as const,
        schema: z.boolean(),
      }),
      lastYearLeft: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.lastYearLeft" as const,
        schema: z.number(),
      }),
      why: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.why" as const,
        schema: z.string(),
      }),
    },
  }),
});
