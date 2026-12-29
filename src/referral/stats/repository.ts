import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { REFERRAL_OVERVIEW_ALIAS } from "../admin/overview/constants";
import { ReferralFiguresRepository } from "../figures/repository";
import { scopedTranslation } from "../i18n";
import type {
  ReferralStatsRequestOutput,
  ReferralStatsResponseOutput,
} from "./definition";
import { referralDashboard } from "./layout";

export class ReferralStatsRepository {
  static async open(
    { period, editing }: ReferralStatsRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralStatsResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
    const codes = {
      tool: "referral_codes_list_GET",
      label: t("stats.widget.openCodes"),
    };
    const overview = {
      tool: REFERRAL_OVERVIEW_ALIAS,
      label: t("stats.widget.openOverview"),
    };
    try {
      const { signups, purchases, earnedCredits, availableCredits } =
        await ReferralFiguresRepository.totals(user.id);
      const unused =
        !signups && !purchases && !earnedCredits && !availableCredits;
      return await SenseDashboardRepository.open({
        shipped: referralDashboard,
        title: t("stats.get.title"),
        actor: { user, locale },
        // Belongs to a person: there is no company to share a layout with.
        companyId: null,
        canShare: false,
        period,
        editing,
        logger,
        notice: unused
          ? {
              title: t("stats.widget.emptyTitle"),
              message: t(
                isAdmin
                  ? "stats.widget.emptyAdminMessage"
                  : "stats.widget.emptyMessage",
              ),
              action: isAdmin ? overview : codes,
            }
          : undefined,
        links: isAdmin ? [overview, codes] : [codes],
      });
    } catch (error) {
      logger.error("Failed to open the referral dashboard", parseError(error));
      return fail({
        message: t("errors.serverError.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
