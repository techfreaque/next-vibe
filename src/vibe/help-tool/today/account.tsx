"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Input } from "next-vibe/ui/components/input";
import { Progress } from "next-vibe/ui/components/progress";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import type { EndpointReturn } from "next-vibe/unified-ui/hooks/endpoint-types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useEffect, useState } from "react";

import apiKeys from "@/api-keys/definition";
import credits from "@/credits/definition";
import creditsHistory from "@/credits/history/definition";
import { reportDay } from "@/finance/report-period";
import { scopedTranslation as notificationsTranslation } from "@/notifications/i18n";
import notificationsList from "@/notifications/list/definition";
import referralCodesList from "@/referral/codes/list/definition";
import referralStats from "@/referral/stats/definition";
import type subscription from "@/subscription/definition";
import { SubscriptionStatus } from "@/subscription/enum";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import type { LibraryCatalog } from "../library/schema";
import { AccountTodayTasks } from "./account-tasks";
import { scopedTranslation } from "./i18n";
import {
  formatUtcDayLabel,
  formatUtcTime,
  getAccountQueue,
  getAccountUsage,
  resolveAccountHeadlineState,
  shouldCollapseAccountQueues,
} from "./model";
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
const referralCodesInput = { targetUserId: undefined };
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
  referralCodes: EndpointReturn<typeof referralCodesList>["read"];
  balanceAllowed: boolean;
  historyAllowed: boolean;
  noticesAllowed: boolean;
  keysAllowed: boolean;
  referralsAllowed: boolean;
  referralCodesAllowed: boolean;
}

function useAccountTodayReads(viewer: TodayViewer): AccountTodayReads {
  const { logger, user } = viewer;
  const balanceAllowed = canReadToday(credits.GET, viewer);
  const historyAllowed = canReadToday(creditsHistory.GET, viewer);
  const noticesAllowed = canReadToday(notificationsList.GET, viewer);
  const keysAllowed = canReadToday(apiKeys.GET, viewer);
  const referralsAllowed = canReadToday(referralStats.GET, viewer);
  const referralCodesAllowed =
    referralsAllowed && canReadToday(referralCodesList.GET, viewer);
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
  const referralCodes = useEndpoint(
    referralCodesList,
    useTodayOptions(
      viewer,
      "referral-codes",
      referralCodesInput,
      referralCodesAllowed,
    ),
    logger,
    user,
  ).read;
  return {
    balance,
    history,
    notices,
    keys,
    referrals,
    referralCodes,
    balanceAllowed,
    historyAllowed,
    noticesAllowed,
    keysAllowed,
    referralsAllowed,
    referralCodesAllowed,
  };
}

function AccountCaughtUpBar({
  title,
  detail,
  noticesHref,
  noticesLabel,
  onAttentionCount,
}: {
  title: string;
  detail: string;
  noticesHref?: string;
  noticesLabel: string;
  onAttentionCount?: (count: number | undefined) => void;
}): JSX.Element {
  useEffect(() => onAttentionCount?.(0), [onAttentionCount]);
  useEffect(
    () => (): void => {
      onAttentionCount?.(undefined);
    },
    [onAttentionCount],
  );
  return (
    <Div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
      <Div className="flex min-w-0 items-center gap-2.5">
        <CheckCircle2
          className="size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <Div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm leading-snug">
          <Span className="font-medium text-foreground">{title}</Span>
          <Span className="text-muted-foreground">{detail}</Span>
        </Div>
      </Div>
      {noticesHref && (
        <TodayActionButton
          action={{ label: noticesLabel, href: noticesHref }}
          quiet
        />
      )}
    </Div>
  );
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
  const { locale, logger } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: planT } = subscriptionTranslation.scopedT(locale);
  const { t: noticeT } = notificationsTranslation.scopedT(locale);
  const {
    balance,
    history,
    notices,
    keys,
    referrals,
    referralCodes,
    balanceAllowed,
    historyAllowed,
    noticesAllowed,
    keysAllowed,
    referralsAllowed,
    referralCodesAllowed,
  } = useAccountTodayReads(viewer);

  const [day] = useState(() => reportDay(new Date()));
  const [loadedAt, setLoadedAt] = useState(() => new Date().toISOString());
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [manualReferralUrl, setManualReferralUrl] = useState<string | null>(
    null,
  );

  const creditData = balanceAllowed ? balance.data : undefined;
  const balanceUpdatedAt = creditData ? loadedAt : undefined;

  const intlLocale = toIntlLocale(locale);
  const numbers = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const dates = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" });
  const pastDue = planSnapshot?.status === SubscriptionStatus.PAST_DUE;
  const noticeData = noticesAllowed ? notices.data : undefined;
  const historyData = historyAllowed ? history.data : undefined;
  const keyData = keysAllowed ? keys.data : undefined;
  const referralData = referralsAllowed ? referrals.data : undefined;
  const referralCodesData = referralCodesAllowed
    ? referralCodes.data
    : undefined;

  const primaryReferralCode =
    referralCodesData?.codes.find((entry) => entry.isActive) ??
    referralCodesData?.codes[0];

  const handleCopyReferralLink = async (): Promise<void> => {
    if (!primaryReferralCode) {
      return;
    }
    const url = `${getCurrentOrigin()}/track?ref=${primaryReferralCode.code}`;
    const copied = await copyToClipboard(url, logger);
    setManualReferralUrl(copied ? null : url);
    setCopiedReferral(copied);
    if (copied) {
      setTimeout(() => {
        setCopiedReferral(false);
      }, 2000);
    }
  };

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
      urgency: "high",
      action: { label: t("account.managePlan"), href: planUrl },
    });
  }
  if (accountQueue && accountQueue.count > 0) {
    queue.push({
      id: "unread",
      title: t("account.unread"),
      count: accountQueue.count,
      urgency: "normal",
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

  const collapseQueues = shouldCollapseAccountQueues({
    queueCount: queue.length,
    outcomesCount: outcomes.length,
    pending,
    partial,
  });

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
  const hasPaidPlan = Boolean(name);
  const activeKeys = keyData?.keys.filter(({ revokedAt }) => !revokedAt);

  const headlineState = resolveAccountHeadlineState({
    totalCredits: creditData?.total,
  });
  const headline =
    headlineState.kind === "available"
      ? t("account.headlineAvailable", {
          count: numbers.format(headlineState.count),
        })
      : t("account.question");

  const freeAllowanceCount = creditData
    ? creditData.free > 0
      ? creditData.free
      : creditData.capacity
    : 0;
  const headlineSubtitle =
    headlineState.kind === "available"
      ? pastDue
        ? t("account.pastDue")
        : name && active && end
          ? t(
              planSnapshot?.cancelAtPeriodEnd
                ? "account.subtitlePlanEnds"
                : "account.subtitlePlanRenews",
              { plan: name, date: end },
            )
          : name
            ? name
            : freeAllowanceCount > 0
              ? t("account.subtitleFreeWithCount", {
                  count: numbers.format(freeAllowanceCount),
                })
              : t("account.subtitleFree")
      : undefined;

  const updatedTime = formatUtcTime(balanceUpdatedAt, locale);
  const eyebrow = [
    formatUtcDayLabel(day, locale),
    t("account.scopeLabel"),
    updatedTime
      ? t("account.balanceUpdated", { time: updatedTime })
      : undefined,
  ]
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  return (
    <Div className="flex min-w-0 flex-col gap-5">
      <TodayHeading
        eyebrow={eyebrow}
        question={headline}
        detail={headlineSubtitle}
      />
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
                    onRetry={() => {
                      setLoadedAt(new Date().toISOString());
                      void balance.refetch();
                    }}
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
              <Div className="grid grid-cols-3 items-end gap-2 border-t pt-3">
                {[
                  [t("account.expiringCredits"), creditData.expiring],
                  [t("account.permanentCredits"), creditData.permanent],
                  [t("account.freeCredits"), creditData.free],
                ].map(([label, count]) => (
                  <Div
                    key={label}
                    className="flex min-w-0 flex-col justify-between gap-1"
                  >
                    <P className="truncate text-xs text-muted-foreground leading-snug">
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
          className="flex flex-col justify-between"
          action={
            hasPaidPlan && !pastDue
              ? { label: t("account.managePlan"), href: planUrl }
              : undefined
          }
        >
          {planSnapshot ? (
            <Div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <Div className="min-w-0 space-y-2">
                <P className="text-lg font-semibold leading-snug">
                  {name && status
                    ? t("account.planStatus", { plan: name, status })
                    : name
                      ? name
                      : freeAllowanceCount > 0
                        ? t("account.freePlanDetail", {
                            count: numbers.format(freeAllowanceCount),
                          })
                        : t("account.noPlan")}
                </P>
                {end && active && (
                  <P className="text-sm text-muted-foreground leading-snug">
                    {t(
                      planSnapshot.cancelAtPeriodEnd
                        ? "account.planEnds"
                        : "account.periodEnds",
                      { date: end },
                    )}
                  </P>
                )}
                {!hasPaidPlan && (
                  <P className="rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground leading-snug">
                    {t("account.noInvoices")}
                  </P>
                )}
              </Div>
              {!hasPaidPlan && (
                <Div>
                  <TodayActionButton
                    action={{ label: t("account.choosePlan"), href: planUrl }}
                    primary
                  />
                </Div>
              )}
            </Div>
          ) : (
            <P className="text-sm text-muted-foreground leading-snug">
              {t("account.planUnavailable")}
            </P>
          )}
        </TodayPanel>
      </Div>
      {collapseQueues ? (
        <AccountCaughtUpBar
          title={t("account.allCaughtUp")}
          detail={t("account.allCaughtUpDetail")}
          noticesHref={noticesAllowed ? noticesUrl : undefined}
          noticesLabel={t("account.open")}
          onAttentionCount={onAttentionCount}
        />
      ) : (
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
              empty={t(
                noticeData ? "account.noReadNotices" : "doneUnavailable",
              )}
            />
          )}
        </Div>
      )}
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
                <Div className="min-w-0 space-y-3">
                  <Div className="min-w-0 space-y-1">
                    <P className="text-lg font-semibold tabular-nums leading-snug">
                      {t("account.referralCredits", {
                        count: numbers.format(
                          referralData.availableCreditsValue,
                        ),
                      })}
                    </P>
                    <P className="text-sm text-muted-foreground leading-snug">
                      {t("account.referralSignups", {
                        count: numbers.format(referralData.totalSignupsValue),
                      })}
                    </P>
                  </Div>
                  {primaryReferralCode && (
                    <Div className="space-y-2">
                      <Div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-1.5">
                        <Span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
                          {`/track?ref=${primaryReferralCode.code}`}
                        </Span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => void handleCopyReferralLink()}
                          className="h-8 shrink-0 gap-1.5 px-2.5 text-xs"
                        >
                          {copiedReferral ? (
                            <>
                              <Check className="size-3.5" aria-hidden="true" />
                              {t("account.copied")}
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5" aria-hidden="true" />
                              {t("account.copyLink")}
                            </>
                          )}
                        </Button>
                      </Div>
                      {manualReferralUrl && (
                        <Input
                          readOnly
                          value={manualReferralUrl}
                          aria-label={t("account.referralLinkLabel")}
                          className="h-9 font-mono text-xs"
                        />
                      )}
                    </Div>
                  )}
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
