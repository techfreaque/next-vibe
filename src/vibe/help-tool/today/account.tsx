"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Progress } from "next-vibe/ui/components/progress";
import { P } from "next-vibe/ui/components/typography";
import type { EndpointReturn } from "next-vibe/unified-ui/hooks/endpoint-types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";

import apiKeys from "@/api-keys/definition";
import credits from "@/credits/definition";
import creditsHistory from "@/credits/history/definition";
import { scopedTranslation as notificationsTranslation } from "@/notifications/i18n";
import notificationsList from "@/notifications/list/definition";
import referralStats from "@/referral/stats/definition";
import type subscription from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import type { LibraryCatalog } from "../library/schema";
import { AccountTodayTasks } from "./account-tasks";
import { scopedTranslation } from "./i18n";
import { getAccountQueue, getAccountUsage } from "./model";
import {
  canReadToday,
  missingTodayRead,
  type TodayViewer,
  useTodayOptions,
} from "./read";
import {
  TodayActionButton,
  TodayDone,
  TodayHeading,
  type TodayItem,
  TodayPanel,
  TodayQueue,
  TodayReadState,
} from "./sections";

export type AccountTodayPlanSnapshot = Pick<
  typeof subscription.GET.types.ResponseOutput,
  "plan" | "status" | "cancelAtPeriodEnd"
> & { currentPeriodEnd?: Date | string };

const noticeInput = { paginationInfo: { page: 1, limit: 6 } };
const historyInput = {
  targetUserId: undefined,
  targetLeadId: undefined,
  target: undefined,
  packId: undefined,
  typeFilter: undefined,
  from: undefined,
  to: undefined,
  paginationInfo: { page: 1, limit: 20 },
};

interface AccountTodayReads {
  balance: EndpointReturn<typeof credits>["read"];
  history: EndpointReturn<typeof creditsHistory>["read"];
  notices: EndpointReturn<typeof notificationsList>["read"];
  keys: EndpointReturn<typeof apiKeys>["read"];
  referrals: EndpointReturn<typeof referralStats>["read"];
  balanceAllowed: boolean;
  historyAllowed: boolean;
  noticesAllowed: boolean;
  keysAllowed: boolean;
  referralsAllowed: boolean;
}

function useAccountTodayReads(viewer: TodayViewer): AccountTodayReads {
  const { logger, user } = viewer;
  const balanceAllowed = canReadToday(credits.GET, viewer);
  const historyAllowed = canReadToday(creditsHistory.GET, viewer);
  const noticesAllowed = canReadToday(notificationsList.GET, viewer);
  const keysAllowed = canReadToday(apiKeys.GET, viewer);
  const referralsAllowed = canReadToday(referralStats.GET, viewer);
  const balance = useEndpoint(
    credits,
    useTodayOptions(viewer, "credit-balance", undefined, balanceAllowed),
    logger,
    user,
  ).read;
  const history = useEndpoint(
    creditsHistory,
    useTodayOptions(viewer, "credit-history", historyInput, historyAllowed),
    logger,
    user,
  ).read;
  const notices = useEndpoint(
    notificationsList,
    useTodayOptions(viewer, "notices", noticeInput, noticesAllowed),
    logger,
    user,
  ).read;
  const keys = useEndpoint(
    apiKeys,
    useTodayOptions(viewer, "keys", undefined, keysAllowed),
    logger,
    user,
  ).read;
  const referrals = useEndpoint(
    referralStats,
    useTodayOptions(viewer, "referrals", undefined, referralsAllowed),
    logger,
    user,
  ).read;
  return {
    balance,
    history,
    notices,
    keys,
    referrals,
    balanceAllowed,
    historyAllowed,
    noticesAllowed,
    keysAllowed,
    referralsAllowed,
  };
}

export function AccountToday({
  viewer,
  accountCatalog,
  planSnapshot,
  onAttentionCount,
}: {
  viewer: TodayViewer;
  accountCatalog?: LibraryCatalog;
  planSnapshot?: AccountTodayPlanSnapshot | null;
  onAttentionCount?: (count: number | undefined) => void;
}): JSX.Element {
  const { locale } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: planT } = subscriptionTranslation.scopedT(locale);
  const { t: noticeT } = notificationsTranslation.scopedT(locale);
  const {
    balance,
    history,
    notices,
    keys,
    referrals,
    balanceAllowed,
    historyAllowed,
    noticesAllowed,
    keysAllowed,
    referralsAllowed,
  } = useAccountTodayReads(viewer);
  const intlLocale = toIntlLocale(locale);
  const numbers = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const dates = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" });
  const creditData = balanceAllowed ? balance.data : undefined;
  const pastDue = planSnapshot?.status === SubscriptionStatus.PAST_DUE;
  const noticeData = noticesAllowed ? notices.data : undefined;
  const historyData = historyAllowed ? history.data : undefined;
  const keyData = keysAllowed ? keys.data : undefined;
  const referralData = referralsAllowed ? referrals.data : undefined;

  const planUrl = `/${locale}/subscription/overview`;
  const historyUrl = `/${locale}/subscription/history`;
  const noticesUrl = `/${locale}/user/notifications`;
  const referralUrl = `/${locale}/user/referral`;
  const queue: TodayItem[] = [];
  const accountQueue = noticeData && getAccountQueue(noticeData);
  if (pastDue) {
    queue.push({
      id: "past-due",
      title: t("account.pastDue"),
      count: 1,
      action: { label: t("account.managePlan"), href: planUrl },
    });
  }
  if (accountQueue && accountQueue.count > 0) {
    queue.push({
      id: "unread",
      title: t("account.unread"),
      count: accountQueue.count,
      action: { label: t("account.open"), href: noticesUrl },
    });
  }
  const noticesState = missingTodayRead(noticesAllowed, !!noticeData, notices);
  const pending = noticesState === "pending";
  const partial = noticesState === "failed" || !planSnapshot;

  const outcomes = (accountQueue?.read ?? []).map(
    ({ id, type, createdAt }) => ({
      id,
      title: type ? noticeT(type) : t("account.notification"),
      detail: t("account.readOn", { date: dates.format(new Date(createdAt)) }),
    }),
  );

  const { top: recentUsage, spent } = getAccountUsage(
    historyData?.transactions ?? [],
  );
  const balancePending =
    missingTodayRead(balanceAllowed, !!creditData, balance) === "pending";
  const historyPending =
    missingTodayRead(historyAllowed, !!historyData, history) === "pending";
  const name = planSnapshot?.plan && planT(planSnapshot.plan);
  const status = planSnapshot?.status && planT(planSnapshot.status);
  const end =
    planSnapshot?.currentPeriodEnd &&
    dates.format(new Date(planSnapshot.currentPeriodEnd));
  const active =
    planSnapshot?.status === SubscriptionStatus.ACTIVE ||
    planSnapshot?.status === SubscriptionStatus.TRIALING;
  const activeKeys = keyData?.keys.filter(({ revokedAt }) => !revokedAt);

  return (
    <Div className="flex min-w-0 flex-col gap-5">
      <TodayHeading question={t("account.question")} />
      <Div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {(balanceAllowed || historyAllowed) && (
          <TodayPanel
            title={t("account.balance")}
            action={
              historyAllowed
                ? { label: t("account.everyCharge"), href: historyUrl }
                : undefined
            }
          >
            <Div className="grid min-w-0 gap-4 sm:grid-cols-2">
              {balanceAllowed &&
                (creditData ? (
                  <Div className="min-w-0 space-y-2">
                    <P className="break-words text-3xl font-semibold leading-tight tracking-tight tabular-nums">
                      {t("account.creditsLeft", {
                        count: numbers.format(creditData.total),
                      })}
                    </P>
                    {creditData.capacity > 0 && (
                      <>
                        <Progress
                          value={Math.max(
                            0,
                            Math.min(
                              100,
                              (100 * creditData.total) / creditData.capacity,
                            ),
                          )}
                          getValueLabel={() =>
                            t("account.creditsLeft", {
                              count: numbers.format(creditData.total),
                            })
                          }
                        />
                        <P className="text-xs text-muted-foreground leading-snug">
                          {t("account.capacity", {
                            count: numbers.format(creditData.capacity),
                          })}
                        </P>
                      </>
                    )}
                    {creditData.expiresAt && creditData.expiring > 0 && (
                      <P className="text-xs text-muted-foreground leading-snug">
                        {t("account.expiring", {
                          date: dates.format(new Date(creditData.expiresAt)),
                        })}
                      </P>
                    )}
                    <TodayActionButton
                      action={{
                        label: t("account.buyCredits"),
                        href: `/${locale}/subscription/buy`,
                      }}
                      primary
                    />
                  </Div>
                ) : (
                  <TodayReadState
                    t={t}
                    pending={balancePending}
                    onRetry={() => void balance.refetch()}
                  />
                ))}
              {historyAllowed && (
                <Div className="min-w-0 space-y-2">
                  <P className="text-sm font-medium leading-snug">
                    {t("account.recentUsage")}
                  </P>
                  {historyData ? (
                    recentUsage.length > 0 ? (
                      <>
                        <P className="text-xs text-muted-foreground leading-snug">
                          {t("account.usageSample", {
                            spent: numbers.format(spent),
                            entries: numbers.format(
                              historyData.transactions.length,
                            ),
                          })}
                        </P>
                        {recentUsage.map(([label, amount]) => (
                          <Div key={label} className="min-w-0 space-y-1">
                            <Div className="flex items-start justify-between gap-2 text-xs">
                              <P className="min-w-0 break-words leading-snug">
                                {label || t("account.otherUsage")}
                              </P>
                              <P className="shrink-0 tabular-nums leading-snug">
                                {numbers.format(amount)}
                              </P>
                            </Div>
                            <Progress
                              value={(100 * amount) / spent}
                              getValueLabel={() => numbers.format(amount)}
                            />
                          </Div>
                        ))}
                      </>
                    ) : (
                      <P className="text-xs text-muted-foreground leading-snug">
                        {t("account.noUsage")}
                      </P>
                    )
                  ) : (
                    <TodayReadState
                      t={t}
                      pending={historyPending}
                      onRetry={() => void history.refetch()}
                    />
                  )}
                </Div>
              )}
            </Div>
            {creditData && (
              <Div className="grid grid-cols-3 gap-2 border-t pt-3">
                {[
                  [t("account.expiringCredits"), creditData.expiring],
                  [t("account.permanentCredits"), creditData.permanent],
                  [t("account.freeCredits"), creditData.free],
                ].map(([label, count]) => (
                  <Div key={label} className="min-w-0">
                    <P className="text-xs text-muted-foreground leading-snug">
                      {label}
                    </P>
                    <P className="font-semibold tabular-nums leading-snug">
                      {numbers.format(Number(count))}
                    </P>
                  </Div>
                ))}
              </Div>
            )}
          </TodayPanel>
        )}
        <TodayPanel
          title={t("account.planAndBilling")}
          action={
            pastDue
              ? undefined
              : { label: t("account.managePlan"), href: planUrl }
          }
        >
          {planSnapshot ? (
            <Div className="min-w-0 space-y-2">
              <P className="text-lg font-semibold leading-snug">
                {name && status
                  ? t("account.planStatus", { plan: name, status })
                  : (name ?? t("account.noPlan"))}
              </P>
              {end && active && (
                <P className="text-sm leading-snug">
                  {t(
                    planSnapshot.cancelAtPeriodEnd
                      ? "account.planEnds"
                      : "account.periodEnds",
                    { date: end },
                  )}
                </P>
              )}
            </Div>
          ) : (
            <P className="text-sm text-muted-foreground leading-snug">
              {t("account.planUnavailable")}
            </P>
          )}
        </TodayPanel>
      </Div>
      <Div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <TodayQueue
          t={t}
          items={queue}
          numbers={numbers}
          pending={pending}
          partial={partial}
          onRetry={
            noticesState === "failed"
              ? (): void => void notices.refetch()
              : undefined
          }
          onAttentionCount={onAttentionCount}
        />
        {noticesAllowed && (
          <TodayDone
            t={t}
            outcomes={outcomes}
            pending={noticesState === "pending"}
            empty={t(noticeData ? "account.noReadNotices" : "doneUnavailable")}
          />
        )}
      </Div>
      {(keysAllowed || referralsAllowed) && (
        <Div className="grid min-w-0 items-start gap-4 sm:grid-cols-2">
          {keysAllowed && (
            <TodayPanel
              title={t("account.apiKeys")}
              action={{
                label: t("account.manageKeys"),
                href: `/${locale}/user/api-keys`,
              }}
            >
              {activeKeys ? (
                <Div className="min-w-0 space-y-1">
                  <P className="text-lg font-semibold tabular-nums leading-snug">
                    {t("account.activeKeys", {
                      count: numbers.format(activeKeys.length),
                    })}
                  </P>
                  <P className="text-sm text-muted-foreground leading-snug">
                    {t("account.keysSpend", {
                      count: numbers.format(
                        keyData?.keys.reduce(
                          (total, key) => total + key.spentThisMonth,
                          0,
                        ) ?? 0,
                      ),
                    })}
                  </P>
                </Div>
              ) : (
                <TodayReadState
                  t={t}
                  pending={
                    missingTodayRead(keysAllowed, !!keyData, keys) === "pending"
                  }
                  onRetry={() => void keys.refetch()}
                />
              )}
            </TodayPanel>
          )}
          {referralsAllowed && (
            <TodayPanel
              title={t("account.referrals")}
              action={{ label: t("account.openReferrals"), href: referralUrl }}
            >
              {referralData ? (
                <Div className="min-w-0 space-y-1">
                  <P className="text-lg font-semibold tabular-nums leading-snug">
                    {t("account.referralCredits", {
                      count: numbers.format(referralData.availableCreditsValue),
                    })}
                  </P>
                  <P className="text-sm text-muted-foreground leading-snug">
                    {t("account.referralSignups", {
                      count: numbers.format(referralData.totalSignupsValue),
                    })}
                  </P>
                </Div>
              ) : (
                <TodayReadState
                  t={t}
                  pending={
                    missingTodayRead(
                      referralsAllowed,
                      !!referralData,
                      referrals,
                    ) === "pending"
                  }
                  onRetry={() => void referrals.refetch()}
                />
              )}
            </TodayPanel>
          )}
        </Div>
      )}
      <AccountTodayTasks viewer={viewer} catalog={accountCatalog} />
    </Div>
  );
}
