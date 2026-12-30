import { createScopedTranslation } from "next-vibe/core/i18n/core/scoped-translation";

import { translations as abuseEn } from "../abuse/i18n/en";
import { translations as acquisitionEn } from "../acquisition/i18n/en";
import { translations as funnelEn } from "../funnel/i18n/en";
import { translations as leadEn } from "../i18n/en";
import { translations as landingEn } from "../landing-pages/i18n/en";
import { translations as figuresEn } from "./i18n/en";

function withReportLabels(
  figures: typeof figuresEn,
  landing: typeof landingEn,
  abuse: typeof abuseEn,
  acquisition: typeof acquisitionEn,
  lead: typeof leadEn,
  funnel: typeof funnelEn,
): typeof figuresEn & {
  landing: typeof landingEn.widget;
  abuse: typeof abuseEn.widget;
  funnel: typeof funnelEn.widget;
  leadAnalytics: typeof leadEn.leadAnalytics;
  acquisition: typeof acquisitionEn.widget & {
    signupCount: string;
    firstChatCount: string;
  };
} {
  return {
    ...figures,
    landing: landing.widget,
    abuse: abuse.widget,
    funnel: funnel.widget,
    leadAnalytics: lead.leadAnalytics,
    acquisition: {
      ...acquisition.widget,
      signupCount: lead.leadAnalytics.metrics.signups,
      firstChatCount: lead.leadAnalytics.metrics.firstChats,
    },
  };
}

export const scopedTranslation = createScopedTranslation({
  en: withReportLabels(
    figuresEn,
    landingEn,
    abuseEn,
    acquisitionEn,
    leadEn,
    funnelEn,
  ),
  de: () =>
    withReportLabels(
      require("./i18n/de").translations,
      require("../landing-pages/i18n/de").translations,
      require("../abuse/i18n/de").translations,
      require("../acquisition/i18n/de").translations,
      require("../i18n/de").translations,
      require("../funnel/i18n/de").translations,
    ),
  es: () =>
    withReportLabels(
      require("./i18n/es").translations,
      require("../landing-pages/i18n/es").translations,
      require("../abuse/i18n/es").translations,
      require("../acquisition/i18n/es").translations,
      require("../i18n/es").translations,
      require("../funnel/i18n/es").translations,
    ),
  fr: () =>
    withReportLabels(
      require("./i18n/fr").translations,
      require("../landing-pages/i18n/fr").translations,
      require("../abuse/i18n/fr").translations,
      require("../acquisition/i18n/fr").translations,
      require("../i18n/fr").translations,
      require("../funnel/i18n/fr").translations,
    ),
  hi: () =>
    withReportLabels(
      require("./i18n/hi").translations,
      require("../landing-pages/i18n/hi").translations,
      require("../abuse/i18n/hi").translations,
      require("../acquisition/i18n/hi").translations,
      require("../i18n/hi").translations,
      require("../funnel/i18n/hi").translations,
    ),
  id: () =>
    withReportLabels(
      require("./i18n/id").translations,
      require("../landing-pages/i18n/id").translations,
      require("../abuse/i18n/id").translations,
      require("../acquisition/i18n/id").translations,
      require("../i18n/id").translations,
      require("../funnel/i18n/id").translations,
    ),
  it: () =>
    withReportLabels(
      require("./i18n/it").translations,
      require("../landing-pages/i18n/it").translations,
      require("../abuse/i18n/it").translations,
      require("../acquisition/i18n/it").translations,
      require("../i18n/it").translations,
      require("../funnel/i18n/it").translations,
    ),
  pl: () =>
    withReportLabels(
      require("./i18n/pl").translations,
      require("../landing-pages/i18n/pl").translations,
      require("../abuse/i18n/pl").translations,
      require("../acquisition/i18n/pl").translations,
      require("../i18n/pl").translations,
      require("../funnel/i18n/pl").translations,
    ),
  pt: () =>
    withReportLabels(
      require("./i18n/pt").translations,
      require("../landing-pages/i18n/pt").translations,
      require("../abuse/i18n/pt").translations,
      require("../acquisition/i18n/pt").translations,
      require("../i18n/pt").translations,
      require("../funnel/i18n/pt").translations,
    ),
  sk: () =>
    withReportLabels(
      require("./i18n/sk").translations,
      require("../landing-pages/i18n/sk").translations,
      require("../abuse/i18n/sk").translations,
      require("../acquisition/i18n/sk").translations,
      require("../i18n/sk").translations,
      require("../funnel/i18n/sk").translations,
    ),
});
