/** What can be filled in on a recurring invoice, new or saved. */

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { VatTreatmentDB } from "@/tax/compliance/enum";

import { invoiceDraftLineSchema } from "../../shared/draft-fields";
import {
  RECURRING_DELIVERIES,
  RECURRING_FREQUENCIES,
  recurringDeliveryOptions,
  recurringFrequencyOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { RECURRING_EXAMPLE_IDS } from "./endpoint-basics";

export const recurringLineSchema = invoiceDraftLineSchema.pick({
  productId: true,
  description: true,
  quantity: true,
  unitPrice: true,
  taxRate: true,
});

export const recurringScheduleFields = {
  partnerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.partnerId" as const,
    schema: z.uuid(),
    listEndpoint: async () =>
      (await import("@/contacts/partner/list/definition")).default.GET,
    labelField: "name",
  }),
  lineItems: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.JSON,
    label: "fields.lineItems" as const,
    description: "fields.lineItemsHint" as const,
    schema: z.array(recurringLineSchema).min(1).max(100),
  }),
  frequency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.frequency" as const,
    options: recurringFrequencyOptions,
    schema: z.enum(RECURRING_FREQUENCIES).default("MONTHLY"),
  }),
  nextRunDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.nextRunDate" as const,
    description: "fields.nextRunDateHint" as const,
    schema: z.iso.date(),
  }),
  endDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.endDate" as const,
    description: "fields.endDateHint" as const,
    schema: z.iso.date().optional(),
  }),
  delivery: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.delivery" as const,
    options: recurringDeliveryOptions,
    schema: z.enum(RECURRING_DELIVERIES).default("ISSUE"),
  }),
  dueDays: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.dueDays" as const,
    description: "fields.dueDaysHint" as const,
    schema: z.coerce.number().int().min(0).max(365).optional(),
  }),
  currency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.CURRENCY_SELECT,
    label: "fields.currency" as const,
    schema: z.enum(CurrenciesArr).optional(),
  }),
  vatTreatment: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.vatTreatment" as const,
    schema: z.enum(VatTreatmentDB).optional(),
  }),
  title: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.title" as const,
    description: "fields.titleHint" as const,
    schema: z.string().trim().max(160).optional(),
  }),
  notes: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.notes" as const,
    schema: z.string().trim().max(2000).optional(),
  }),
};

export const recurringScheduleExample = {
  partnerId: RECURRING_EXAMPLE_IDS.customer,
  lineItems: [
    { description: "Website care", quantity: 1, unitPrice: 150, taxRate: 0.19 },
  ],
  frequency: "MONTHLY" as const,
  nextRunDate: "2027-01-01",
  delivery: "ISSUE_AND_EMAIL" as const,
  dueDays: 14,
};
