/**
 * Activity fields shared by the activity endpoints.
 */

import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CrmActivityKindDB, CrmActivityKindOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmDateSchema,
  crmDayResponseSchema,
} from "../../shared/endpoint-basics";

export const activityEditableFields = {
  kind: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.kind.label" as const,
    description: "fields.kind.description" as const,
    placeholder: "fields.kind.placeholder" as const,
    options: CrmActivityKindOptions,
    columns: 6,
    schema: z.enum(CrmActivityKindDB).optional(),
  }),
  dueDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.dueDate.label" as const,
    description: "fields.dueDate.description" as const,
    placeholder: "fields.dueDate.placeholder" as const,
    columns: 6,
    schema: crmDateSchema.optional(),
  }),
  note: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.note.label" as const,
    description: "fields.note.description" as const,
    placeholder: "fields.note.placeholder" as const,
    columns: 12,
    schema: z.string().max(4000).optional(),
  }),
  assignedUserId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.assignedUserId.label" as const,
    description: "fields.assignedUserId.description" as const,
    placeholder: "fields.assignedUserId.placeholder" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async () =>
      (await import("@/companies/[companyId]/members/list/definition")).default
        .GET,
    labelField: "name",
  }),
};

export const activitySummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    opportunityId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.opportunity" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    kind: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      label: "response.kind" as const,
      enumOptions: CrmActivityKindOptions,
      schema: z.enum(CrmActivityKindDB),
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.summary" as const,
      schema: z.string(),
    }),
    dueDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.DATE,
      label: "response.dueDate" as const,
      schema: crmDayResponseSchema.nullable(),
    }),
    assignedUserId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.assignedName" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    doneAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.doneAt" as const,
      schema: z.string().nullable(),
    }),
  },
});

export const ACTIVITY_SUMMARY_EXAMPLE = {
  id: CRM_EXAMPLE_IDS.activity,
  opportunityId: CRM_EXAMPLE_IDS.opportunity,
  kind: "enums.activityKind.call" as const,
  summary: "Call about the offer",
  dueDate: "2026-12-09",
  assignedUserId: CRM_EXAMPLE_IDS.user,
  doneAt: null,
};
