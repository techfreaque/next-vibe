/**
 * How far leads and signups get, which pages bring buyers and which networks
 * arrive in bursts. Dashboards pick from these figures.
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

import abuseDefinition from "../abuse/definition";
import acquisitionDefinition from "../acquisition/definition";
import { leadSegmentFields } from "../filters";
import funnelDefinition from "../funnel/definition";
import { landingPageFilters } from "../landing-pages/definition";
import { FUNNEL_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./translations";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "analytics", "figures"],
  aliases: [FUNNEL_FIGURES_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "users",
  category: "leads",
  subCategory: "Analytics",
  tags: ["tags.leads", "tags.analytics"],
  allowedRoles: [UserRole.ADMIN],
  ui: { scope: "platform" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...analyticsSourceFields,
      ...landingPageFilters,
      ...leadSegmentFields,
      acquisitionDimension: acquisitionDefinition.GET.fields.children.dimension,
      acquisitionComparison: acquisitionDefinition.GET.fields.children.compare,
      acquisitionBridge: senseFigureField(scopedTranslation, "records", {
        label: "acquisition.bridgeTitle",
      }),
      acquisitionContribution: senseFigureField(scopedTranslation, "records", {
        label: "acquisition.contributionTitle",
      }),
      acquisitionSources: senseFigureField(scopedTranslation, "records", {
        label: "acquisition.breakdownTitle",
      }),
      acquisitionAgents: senseFigureField(scopedTranslation, "groups", {
        label: "acquisition.agentsTitle",
      }),
      acquisitionBrowserLanguages: senseFigureField(
        scopedTranslation,
        "groups",
        { label: "acquisition.browserLanguagesTitle" },
      ),
      acquisitionVisits: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.humanVisits",
      }),
      acquisitionSignups: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.signupCount",
      }),
      acquisitionAutomatedSignups: senseFigureField(
        scopedTranslation,
        "scalar",
        {
          label: "acquisition.automatedSignups",
        },
      ),
      acquisitionPayers: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.firstPayments",
      }),
      acquisitionVisitRate: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.visitorToSignup",
      }),
      acquisitionHumanLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.leadsTitle",
      }),
      acquisitionBotLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "acquisition.botsTitle",
      }),
      acquisitionFirstChats: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.acquisitionFirstChats",
      }),
      acquisitionConversions: senseFigureField(scopedTranslation, "series", {
        label: "acquisition.conversionsTitle",
      }),
      acquisitionLeadTrend: senseFigureField(scopedTranslation, "series", {
        label: "acquisition.leadsTitle",
      }),
      acquisitionVisitTrend: senseFigureField(scopedTranslation, "series", {
        label: "acquisition.visitsTitle",
      }),
      acquisitionBotTrend: senseFigureField(scopedTranslation, "series", {
        label: "acquisition.botsTitle",
      }),
      abuseGroupBy: abuseDefinition.GET.fields.children.groupBy,
      abuseMinLeads: abuseDefinition.GET.fields.children.minLeads,
      onLandingReport: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "figures.landingPages",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      landingSignups: senseFigureField(scopedTranslation, "scalar", {
        label: "landing.signups",
      }),
      landingPaidSignups: senseFigureField(scopedTranslation, "scalar", {
        label: "landing.paidSignups",
      }),
      landingFirstPurchases: senseFigureField(scopedTranslation, "scalar", {
        label: "landing.firstPurchases",
      }),
      landingCoverage: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.landingCoverage",
      }),
      funnelSegments: senseFigureField(scopedTranslation, "groups", {
        label: "funnel.segmentsTitle",
      }),
      funnelSignupSegments: senseFigureField(scopedTranslation, "groups", {
        label: "funnel.signupSegmentsTitle",
      }),
      funnelWallSegments: senseFigureField(scopedTranslation, "groups", {
        label: "funnel.wallSegmentsTitle",
      }),
      funnelDimension: funnelDefinition.GET.fields.children.dimension,
      funnelInReport: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "figures.leadFunnel",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      funnelHumanLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "leadAnalytics.metrics.notBotLeads",
      }),
      funnelSignupRate: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.signupRate",
      }),
      funnelPayRate: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.payRate",
      }),
      funnelOverallRate: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.overallRate",
      }),
      funnelTrend: senseFigureField(scopedTranslation, "series", {
        label: "funnel.trendTitle",
      }),
      funnelSignupStarted: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.funnelSignupStarted",
      }),
      funnelConfirmRate: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.confirmRate",
      }),
      funnelSignupBounced: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.funnelSignupBounced",
      }),
      funnelSignupExpired: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.funnelSignupExpired",
      }),
      funnelCreditWallGuests: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.creditWallGuests",
      }),
      funnelCreditWallAccounts: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.creditWallAccounts",
      }),
      funnelConsentDeclined: senseFigureField(scopedTranslation, "scalar", {
        label: "funnel.consentDeclined",
      }),
      leadFunnel: senseFigureField(scopedTranslation, "funnel", {
        label: "figures.leadFunnel",
      }),
      signupFunnel: senseFigureField(scopedTranslation, "funnel", {
        label: "figures.signupFunnel",
      }),
      landingPages: senseFigureField(scopedTranslation, "groups", {
        label: "figures.landingPages",
      }),
      burstClusterCount: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.flaggedClusters",
      }),
      burstTrend: senseFigureField(scopedTranslation, "series", {
        label: "abuse.trendTitle",
      }),
      guestSpendByLead: senseFigureField(scopedTranslation, "records", {
        label: "abuse.burnersTitle",
      }),
      burstLeads: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.burstLeads",
      }),
      guestCredits: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.guestCredits",
      }),
      guestSpenders: senseFigureField(scopedTranslation, "scalar", {
        label: "figures.guestSpenders",
      }),
      burstNetworks: senseFigureField(scopedTranslation, "groups", {
        label: "figures.burstNetworks",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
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
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  examples: {
    requests: { default: { figures: ["leadFunnel"] } },
    responses: {
      default: {
        leadFunnel: {
          kind: "funnel",
          steps: [
            { key: "humans", label: "Leads", value: 1320 },
            { key: "signups", label: "Signups", value: 96 },
          ],
        },
      },
    },
  },
});

export type LeadFiguresRequestOutput = typeof GET.types.RequestOutput;
export type LeadFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
