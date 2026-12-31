/**
 * What all referral codes bring in and cost. Dashboards pick from these
 * figures; the referral overview shows them per code.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { analyticsSourceFields } from "next-vibe/dataflow/dashboard/analytics";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { referralOverviewFilters } from "../overview/definition";
import { scopedTranslation } from "../overview/i18n";
import { REFERRAL_PROGRAM_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["referral", "admin", "figures"],
  aliases: [REFERRAL_PROGRAM_FIGURES_ALIAS],
  title: "figures.title",
  titleShort: "figures.title",
  description: "figures.description",
  icon: "trending-up",
  category: "referral",
  subCategory: "Program",
  tags: ["tags.referral", "tags.analytics"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...referralOverviewFilters,
      onOverview: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.title",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.widget.table.dimension",
        description: "figures.code",
        schema: z.string().trim().min(1).max(100).optional(),
      }),
      trafficOverTime: senseFigureField(scopedTranslation, "series", {
        label: "get.widget.chart.traffic",
      }),
      codes: senseFigureField(scopedTranslation, "groups", {
        label: "get.widget.table.title",
      }),
      payoutStates: senseFigureField(scopedTranslation, "groups", {
        label: "get.widget.payouts.title",
      }),
      clicks: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.clicks",
      }),
      leads: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.leads",
      }),
      signups: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.signups",
      }),
      payers: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.payers",
      }),
      revenue: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.revenue",
      }),
      commission: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.commission",
      }),
      payoutsPaid: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.payoutsPaid",
      }),
      openPayouts: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.openPayouts",
      }),
      conversionsOverTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.conversionsOverTime",
      }),
      moneyOverTime: senseFigureField(scopedTranslation, "series", {
        label: "figures.moneyOverTime",
      }),
      balanceFree: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.balanceFree",
      }),
      balanceOpen: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.balanceOpen",
      }),
      balanceConfirmed: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.balanceConfirmed",
      }),
      balancePaidOut: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.balancePaidOut",
      }),
      balanceCheck: senseFigureField(scopedTranslation, "status", {
        label: "figures.balanceCheck",
      }),
      commissionByLevel: senseFigureField(scopedTranslation, "groups", {
        label: "figures.commissionByLevel",
      }),
      referredAccounts: senseFigureField(scopedTranslation, "records", {
        label: "figures.referredAccounts",
      }),
      partnerPayouts: senseFigureField(scopedTranslation, "records", {
        label: "figures.partnerPayouts",
      }),
      conversionFunnel: senseFigureField(scopedTranslation, "funnel", {
        label: "figures.conversionFunnel",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    requests: { default: { figures: ["signups"] } },
    responses: {
      default: {
        signups: {
          kind: "scalar",
          current: { value: 33, state: "ready" },
          baseline: { value: 25, state: "ready" },
        },
      },
    },
  },
});

export type ReferralProgramFiguresRequestOutput =
  typeof GET.types.RequestOutput;
export type ReferralProgramFiguresResponseOutput =
  typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
