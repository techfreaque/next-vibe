/**
 * Every figure about a company's invoices, bills and quotes. Dashboards pick
 * from these; what they show and where lies with the dashboard.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { companyAllowedRoles } from "@/companies/allowed-roles";

import { LATE_CHARGE_DRAFT_STATUSES } from "../credit-control/enum";
import { PAYMENT_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "figures"],
  aliases: [PAYMENT_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "payments",
  subCategory: "Transactions",
  icon: "bar-chart-2",
  tags: ["tags.payment"],
  allowedRoles: companyAllowedRoles,
  ui: { scope: "company" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.fields.companyId.label",
        description: "get.fields.companyId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.fields.range",
        figures: "get.fields.figures",
      }),
      openInvoices: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openInvoices.label",
      }),
      overdueInvoices: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.overdueInvoices.label",
      }),
      unpaidBills: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.unpaidBills.label",
      }),
      billsToPay: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.billsToPay.label",
        description: "get.figures.billsToPay.description",
      }),
      billsReceived: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.billsReceived.label",
      }),
      billsSettled: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.billsSettled.label",
      }),
      draftInvoices: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.draftInvoices.label",
      }),
      sentQuotes: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.sentQuotes.label",
      }),
      recentInvoices: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.recentInvoices.label",
      }),
      recentQuotes: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.recentQuotes.label",
      }),
      recentBills: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.recentBills.label",
      }),
      customersOverLimit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.customersOverLimit.label",
        description: "get.figures.customersOverLimit.description",
      }),
      lateInstalments: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateInstalments.label",
        description: "get.figures.lateInstalments.description",
      }),
      lateChargeAsOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.range",
        schema: z.iso.date().optional(),
      }),
      lateChargeInvoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.columns.number",
        schema: z.uuid().optional(),
      }),
      lateChargeStatus: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.columns.status",
        schema: z.enum(LATE_CHARGE_DRAFT_STATUSES).optional(),
      }),
      recurringSearch: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.recurringSearch",
        schema: z.string().trim().max(200).optional(),
      }),
      recurringMonthly: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.recurringMonthly.label",
        description: "get.figures.recurringMonthly.description",
      }),
      recurringRunning: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.recurringRunning",
      }),
      recurringDueSoon: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.recurringDueSoon",
      }),
      recurringOverdue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.recurringOverdue",
      }),
      lateFeesApproved: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateFeesApproved",
      }),
      lateFeesWaived: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateFeesWaived",
      }),
      lateFeeOverdueInvoices: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateFeeOverdueInvoices",
      }),
      lateFeesToApprove: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.lateFeesToApprove.label",
        description: "get.figures.lateFeesToApprove.description",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: { default: { figures: ["draftInvoices"] } },
    responses: {
      default: {
        draftInvoices: {
          kind: "scalar",
          current: { value: 4, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type PaymentFiguresRequestOutput = typeof GET.types.RequestOutput;
export type PaymentFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
