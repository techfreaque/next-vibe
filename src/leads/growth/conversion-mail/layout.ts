import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatLocaleAndCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";

import { formatIpNetwork } from "@/leads/geo/asn/network-type";
import { scopedTranslation as geoTranslation } from "@/leads/geo/i18n";
import { customerMediaTables } from "@/messenger/customer-media/table";
import { renderInternalMail } from "@/messenger/internal-mail";
import { describePaymentAttemptActivity } from "@/payment/risk/signals";

import { hostOf } from "../attribution";
import { missingReferrerLabel } from "../referrer-label";
import type { ConversionMailProps } from "./conversion.email";
import type { ConversionMailT, ConversionMailTranslationKey } from "./i18n";
import { canReceiveCardholderAttempts } from "./recipients";

const attemptStatuses = ["failed", "open", "paid", "refunded"] as const;

const REFUSAL_TITLE_KEYS: Partial<
  Record<ConversionMailProps["kind"], ConversionMailTranslationKey>
> = {
  subscriptionRefused: "refusal.subscriptionRefused",
  subscriptionRecovered: "refusal.subscriptionRecovered",
  subscriptionLost: "refusal.subscriptionLost",
};

const online = (
  url: string,
  label: string,
): { label: string; href: string } | string =>
  /^https?:\/\//i.test(url) ? { label: label || url, href: url } : label;

export function renderConversionLayout(
  props: ConversionMailProps & { plannedLabel?: string },
  t: ConversionMailT,
  locale: CountryLanguage,
  recipientEmail: string,
): ReturnType<typeof renderInternalMail> {
  const { t: geoT } = geoTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const risky =
    props.highPaymentRisk || Boolean(props.attemptActivity?.purchaseCluster);
  const payment =
    props.amount && props.provider
      ? t("value.paymentVia", {
          amount: props.amount,
          provider: props.provider,
        })
      : props.amount || props.provider;
  const refusalTitle = REFUSAL_TITLE_KEYS[props.kind];
  const title = props.plannedLabel ?? t(`title.${props.kind}`);
  const summary = [
    title,
    props.offer,
    props.period,
    payment || props.sourceLabel,
  ]
    .filter(Boolean)
    .join(" · ");
  const activity = describePaymentAttemptActivity(
    props.attemptActivity,
    locale,
  );
  const showAttemptCounts = canReceiveCardholderAttempts(recipientEmail);
  const attemptRows = showAttemptCounts
    ? attemptStatuses.flatMap((status) => {
        const count =
          props.cardholderAttemptCounts?.[status] ??
          props.cardholderAttempts?.filter(
            (attempt) => attempt.status === status,
          ).length ??
          0;
        return count > 0
          ? [[t(`cardholderAttempts.${status}`), number.format(count)]]
          : [];
      })
    : [];
  const networkRows = [
    ...(props.signupNetwork
      ? [
          [
            geoT("network.signup"),
            formatIpNetwork(
              props.signupNetwork,
              geoT(`network.${props.signupNetwork.kind}`),
            ),
          ],
        ]
      : []),
    ...(props.paymentNetwork
      ? [
          [
            geoT("network.payment"),
            formatIpNetwork(
              props.paymentNetwork,
              geoT(`network.${props.paymentNetwork.kind}`),
            ),
          ],
        ]
      : []),
    ...(props.abuse ? [[t("row.abuse"), props.abuse]] : []),
  ];
  const referrerHost = hostOf(props.referrerUrl);
  const attributionRows = [
    [
      t("row.landing"),
      online(props.landingUrl, props.landingPath || props.landingNote),
    ],
    [
      t("row.referrer"),
      referrerHost
        ? online(props.referrerUrl, referrerHost)
        : (missingReferrerLabel(props.referrerSource ?? null, locale) ?? ""),
    ],
    [t("row.lastCampaign"), props.lastCampaign],
    [t("row.signupPath"), online(props.signupUrl, props.signupFlow)],
    [t("row.lastPage"), online(props.lastPageUrl, "")],
    [t("row.timeline"), props.timeline],
  ].filter(([, value]) => value);
  const app = coreClientEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  const account = adminToolUrl(app, locale, "users-view", {
    userId: props.userId,
  });
  return renderInternalMail({
    locale,
    headline: summary,
    figures: [
      { label: t("row.firstSource"), value: props.sourceLabel },
      {
        label: t("row.localeCountry"),
        value:
          props.locale || props.country
            ? formatLocaleAndCountryDisplayName(
                props.locale,
                props.country,
                locale,
              )
            : "",
      },
      {
        label: t(
          props.balanceAfterPurchase
            ? "row.balanceAfterPurchase"
            : "row.balance",
        ),
        value: props.balance,
      },
      { label: t("row.purchases"), value: props.purchases },
      { label: t("row.revenue"), value: props.revenue },
      { label: t("row.usedLastMonth"), value: props.usedLastMonth ?? "" },
      { label: t("row.nextRenewal"), value: props.nextRenewal ?? "" },
      {
        label: t("row.usedSinceRefusal"),
        value: props.usedSinceRefusal ?? "",
      },
    ],
    tables: [
      ...customerMediaTables(props.customerMedia, locale),
      { title: t("section.source"), columns: [], rows: attributionRows },
      { title: t("section.risk"), columns: [], rows: networkRows },
      ...activity.map(({ title: name, fields }) => ({
        title: name,
        columns: [],
        rows: fields.map(({ label, value }) => [label, value]),
      })),
      {
        title: t("cardholderAttempts.heading"),
        columns: [],
        rows: attemptRows,
      },
    ],
    action: refusalTitle
      ? {
          title: t(refusalTitle, {
            date: props.payableUntil ?? "",
          }),
          text: t("refusal.text", {
            date: props.refusedOn ?? "",
            reason: props.refusalReason ?? "",
          }),
        }
      : {
          title: t(risky ? "mailNext.review" : "mailNext.none"),
          text: risky ? t("mailNext.reason") : "",
        },
    buttons: [
      ...(props.userId ? [{ label: t("value.openUser"), href: account }] : []),
      ...(risky && props.userId
        ? [
            {
              label: t("section.risk"),
              href: adminToolUrl(app, locale, "payment-attempt-dossier", {
                userId: props.userId,
              }),
            },
          ]
        : []),
    ],
    details: [
      {
        label: t("row.user"),
        value: [props.maskedEmail, props.userId.slice(0, 8)]
          .filter(Boolean)
          .join(" · "),
      },
      { label: t("row.device"), value: props.device },
      { label: t("row.previous"), value: props.previous },
      { label: t("row.firstModel"), value: props.firstModel },
      { label: t("row.topModel"), value: props.topModel },
    ],
  });
}
