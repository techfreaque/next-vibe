/**
 * Reads how many subscriptions there are in which state: an admin sees the
 * whole platform, everybody else their own.
 */

import "server-only";

import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  statusColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  effectiveSubscriptionStatus,
  subscriptionLive,
  subscriptionSetToEnd,
} from "../admin/effective-status";
import {
  BillingIntervalAdminFilter,
  SubscriptionStatusAdminFilter,
  type SubscriptionStatusAdminFilterValue,
} from "../admin/enum";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "../admin/list/constants";
import { SubscriptionFocus } from "../admin/list/enum";
import { scopedTranslation } from "../dashboard/i18n";
import { subscriptions } from "../db";
import {
  BillingInterval,
  SubscriptionStatus,
  type SubscriptionStatusValue,
} from "../enum";
import { scopedTranslation as subscriptionTranslation } from "../i18n";
import { cancellationFigures } from "./cancellations";
import type {
  SubscriptionFiguresRequestOutput,
  SubscriptionFiguresResponseOutput,
} from "./definition";

const STATUS_FILTER = {
  [SubscriptionStatus.INCOMPLETE]: SubscriptionStatusAdminFilter.INCOMPLETE,
  [SubscriptionStatus.INCOMPLETE_EXPIRED]:
    SubscriptionStatusAdminFilter.INCOMPLETE_EXPIRED,
  [SubscriptionStatus.TRIALING]: SubscriptionStatusAdminFilter.TRIALING,
  [SubscriptionStatus.ACTIVE]: SubscriptionStatusAdminFilter.ACTIVE,
  [SubscriptionStatus.PAST_DUE]: SubscriptionStatusAdminFilter.PAST_DUE,
  [SubscriptionStatus.CANCELED]: SubscriptionStatusAdminFilter.CANCELED,
  [SubscriptionStatus.UNPAID]: SubscriptionStatusAdminFilter.UNPAID,
  [SubscriptionStatus.PAUSED]: SubscriptionStatusAdminFilter.PAUSED,
} as const satisfies Record<
  typeof SubscriptionStatusValue,
  typeof SubscriptionStatusAdminFilterValue
>;

const INTERVAL_FILTER = {
  [BillingInterval.MONTHLY]: BillingIntervalAdminFilter.MONTHLY,
  [BillingInterval.YEARLY]: BillingIntervalAdminFilter.YEARLY,
} as const;

/** A plan that runs: paid, on trial, or late with a payment. */
const RUNNING = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.PAST_DUE,
];

const TONE = {
  [SubscriptionStatus.INCOMPLETE]: "quiet",
  [SubscriptionStatus.INCOMPLETE_EXPIRED]: "quiet",
  [SubscriptionStatus.TRIALING]: "good",
  [SubscriptionStatus.ACTIVE]: "good",
  [SubscriptionStatus.PAST_DUE]: "warning",
  [SubscriptionStatus.CANCELED]: "quiet",
  [SubscriptionStatus.UNPAID]: "critical",
  [SubscriptionStatus.PAUSED]: "warning",
} as const satisfies Record<
  typeof SubscriptionStatusValue,
  "good" | "warning" | "critical" | "quiet"
>;

export class SubscriptionFiguresRepository {
  static async read(
    user: JwtPrivatePayloadType,
    data: SubscriptionFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SubscriptionFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { t: statusT } = subscriptionTranslation.scopedT(locale);
    const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
    const wants = (name: keyof SubscriptionFiguresResponseOutput): boolean =>
      wantsFigure(data.figures, name);
    const effective = effectiveSubscriptionStatus(new Date());
    const own = isAdmin ? undefined : eq(subscriptions.userId, user.id);
    try {
      const rows = await db
        .select({
          status: effective,
          total: count(),
          canceling:
            sql`count(*) filter (where ${subscriptionLive} and ${subscriptionSetToEnd})`.mapWith(
              Number,
            ),
        })
        .from(subscriptions)
        .where(own)
        .groupBy(sql`1`);
      const intervals = wants("byInterval")
        ? await db
            .select({ interval: subscriptions.billingInterval, total: count() })
            .from(subscriptions)
            .where(and(own, inArray(effective, RUNNING)))
            .groupBy(subscriptions.billingInterval)
        : [];
      const inState = (status: typeof SubscriptionStatusValue): number =>
        rows.find((row) => row.status === status)?.total ?? 0;
      const sum = (key: "total" | "canceling"): number =>
        rows.reduce((total, row) => total + row[key], 0);
      const list = (
        status?: typeof SubscriptionStatusValue,
      ): SenseLink | undefined =>
        isAdmin
          ? {
              tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
              label: t("widget.renewalDiagnostics"),
              data: status
                ? { searchFilters: { status: [STATUS_FILTER[status]] } }
                : undefined,
            }
          : undefined;
      return success({
        active: wants("active")
          ? countFigure(inState(SubscriptionStatus.ACTIVE), {
              link: list(SubscriptionStatus.ACTIVE),
              better: "higher",
            })
          : undefined,
        canceling: wants("canceling")
          ? countFigure(sum("canceling"), {
              link: isAdmin
                ? {
                    tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
                    label: t("widget.renewalDiagnostics"),
                    data: {
                      searchFilters: { focus: SubscriptionFocus.ENDING },
                    },
                  }
                : {
                    tool: "subscription_GET",
                    label: t("widget.mySubscription"),
                  },
              better: "lower",
            })
          : undefined,
        trial: wants("trial")
          ? countFigure(inState(SubscriptionStatus.TRIALING), {
              link: list(SubscriptionStatus.TRIALING),
            })
          : undefined,
        total: wants("total")
          ? countFigure(sum("total"), { link: list() })
          : undefined,
        byStatus: wants("byStatus")
          ? {
              kind: "groups",
              columns: [
                statusColumn("status", t("figures.status")),
                {
                  id: "count",
                  type: "number",
                  nullable: false,
                  label: t("figures.count"),
                  unit: { kind: "count" },
                },
              ],
              rows: rows
                .toSorted((a, b) => b.total - a.total)
                .map(({ status, total }) => ({
                  key: status,
                  tone: TONE[status],
                  cells: { status: statusT(status), count: total },
                  link: list(status),
                })),
              filteredTotal: rows.length,
              nextCursor: null,
              link: list(),
            }
          : undefined,
        byInterval: wants("byInterval")
          ? {
              kind: "groups",
              columns: [
                statusColumn("interval", t("figures.interval")),
                {
                  id: "count",
                  type: "number",
                  nullable: false,
                  label: t("figures.count"),
                  unit: { kind: "count" },
                },
              ],
              rows: intervals
                .toSorted((a, b) => b.total - a.total)
                .map(({ interval, total }) => ({
                  key: interval,
                  cells: { interval: statusT(interval), count: total },
                  link: isAdmin
                    ? {
                        tool: SUBSCRIPTION_ADMIN_LIST_ALIAS,
                        label: t("widget.renewalDiagnostics"),
                        data: {
                          searchFilters: {
                            interval: INTERVAL_FILTER[interval],
                            status: RUNNING.map((one) => STATUS_FILTER[one]),
                          },
                        },
                      }
                    : undefined,
                })),
              filteredTotal: intervals.length,
              nextCursor: null,
              link: list(),
            }
          : undefined,
        ...(isAdmin && (await cancellationFigures(data.range, wants, locale))),
      });
    } catch (error) {
      logger.error("Failed to read subscription figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
