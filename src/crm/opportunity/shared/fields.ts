/**
 * Opportunity fields shared by the opportunity endpoints: the editable
 * request fields and the opportunity summary returned by every action.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { OpportunityStatusDB, OpportunityStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  crmDateSchema,
  crmDayResponseSchema,
} from "../../shared/endpoint-basics";

export const opportunityIdPathField = requestUrlPathParamsField(
  scopedTranslation,
  {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.opportunityId.label" as const,
    description: "fields.opportunityId.description" as const,
    placeholder: "fields.opportunityId.placeholder" as const,
    hidden: true,
    schema: z.uuid(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("../list/definition")).default.GET,
    labelField: "title",
  },
);

/** Editable fields; create makes `title` required. */
export const opportunityEditableFields = {
  partnerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.partnerId.label" as const,
    description: "fields.partnerId.description" as const,
    placeholder: "fields.partnerId.placeholder" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/contacts/partner/list/definition")).default.GET,
    labelField: "name",
  }),
  companyName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.companyName.label" as const,
    description: "fields.companyName.description" as const,
    placeholder: "fields.companyName.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(200).optional(),
  }),
  contactName: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.contactName.label" as const,
    description: "fields.contactName.description" as const,
    placeholder: "fields.contactName.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(200).optional(),
  }),
  email: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.EMAIL,
    label: "fields.email.label" as const,
    description: "fields.email.description" as const,
    placeholder: "fields.email.placeholder" as const,
    columns: 6,
    schema: z.union([z.email().max(255), z.literal("")]).optional(),
  }),
  phone: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.phone.label" as const,
    description: "fields.phone.description" as const,
    placeholder: "fields.phone.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(50).optional(),
  }),
  ownerUserId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.UUID,
    label: "fields.ownerUserId.label" as const,
    description: "fields.ownerUserId.description" as const,
    placeholder: "fields.ownerUserId.placeholder" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
  }),
  expectedRevenue: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.expectedRevenue.label" as const,
    description: "fields.expectedRevenue.description" as const,
    placeholder: "fields.expectedRevenue.placeholder" as const,
    columns: 6,
    schema: z.number().min(0).max(999_999_999_999).nullable().optional(),
  }),
  currency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.CURRENCY_SELECT,
    label: "fields.currency.label" as const,
    description: "fields.currency.description" as const,
    placeholder: "fields.currency.placeholder" as const,
    columns: 6,
    schema: z.enum(CurrenciesArr).optional(),
  }),
  probability: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.probability.label" as const,
    description: "fields.probability.description" as const,
    placeholder: "fields.probability.placeholder" as const,
    columns: 6,
    schema: z.coerce.number().int().min(0).max(100).optional(),
  }),
  expectedCloseDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.expectedCloseDate.label" as const,
    description: "fields.expectedCloseDate.description" as const,
    placeholder: "fields.expectedCloseDate.placeholder" as const,
    columns: 6,
    schema: crmDateSchema.nullable().optional(),
  }),
  source: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.source.label" as const,
    description: "fields.source.description" as const,
    placeholder: "fields.source.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(120).optional(),
  }),
  tags: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TAGS,
    label: "fields.tags.label" as const,
    description: "fields.tags.description" as const,
    placeholder: "fields.tags.placeholder" as const,
    columns: 12,
    allowCustom: true,
    maxTags: 20,
    schema: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  }),
  description: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.description.label" as const,
    description: "fields.description.description" as const,
    placeholder: "fields.description.placeholder" as const,
    columns: 12,
    schema: z.string().max(4000).optional(),
  }),
};

export const opportunityRowSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  customer: z.string().nullable(),
  partnerId: z.uuid().nullable(),
  stageId: z.uuid(),
  stageName: z.string(),
  status: z.enum(OpportunityStatusDB),
  expectedRevenue: z.number().nullable(),
  weightedRevenue: z.number().nullable(),
  currency: z.string(),
  probability: z.number().int(),
  expectedCloseDate: crmDayResponseSchema.nullable(),
  ownerUserId: z.uuid().nullable(),
  ownerName: z.string().nullable(),
  nextActivityDate: crmDayResponseSchema.nullable(),
  nextActivityOverdue: z.boolean(),
  estimateId: z.uuid().nullable(),
});

/** The opportunity after an action: what the pipeline and record show. */
export const opportunitySummaryResponse = objectField(scopedTranslation, {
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
    title: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.title" as const,
      schema: z.string(),
    }),
    stageId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.stage" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    stageName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.stageName" as const,
      schema: z.string(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      label: "response.status" as const,
      enumOptions: OpportunityStatusOptions,
      schema: z.enum(OpportunityStatusDB),
    }),
    probability: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.probability" as const,
      schema: z.number().int(),
    }),
    expectedRevenue: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.expectedRevenue" as const,
      schema: z.number().nullable(),
    }),
    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currency" as const,
      schema: z.string(),
    }),
    partnerId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.customer" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    estimateId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.estimateId" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
  },
});

export const OPPORTUNITY_SUMMARY_EXAMPLE = {
  id: "323e4567-e89b-12d3-a456-426614174100",
  title: "20 office chairs",
  stageId: "223e4567-e89b-12d3-a456-426614174100",
  stageName: "Qualified",
  status: "enums.opportunityStatus.open" as const,
  probability: 25,
  expectedRevenue: 4800,
  currency: "EUR",
  partnerId: null,
  estimateId: null,
};
