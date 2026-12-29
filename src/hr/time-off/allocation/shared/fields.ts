/**
 * Allocation response row, shared by create and list.
 */

import { LayoutType, WidgetType } from "next-vibe/core/definition/enums";
import {
  objectField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffUnitDB, TimeOffUnitOptions } from "../../../enum";
import { scopedTranslation } from "../../../i18n";

export const allocationRowChildren = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.id" as const,
    hidden: true,
    schema: z.uuid(),
  }),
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
  year: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.year.label" as const,
    schema: z.number(),
  }),
  amount: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.amount.label" as const,
    schema: z.number(),
  }),
  note: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.note.label" as const,
    schema: z.string().nullable(),
  }),
};

export const allocationResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.allocation" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: allocationRowChildren,
});
