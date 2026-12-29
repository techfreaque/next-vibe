/**
 * What a partner's referrals brought in: a dashboard whose blocks they can
 * change. The shipped blocks are in ./layout.ts, the numbers in ../figures.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  SenseDashboardWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";

import { scopedTranslation } from "../i18n";
import { REFERRAL_STATS_ALIAS } from "./constants";

export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["referral", "stats"],
  aliases: [REFERRAL_STATS_ALIAS],
  title: "stats.get.title" as const,
  titleShort: "stats.get.titleShort" as const,
  description: "stats.get.description" as const,
  category: "referral" as const,
  subCategory: "Program" as const,
  ui: { kind: "dashboard", scope: "self", webPage: { path: "user/referral" } },
  icon: "trending-up" as const,
  tags: ["tags.referral" as const, "tags.get" as const],
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  defaultWebPinned: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: SenseDashboardWidgetLazy,
    usage: { request: "data", response: true } as const,
    children: dashboardFields(scopedTranslation, {
      period: "stats.get.period",
    }),
  }),

  examples: {
    requests: { default: {} },
    responses: {
      default: {
        view: {
          dashboard: REFERRAL_STATS_ALIAS,
          title: "Referral Statistics",
          companyId: null,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
      },
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.serverError.title" as const,
      description: "errors.serverError.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
});

export type ReferralStatsRequestOutput = typeof GET.types.RequestOutput;
export type ReferralStatsResponseOutput = typeof GET.types.ResponseOutput;

export default { GET } as const;
