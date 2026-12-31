import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  type DashboardDefault,
  SenseDashboardRepository,
} from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";
import { CAMPAIGN_FIGURES_ALIAS } from "@/leads/campaigns/figures/constants";
import { CAMPAIGN_STATS_ALIAS } from "@/leads/campaigns/stats/constants";

import { readNewsletterScope } from "../scope";
import {
  NEWSLETTER_OVERVIEW_ALIAS,
  type NewsletterOverviewInput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const newsletterDashboard: DashboardDefault = {
  dashboard: NEWSLETTER_OVERVIEW_ALIAS,
  sources: [CAMPAIGN_FIGURES_ALIAS],
  blocks: [
    {
      id: "latest-newsletter",
      source: { tool: CAMPAIGN_FIGURES_ALIAS, figure: "latestNewsletter" },
      display: "table",
      width: 12,
    },
    {
      id: "signups-joined",
      source: { tool: CAMPAIGN_FIGURES_ALIAS, figure: "signupsJoined" },
      display: "tile",
      width: 12,
    },
  ],
};

export async function openNewsletterOverview(
  data: NewsletterOverviewInput,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): ReturnType<typeof SenseDashboardRepository.open> {
  const { t } = scopedTranslation.scopedT(locale);

  try {
    const scope = await readNewsletterScope(
      data.platformNewsletter ? undefined : data.companyId,
      user,
      locale,
      logger,
      t("failed"),
    );
    if (!scope.success) {
      return scope;
    }
    const companyId = scope.data?.id ?? null;
    return await SenseDashboardRepository.open({
      shipped: newsletterDashboard,
      title: t("title"),
      actor: { user, locale },
      companyId,
      canShare:
        companyId === null ||
        (await CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        )),
      period: data.period,
      editing: data.editing,
      actions: [],
      links: companyId
        ? []
        : [{ tool: CAMPAIGN_STATS_ALIAS, label: t("allResults") }],
      logger,
    });
  } catch (error) {
    logger.error("newsletter.overview.failed", parseError(error));
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
