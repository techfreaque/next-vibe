/** Opens the business dashboard for the period chosen in its toolbar. */

import "server-only";

import { min } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { reportFailure } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import {
  resolveAnalyticsWindow,
  serializeWindow,
} from "next-vibe/unified-ui/analytics/window";

import { USERS_LIST_ALIAS } from "@/users/list/constants";
import {
  ListSortOrder,
  PayerFilter,
  UserListSortField,
} from "@/users/list/enum";

import type {
  BusinessOverviewRequestOutput,
  BusinessOverviewResponseOutput,
} from "./definition";
import type { BusinessOverviewT } from "./i18n";
import { businessDashboard } from "./layout";

export class BusinessOverviewRepository {
  static async open(
    data: BusinessOverviewRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: BusinessOverviewT,
    locale: CountryLanguage,
  ): Promise<ResponseType<BusinessOverviewResponseOutput>> {
    try {
      const [floor] =
        data.range === AnalyticsRange.ALL_TIME
          ? await db.select({ first: min(leads.createdAt) }).from(leads)
          : [];
      const win = resolveAnalyticsWindow(data, new Date(), floor?.first);
      const opened = await SenseDashboardRepository.open({
        shipped: businessDashboard,
        title: t("get.title"),
        actor: { user, locale },
        // The platform belongs to no company: a shared layout counts for every admin.
        companyId: null,
        canShare: true,
        editing: data.editing,
        defaultRange: win,
        sourceParams: {
          granularity: data.granularity,
          ...(win.previousFrom ? {} : { compare: false }),
        },
        actions: [
          {
            tool: USERS_LIST_ALIAS,
            label: t("get.widget.topCustomers"),
            data: {
              payer: PayerFilter.PAID,
              sortBy: UserListSortField.TOTAL_PAID,
              sortOrder: ListSortOrder.DESC,
            },
          },
        ],
        logger,
      });
      return opened.success
        ? success({ window: serializeWindow(win), view: opened.data.view })
        : opened;
    } catch (error) {
      return reportFailure(
        logger,
        "Business overview failed",
        parseError(error),
        {},
        fail({
          message: t("get.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      );
    }
  }
}
