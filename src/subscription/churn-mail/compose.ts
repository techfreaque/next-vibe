import { isCreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation as mediaTranslation } from "next-vibe/agent/media/media-studio/history/i18n";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { scopedTranslation as frameworkTranslation } from "next-vibe/core/i18n/shared";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { scopedTranslation as contactTranslation } from "@/contact/i18n";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import {
  CreditUsageChannel,
  CreditUsageChannelDB,
} from "@/credits/usage-channel";
import { scopedTranslation as growthTranslation } from "@/leads/growth/i18n";
import { customerMediaTables } from "@/messenger/customer-media/table";
import { getInternalMailModelName } from "@/messenger/internal-mail-model-name";
import { CheckoutModeDB, PaymentStatus, PaymentStatusDB } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { ProjectTaskStatus } from "@/projects/enum";
import { scopedTranslation as projectsTranslation } from "@/projects/i18n";
import { scopedTranslation as viewTranslation } from "@/users/view/i18n";

import type { SubscriptionCancellation } from "../cancel/answer/db";
import { scopedTranslation as answerTranslation } from "../cancel/answer/i18n";
import { choiceLabel } from "../cancel/answer/labels";
import {
  askedReason,
  pointsToFault,
  REASON_KEYS,
} from "../cancel/answer/reasons";
import type {
  IssuerAlertRefund,
  ProtectiveRefundCancellation,
  RevenueLine,
} from "../cancellation";
import { normalizeCancellation } from "../cancellation-details";
import {
  CHURN_LOOKBACK_DAYS,
  type ChurnExperience,
} from "../cancellation-experience";
import type { Subscription } from "../db";
import {
  CancellationTrigger,
  DISPUTE_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "../enum";
import { scopedTranslation as subscriptionTranslation } from "../i18n";
import { type ChurnMailTranslationKey, scopedTranslation } from "./i18n";

const DAY_MS = 86_400_000;

interface PaymentEvent {
  createdAt: Date;
  amount: number;
  currency: string;
  status: string;
  mode: string;
}

interface MailRow {
  label: string;
  value: string;
  comparison?: string;
}

export interface CancellationAlert {
  subject: string;
  summary: string;
  figures: MailRow[];
  why: { title: string; reason: string; quotes: MailRow[] };
  issues: { title: string; empty: string; rows: MailRow[] };
  timeline: { title: string; rows: MailRow[] };
  details: { title: string; rows: MailRow[] };
  context: string[];
  mediaTables?: ReturnType<typeof customerMediaTables>;
  partial: string;
  next: string;
  actions: { label: string; href: string }[];
  bugTasks: { label: string; href: string; status: string }[];
  body: string;
}

export function composeChurnMail(
  subscription: Subscription,
  revenue: RevenueLine[] | null,
  now: Date,
  issuerRefund: IssuerAlertRefund | null,
  protectiveRefund: ProtectiveRefundCancellation | null,
  experience: ChurnExperience | null,
  locale: CountryLanguage,
  payments: PaymentEvent[] = [],
  answer: SubscriptionCancellation | null = null,
): CancellationAlert {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: billingT } = subscriptionTranslation.scopedT(locale);
  const { t: frameworkT } = frameworkTranslation.scopedT(locale);
  const intl = stableIntlLocale(locale);
  const number = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  const calendar = new Intl.DateTimeFormat(intl, {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const date = (value: string | Date): string =>
    calendar.format(
      typeof value === "string"
        ? new Date(value.replace(" ", "T") + (value.length === 16 ? "Z" : ""))
        : value,
    );
  const money = (value: string, currency: string): string => {
    const code = currency.trim().toUpperCase();
    const amount = Number(value);
    if (!/^[A-Z]{3}$/.test(code)) {
      return [number.format(amount), /^[A-Z0-9]{2,10}$/.test(code) ? code : ""]
        .filter(Boolean)
        .join(" ");
    }
    return new Intl.NumberFormat(intl, {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
    }).format(amount);
  };
  const totals = (field: "gross" | "refunded" | "net"): string =>
    revenue?.map((row) => money(row[field], row.currency)).join(" + ") ||
    number.format(0);
  const duration = new Intl.NumberFormat(intl, {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  });
  const cancelDate = subscription.canceledAt ?? subscription.endedAt ?? now;
  const tenure = Math.max(
    0,
    Math.floor(
      (cancelDate.getTime() - subscription.createdAt.getTime()) / DAY_MS,
    ),
  );
  const days = duration.format(tenure);
  const planName = (
    id: Subscription["planId"],
    interval: Subscription["billingInterval"],
  ): string =>
    [
      id ? billingT(id) : "",
      interval ? billingT(interval).toLocaleLowerCase(intl) : "",
    ]
      .filter(Boolean)
      .join(" ");
  const plan = planName(subscription.planId, subscription.billingInterval);
  const scheduled =
    subscription.status !== SubscriptionStatus.CANCELED &&
    (subscription.cancelAtPeriodEnd || subscription.cancelAt !== null);
  const accessEnds = scheduled
    ? (subscription.cancelAt ?? subscription.currentPeriodEnd)
    : null;
  const protective =
    protectiveRefund !== null ||
    subscription.cancellationTrigger === CancellationTrigger.PROTECTIVE_REFUND;
  const disputed =
    issuerRefund !== null ||
    (subscription.cancellationTrigger !== null &&
      DISPUTE_CANCELLATION_TRIGGERS.some(
        (trigger) => trigger === subscription.cancellationTrigger,
      ));
  const paidFailed =
    subscription.cancellationTrigger === CancellationTrigger.PAYMENT_FAILED ||
    (subscription.cancellationTrigger === null &&
      subscription.paymentFailedAt !== null &&
      subscription.status === SubscriptionStatus.CANCELED);
  const expired =
    subscription.status === SubscriptionStatus.INCOMPLETE_EXPIRED ||
    (!scheduled &&
      subscription.cancellationTrigger ===
        CancellationTrigger.RETENTION_POLICY);
  const { account, usage, credits, friction, media, incognito } =
    experience ?? {};
  const neverUsed =
    usage?.turnsSinceSubscribing === 0 &&
    usage.activeDays === 0 &&
    credits?.spentSinceSubscribing === 0 &&
    incognito?.messages === 0 &&
    media?.byKind.length === 0 &&
    tenure < CHURN_LOOKBACK_DAYS;
  const eventReason = protective
    ? billingT("churnMail.protective")
    : disputed
      ? billingT(
          subscription.cancellationTrigger ===
            CancellationTrigger.PAYMENT_DISPUTED
            ? CancellationTrigger.PAYMENT_DISPUTED
            : CancellationTrigger.ISSUER_ALERT_REFUND,
        )
      : paidFailed
        ? billingT(CancellationTrigger.PAYMENT_FAILED)
        : "";
  const feedback = subscription.cancellationFeedback?.trim();
  const feedbackReason = feedback
    ? normalizeCancellation({ feedback }).reason
    : null;
  const customerReasonKey = subscription.cancellationReason ?? feedbackReason;
  const customerReason = answer?.reasons.length
    ? answer.reasons.map((one) => billingT(one)).join(", ")
    : customerReasonKey
      ? billingT(customerReasonKey)
      : "";
  const reason = eventReason || customerReason || t("noReason");
  // The inbox run opens a task for a fault.
  const prefix = protective
    ? "[unbottled protective refund]"
    : answer && pointsToFault(answer.reasons)
      ? "[unbottled churn fault]"
      : "[unbottled churn]";
  const subject = [
    `${prefix} ${plan}`,
    ...(revenue ? [totals("net")] : []),
    reason,
  ].join(" · ");
  const summary = [
    t(expired ? "expired" : "cancelled", { plan, days }),
    eventReason ? `${eventReason}.` : "",
    neverUsed ? t("neverUsed") : "",
    accessEnds ? t("access", { date: date(accessEnds) }) : "",
  ]
    .filter(Boolean)
    .join(" ");

  const peerComparison = experience?.comparison;
  const figures: MailRow[] = [
    ...(peerComparison
      ? [
          {
            label: t("earlyAnswers", {
              days: duration.format(peerComparison.days),
            }),
            value: number.format(peerComparison.answers),
            comparison: t("peerMedian", {
              answers: number.format(peerComparison.medianAnswers),
              peers: number.format(peerComparison.peers),
            }),
          },
        ]
      : []),
    ...(revenue ? [{ label: t("paid"), value: totals("net") }] : []),
    { label: t("tenure"), value: days },
    ...(usage
      ? [
          {
            label: t("answers"),
            value: number.format(usage.turnsSinceSubscribing),
          },
        ]
      : []),
    ...(credits
      ? [{ label: t("balance"), value: number.format(credits.balance) }]
      : []),
    ...(usage?.modelSwitches === undefined
      ? []
      : [
          {
            label: t("modelSwitches"),
            value: number.format(usage.modelSwitches),
          },
        ]),
    ...(usage?.regeneratedAnswers === undefined
      ? []
      : [
          {
            label: t("regeneratedAnswers"),
            value: number.format(usage.regeneratedAnswers),
          },
        ]),
    ...(usage?.lastActiveAt
      ? [{ label: t("lastActive"), value: date(usage.lastActiveAt) }]
      : []),
  ];
  const comment = subscription.cancellationComment?.trim();
  const { t: answerT } = answerTranslation.scopedT(locale);
  const asked = answer?.followUpReason && askedReason(answer.followUpReason);
  const quotes = [
    ...(asked && answer.followUpChoices.length > 0
      ? [
          {
            label: answerT(`ask.${REASON_KEYS[asked]}`),
            value: answer.followUpChoices
              .map((choice) => choiceLabel(choice, locale))
              .join(", "),
          },
        ]
      : []),
    ...(answer?.threadId
      ? [{ label: answerT("fields.chat"), value: answer.threadId }]
      : []),
    ...(feedback && !feedbackReason
      ? [{ label: billingT("churnMail.feedback"), value: feedback }]
      : []),
    ...(comment && comment !== feedback
      ? [{ label: billingT("churnMail.comment"), value: comment }]
      : []),
  ];
  const why = {
    title: t("why"),
    reason:
      reason === t("noReason") && quotes.length ? "" : customerReason || reason,
    quotes,
  };

  const issueRows: MailRow[] = [];
  const hasRefunds = revenue?.some((row) => Number(row.refunded) > 0) ?? false;
  const countIssue = (key: ChurnMailTranslationKey, count: number): void => {
    if (count > 0) {
      issueRows.push({
        label: t(key, { count: number.format(count) }),
        value: t("unconfirmed"),
      });
    }
  };
  countIssue(
    "failedPayments",
    Math.max(friction?.failedPayments ?? 0, paidFailed ? 1 : 0),
  );
  const groups = (friction?.errorGroups ?? []).toSorted(
    (left, right) =>
      Number(left.resolved) - Number(right.resolved) ||
      right.daysHit - left.daysHit,
  );
  for (const group of groups.slice(0, 3)) {
    const category = Object.entries(ErrorResponseTypes).find(
      ([name, { errorKey }]) =>
        group.errorType === name || group.errorType === errorKey,
    )?.[1];
    const label = t("errorDays", {
      duration: duration.format(group.daysHit),
      date: date(group.lastDay),
    });
    issueRows.push({
      label: category ? `${frameworkT(category.errorKey)} · ${label}` : label,
      value:
        group.resolved && group.resolvedAt
          ? t("fixed", { date: date(group.resolvedAt) })
          : t(group.resolved ? "resolved" : "unconfirmed"),
    });
  }
  countIssue(
    "answerErrors",
    friction?.turnErrors.reduce((sum, row) => sum + row.count, 0) ?? 0,
  );
  countIssue(
    "interrupted",
    (friction?.contentFilteredTurns ?? 0) + (friction?.lengthLimitedTurns ?? 0),
  );
  const accessCounts = [
    {
      label: t("waitsBeforePlan"),
      count: friction?.freePoolLimits?.waitsBeforePlan,
    },
    {
      label: t("waitsSincePlan"),
      count: friction?.freePoolLimits?.waitsSincePlan,
    },
    {
      label: t("otherFreePoolRefusals"),
      count: friction?.freePoolLimits?.otherRefusals,
    },
    { label: t("turnLimits"), count: friction?.turnLimitHits },
  ];
  for (const { label, count } of accessCounts) {
    if (count) {
      issueRows.push({ label, value: number.format(count) });
    }
  }
  countIssue(
    "toolFailures",
    usage?.failedTools.reduce((sum, row) => sum + row.count, 0) ?? 0,
  );
  countIssue(
    "mediaFailures",
    media?.byKind.reduce((sum, row) => sum + row.failed, 0) ?? 0,
  );
  const issues = { title: t("issues"), empty: t("noIssues"), rows: issueRows };

  const unusualDays = [...new Set(groups.map((group) => group.lastDay))].slice(
    0,
    2,
  );
  const entries = [
    { label: t("visit"), at: account?.firstVisitAt },
    { label: t("signup"), at: account?.signedUpAt },
    { label: t("firstMessage"), at: account?.firstMessageAt },
    {
      label: t("lastVisit"),
      at:
        account?.lastVisitAt !== account?.firstVisitAt
          ? account?.lastVisitAt
          : null,
    },
    { label: t("firstPurchase"), at: account?.firstPurchaseAt },
    ...(account?.planHistory ?? []).slice(0, 2).map((row) => ({
      label: planName(row.plan, row.interval),
      at: row.at,
    })),
    { label: t("planStarted"), at: subscription.createdAt.toISOString() },
    {
      label: billingT("churnMail.refund"),
      at: issuerRefund?.refundedAt.toISOString(),
    },
    ...unusualDays.map((at) => ({ label: t("serviceError"), at })),
    { label: t("cancellation"), at: cancelDate.toISOString() },
  ];
  const timeline = {
    title: t("timeline"),
    rows: entries
      .filter(({ label, at }) => label && at)
      .toSorted((left, right) => (left.at ?? "").localeCompare(right.at ?? ""))
      .flatMap(({ label, at }) => (at ? [{ label, value: date(at) }] : [])),
  };

  const models = [
    ...new Set(
      usage?.topModelsByTurns.flatMap(({ key }) => {
        const name = getInternalMailModelName(key);
        return name ? [name] : [];
      }) ?? [],
    ),
  ].join(", ");
  const translatedFeatures = (keys: string[]): string =>
    [
      ...new Set(
        keys.flatMap((key) => {
          const names = experience?.displayNames;
          const label =
            names && Object.hasOwn(names, key) ? names[key] : undefined;
          return label && label !== key ? [label] : [];
        }),
      ),
    ].join(", ");
  const tools = translatedFeatures(usage?.tools.map(({ key }) => key) ?? []);
  const features = translatedFeatures(
    credits?.topFeaturesByCredits.map(({ key }) => key) ?? [],
  );
  const details = {
    title: t("details"),
    rows: [
      {
        label: billingT("churnMail.user"),
        value: subscription.userId?.slice(0, 8),
      },
      {
        label: billingT("churnMail.provider"),
        value: subscription.provider ? billingT(subscription.provider) : "",
      },
      {
        label: billingT("churnMail.source"),
        value: subscription.cancellationSource
          ? billingT(subscription.cancellationSource)
          : "",
      },
      {
        label: billingT("churnMail.gross"),
        value: hasRefunds ? totals("gross") : "",
      },
      {
        label: billingT("churnMail.refunded"),
        value: hasRefunds ? totals("refunded") : "",
      },
      {
        label: t("origin"),
        value:
          account?.firstReferrerHost ||
          (account?.firstChannelType
            ? growthTranslation.scopedT(locale).t(account.firstChannelType)
            : ""),
      },
      { label: t("models"), value: models },
      { label: t("tools"), value: tools },
    ].flatMap(({ label, value }) => (value ? [{ label, value }] : [])),
  };
  const id = subscription.userId;
  const appUrl = coreEnv.NEXT_PUBLIC_APP_URL;
  const projectT = projectsTranslation.scopedT(locale).t;
  const bugTasks =
    experience?.bugTasks?.map((task) => ({
      label: t("bugTask", { ticket: `T-${task.ticketNumber}` }),
      href: adminToolUrl(appUrl, locale, "projects-task", { taskId: task.id }),
      status: projectT(task.status),
    })) ?? [];
  const actions = id
    ? [
        {
          label: t("openUser"),
          href: adminToolUrl(appUrl, locale, "users-view", { userId: id }),
        },
        {
          label: t("openBilling"),
          href: adminToolUrl(appUrl, locale, "users-view", {
            userId: id,
            tab: "billing",
          }),
        },
        {
          label: t("openTickets"),
          href: adminToolUrl(appUrl, locale, "support-tickets-admin", {
            customerId: id,
          }),
        },
      ]
    : [];
  const linkedTasks = experience?.bugTasks ?? [];
  const confirmedFix =
    groups.some((group) => group.resolved) ||
    linkedTasks.some((task) => task.status === ProjectTaskStatus.DONE);
  const reviewStillOpen =
    groups.some((group) => !group.resolved) ||
    linkedTasks.some((task) => task.status !== ProjectTaskStatus.DONE);
  const next = t(
    protective ||
      disputed ||
      (neverUsed && !issueRows.length && !quotes.length && !linkedTasks.length)
      ? "noAction"
      : confirmedFix && !reviewStillOpen
        ? "followUp"
        : "review",
  );
  const formatRow = ({ label, value, comparison }: MailRow): string =>
    `${label}: ${value}${comparison ? ` (${comparison})` : ""}`;
  const weekly = usage?.weeklyAnswers ?? [];
  const peak = Math.max(1, ...weekly.map((week) => week.count));
  const creditT = creditsTranslation.scopedT(locale).t;
  const channels = credits?.usageChannels
    ?.flatMap(({ key }) => {
      const channel = CreditUsageChannelDB.find((entry) => entry === key);
      return channel && channel !== CreditUsageChannel.UNKNOWN
        ? [creditT(channel)]
        : [];
    })
    .join(", ");
  const mediaT = mediaTranslation.scopedT(locale).t;
  const mediaUsed =
    media?.byKind.flatMap(({ kind, completed }) =>
      completed && isCreateKind(kind)
        ? [
            {
              label: mediaT(`widget.kinds.${kind}`),
              value: number.format(completed),
            },
          ]
        : [],
    ) ?? [];
  const medianWait = friction?.medianTtftSeconds ?? null;
  const recent = [
    ...mediaUsed,
    ...(usage?.skillsUsed
      ? [
          {
            label: viewTranslation.scopedT(locale).t("tabs.skills"),
            value: number.format(usage.skillsUsed),
          },
        ]
      : []),
    ...(channels ? [{ label: t("channels"), value: channels }] : []),
    ...(account?.measuredVisits
      ? [{ label: t("visits"), value: number.format(account.measuredVisits) }]
      : []),
    ...(credits?.spentSinceSubscribing
      ? [
          {
            label: t("creditsUsed"),
            value: number.format(credits.spentSinceSubscribing),
          },
        ]
      : []),
    ...(credits?.grantedByStaff
      ? [
          {
            label: t("creditsGranted"),
            value: number.format(credits.grantedByStaff),
          },
        ]
      : []),
    ...(credits?.recordedProviderCostUsd
      ? [
          {
            label: t("knownCost"),
            value: money(String(credits.recordedProviderCostUsd), "USD"),
          },
        ]
      : []),
    ...(features ? [{ label: t("usage"), value: features }] : []),
    ...(usage?.activeDays
      ? [{ label: t("activeDays"), value: number.format(usage.activeDays) }]
      : []),
    ...(medianWait !== null
      ? [
          {
            label: t("typicalWait"),
            value: new Intl.NumberFormat(intl, {
              style: "unit",
              unit: "second",
              maximumFractionDigits: 1,
            }).format(medianWait),
          },
        ]
      : []),
    ...weekly.map(({ week, count }) => ({
      label: date(week),
      value: `${number.format(count)} ${"▰".repeat(Math.ceil((8 * count) / peak))}`,
    })),
  ];
  const partial =
    !experience || experience.unavailable.length ? t("partial") : "";
  const mediaTables = customerMediaTables(experience?.customerMedia, locale);
  const body = [
    summary,
    "",
    ...figures.map(formatRow),
    "",
    why.title,
    ...(why.reason ? [why.reason] : []),
    ...quotes.map(formatRow),
    "",
    issues.title,
    ...(issueRows.length ? issueRows.map(formatRow) : [issues.empty]),
    ...bugTasks.map(
      ({ label, status, href }) => `${label}: ${status} · ${href}`,
    ),
    ...(partial ? [partial] : []),
    "",
    next,
    "",
    timeline.title,
    ...timeline.rows.map(formatRow),
    ...mediaTables.flatMap(({ title, rows, columns }) => [
      "",
      title,
      columns.join(" · "),
      ...rows.map((row) =>
        row
          .map((cell) => (typeof cell === "string" ? cell : cell.label))
          .join(" · "),
      ),
    ]),
    ...(details.rows.length
      ? ["", details.title, ...details.rows.map(formatRow)]
      : []),
  ].join("\n");
  const contactT = contactTranslation.scopedT(locale).t;
  const paymentT = paymentTranslation.scopedT(locale).t;
  const paymentHistory = payments.flatMap((payment) => {
    const status = PaymentStatusDB.find((entry) => entry === payment.status);
    const mode = CheckoutModeDB.find((entry) => entry === payment.mode);
    return status && status !== PaymentStatus.PENDING
      ? [
          {
            label: date(payment.createdAt),
            value: [
              mode ? paymentT(mode) : "",
              paymentT(status),
              money(String(payment.amount), payment.currency),
            ]
              .filter(Boolean)
              .join(" · "),
          },
        ]
      : [];
  });
  const context = [
    ...(recent.length ? [t("usage"), ...recent.map(formatRow)] : []),
    ...(paymentHistory.length
      ? ["", t("payments"), ...paymentHistory.map(formatRow)]
      : []),
    ...(friction?.tickets.length
      ? [
          "",
          t("openTickets"),
          ...friction.tickets.map((ticket) =>
            formatRow({
              label: contactT(ticket.subject),
              value: [
                contactT(ticket.status),
                date(ticket.createdAt),
                ...(ticket.lastSupportReplyAt
                  ? [t("lastReply", { date: date(ticket.lastSupportReplyAt) })]
                  : []),
              ].join(" · "),
            }),
          ),
        ]
      : []),
  ];
  return {
    subject,
    summary,
    figures,
    why,
    issues,
    timeline,
    details,
    context,
    mediaTables,
    partial,
    next,
    actions,
    bugTasks,
    body,
  };
}
