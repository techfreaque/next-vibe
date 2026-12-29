/**
 * Saved time off request returned by create and every status action.
 */

import { LayoutType, WidgetType } from "next-vibe/core/definition/enums";
import {
  objectField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  TimeOffRequestStatus,
  TimeOffRequestStatusDB,
  TimeOffRequestStatusOptions,
  TimeOffUnit,
  TimeOffUnitDB,
  TimeOffUnitOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { HR_EXAMPLE_IDS } from "../../../shared/definition-shared";

export const timeOffRequestResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.request" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    companyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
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
    startDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.startDate.label" as const,
      schema: z.string(),
    }),
    endDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.endDate.label" as const,
      schema: z.string(),
    }),
    amount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.amount.label" as const,
      schema: z.number(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.requestStatus.label" as const,
      options: TimeOffRequestStatusOptions,
      schema: z.enum(TimeOffRequestStatusDB),
    }),
    decisionNote: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.decisionNote.label" as const,
      schema: z.string().nullable(),
    }),
  },
});

export const timeOffRequestExample = (
  status: (typeof TimeOffRequestStatusDB)[number],
): {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  typeName: string;
  unit: (typeof TimeOffUnitDB)[number];
  startDate: string;
  endDate: string;
  amount: number;
  status: (typeof TimeOffRequestStatusDB)[number];
  decisionNote: string | null;
} => ({
  id: HR_EXAMPLE_IDS.request,
  companyId: HR_EXAMPLE_IDS.company,
  employeeId: HR_EXAMPLE_IDS.employee,
  employeeName: "Anna Weber",
  typeName: "Paid leave",
  unit: TimeOffUnit.DAYS,
  startDate: "2026-08-03",
  endDate: "2026-08-07",
  amount: 5,
  status,
  decisionNote:
    status === TimeOffRequestStatus.REFUSED ? "Inventory week" : null,
});
