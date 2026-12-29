/**
 * What a partner's referrals brought in, always their own. Dashboards pick from
 * these figures.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { objectField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { scopedTranslation } from "../i18n";
import { REFERRAL_FIGURES_ALIAS } from "./constants";

const allowedRoles = [
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["referral", "figures"],
  aliases: [REFERRAL_FIGURES_ALIAS],
  title: "stats.figures.title",
  titleShort: "stats.figures.title",
  description: "stats.figures.description",
  icon: "trending-up",
  category: "referral",
  subCategory: "Program",
  tags: ["tags.referral", "tags.get"],
  allowedRoles,
  ui: { scope: "self" },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      ...senseSourceRequestFields(scopedTranslation, {
        range: "stats.get.period",
        figures: "stats.figures.only",
      }),
      signups: senseFigureField(scopedTranslation, "scalar", {
        label: "stats.fields.totalSignups",
        description: "stats.fields.totalSignupsDescription",
      }),
      purchaseValue: senseFigureField(scopedTranslation, "scalar", {
        label: "stats.fields.totalRevenue",
        description: "stats.fields.totalRevenueDescription",
      }),
      earned: senseFigureField(scopedTranslation, "scalar", {
        label: "stats.fields.totalEarned",
        description: "stats.fields.totalEarnedDescription",
      }),
      available: senseFigureField(scopedTranslation, "scalar", {
        label: "stats.fields.availableBalance",
        description: "stats.fields.availableBalanceDescription",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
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
      title: "errors.serverError.title",
      description: "errors.serverError.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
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
          unit: { kind: "count" },
          current: { value: 10, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type ReferralFiguresRequestOutput = typeof GET.types.RequestOutput;
export type ReferralFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
