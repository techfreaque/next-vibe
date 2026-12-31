import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "../admin/list/constants";
import type {
  SubscriptionDashboardRequestOutput,
  SubscriptionDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { subscriptionDashboard } from "./layout";

export class SubscriptionDashboardRepository {
  static open(
    { period, editing }: SubscriptionDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SubscriptionDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    return SenseDashboardRepository.open({
      shipped: subscriptionDashboard,
      title: t("get.title"),
      actor: { user, locale },
      // Belongs to a person: an administrator sets the layout for everyone.
      companyId: null,
      canShare: user.roles.includes(UserPermissionRole.ADMIN),
      period,
      editing,
      logger,
      links: [
        ...(user.roles.includes(UserPermissionRole.ADMIN)
          ? [
              {
                tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
                label: t("widget.renewalDiagnostics"),
              },
            ]
          : []),
        { tool: "subscription_GET", label: t("widget.mySubscription") },
        { tool: "subscription-update", label: t("widget.manage") },
      ],
    });
  }
}
