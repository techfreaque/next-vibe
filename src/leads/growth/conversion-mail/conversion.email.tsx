/**
 * Ops conversion mail: one compact table for a subscription
 * (new, returning, provider switch, plan change) or a credit pack sale.
 * Props are display-ready strings (built by ./context.ts), so the same
 * component renders live mails, registry previews and test fixtures.
 * Privacy: masked email, no IP address, no raw user agent.
 */

import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import type { ReactElement } from "react";
import { z } from "zod";

import { networkSchema } from "@/leads/geo/asn/network-type";
import { customerMediaSchema } from "@/messenger/customer-media/schema";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { paymentAttemptActivitySchema } from "@/payment/risk/attempt-activity";

import type { ConversionMailT, ConversionMailTranslationKey } from "./i18n";
import { renderConversionLayout } from "./layout";

export const ConversionKind = {
  SUBSCRIPTION_NEW: "subscriptionNew",
  SUBSCRIPTION_RETURNING: "subscriptionReturning",
  SUBSCRIPTION_RENEWAL: "subscriptionRenewal",
  SUBSCRIPTION_REFUSED: "subscriptionRefused",
  SUBSCRIPTION_RECOVERED: "subscriptionRecovered",
  SUBSCRIPTION_LOST: "subscriptionLost",
  SUBSCRIPTION_SWITCH: "subscriptionSwitch",
  SUBSCRIPTION_CHANGE: "subscriptionChange",
  PACK: "pack",
} as const;

export type ConversionKindValue =
  (typeof ConversionKind)[keyof typeof ConversionKind];

const ConversionKindValues = [
  ConversionKind.SUBSCRIPTION_NEW,
  ConversionKind.SUBSCRIPTION_RETURNING,
  ConversionKind.SUBSCRIPTION_RENEWAL,
  ConversionKind.SUBSCRIPTION_REFUSED,
  ConversionKind.SUBSCRIPTION_RECOVERED,
  ConversionKind.SUBSCRIPTION_LOST,
  ConversionKind.SUBSCRIPTION_SWITCH,
  ConversionKind.SUBSCRIPTION_CHANGE,
  ConversionKind.PACK,
] as const;

/** Flat, serializable props ("" = not known). */
export const conversionMailPropsSchema = z.object({
  kind: z.enum(ConversionKindValues),
  plannedLabel: z.string().optional(),
  userId: z.string(),
  maskedEmail: z.string(),
  /** Plan or pack ("Starter monthly", "5,000 credits") */
  offer: z.string(),
  /** Formatted amount of this payment ("$8.00") */
  amount: z.string(),
  provider: z.string(),
  /** Switch: the old provider. Plan change: the old plan. */
  previous: z.string(),
  /** "google.com (search)", "ref:moemoe (referral code)", "Direct" */
  sourceLabel: z.string(),
  /** Short source for the subject ("google.com", "chatgpt.com", "Direct") */
  sourceShort: z.string(),
  landingPath: z.string(),
  /** Why there is no landing page ("" when there is one) */
  landingNote: z.string(),
  /** Clickable landing URL incl. the UTM / ref parameters it arrived with */
  landingUrl: z.string(),
  referrerUrl: z.string(),
  /** Source marker for visits without an external referrer. */
  referrerSource: z.string().optional(),
  lastCampaign: z.string(),
  /** Page the checkout was started from (full URL) */
  lastPageUrl: z.string(),
  signupFlow: z.string(),
  /** Page the signup happened on (full URL) */
  signupUrl: z.string(),
  locale: z.string(),
  country: z.string(),
  device: z.string(),
  timeline: z.string(),
  purchases: z.string(),
  revenue: z.string(),
  /** Renewals: which paid month or year of the plan this is ("month 2") */
  period: z.string().optional(),
  /** Renewals: credits used in the 30 days before this payment */
  usedLastMonth: z.string().optional(),
  /** Renewals: date of the next charge, or when the plan ends */
  nextRenewal: z.string().optional(),
  /** Refused renewals: the bank's reason in plain words, then the provider's */
  refusalReason: z.string().optional(),
  /** Refused renewals: day of the first refusal */
  refusedOn: z.string().optional(),
  /** Refused renewals: last day it can or could be paid */
  payableUntil: z.string().optional(),
  /** Refused renewals that ended: credits used since the first refusal */
  usedSinceRefusal: z.string().optional(),
  balance: z.string(),
  balanceAfterPurchase: z.boolean().optional(),
  customerMedia: customerMediaSchema.optional(),
  /** Model of the first chat message ("" = not recorded) */
  firstModel: z.string(),
  topModel: z.string(),
  /** Abuse signals joined with "; " ("" = none) */
  abuse: z.string(),
  signupNetwork: networkSchema.optional(),
  paymentNetwork: networkSchema.optional(),
  attemptActivity: paymentAttemptActivitySchema.optional(),
  highPaymentRisk: z.boolean(),
  cardholderAttemptCounts: z
    .record(z.enum(["failed", "open", "paid", "refunded"]), z.number())
    .optional(),
  cardholderAttempts: z
    .array(
      z.object({
        time: z.string(),
        name: z.string(),
        last4: z.string(),
        country: z.string(),
        status: z.enum(["failed", "open", "paid", "refunded"]),
      }),
    )
    .optional(),
  adminUserUrl: z.string(),
  adminBillingUrl: z.string(),
});

export type ConversionMailProps = z.infer<typeof conversionMailPropsSchema>;

const SUBJECT_KEYS = {
  subscriptionNew: "subject.subscriptionNew",
  subscriptionReturning: "subject.subscriptionReturning",
  subscriptionRenewal: "subject.subscriptionRenewal",
  subscriptionRefused: "subject.subscriptionRefused",
  subscriptionRecovered: "subject.subscriptionRecovered",
  subscriptionLost: "subject.subscriptionLost",
  subscriptionSwitch: "subject.subscriptionSwitch",
  subscriptionChange: "subject.subscriptionChange",
  pack: "subject.pack",
} as const satisfies Record<ConversionKindValue, ConversionMailTranslationKey>;

const MAX_SUBJECT_PATH = 60;

/** Landing path for a subject: no locale prefix, capped. */
export function shortPath(path: string): string {
  const rest = path.replace(/^\/[a-z]{2}-[A-Z]{2,6}(?=\/|$)/, "") || "/";
  return rest.length > MAX_SUBJECT_PATH
    ? `${rest.slice(0, MAX_SUBJECT_PATH - 3)}...`
    : rest;
}

export function composeConversionSubject(
  props: ConversionMailProps,
  t: ConversionMailT,
  locale: CountryLanguage = defaultLocale,
): string {
  if (props.plannedLabel) {
    return [props.plannedLabel, props.offer, props.amount]
      .filter(Boolean)
      .join(" · ");
  }
  const unknown = t("value.unknown");
  const subject = t(SUBJECT_KEYS[props.kind], {
    offer: props.offer || unknown,
    amount: props.amount,
    period: props.period || unknown,
    account: props.maskedEmail,
    provider: props.provider || unknown,
    previous: props.previous || unknown,
    source: props.sourceShort || unknown,
    landing: props.landingPath
      ? shortPath(props.landingPath)
      : props.landingNote || unknown,
    country: props.country
      ? formatCountryDisplayName(props.country, locale)
      : "??",
  })
    .replaceAll(/\s{2,}/g, " ")
    .trim();
  const cluster = props.attemptActivity?.purchaseCluster;
  if (cluster) {
    const alert = t("subject.purchaseCluster", cluster);
    return `[risk] ${alert} | ${subject}`;
  }
  return props.highPaymentRisk ? `[risk] ${subject}` : subject;
}

export function ConversionAdminMail({
  props,
  t,
  locale,
  recipientEmail,
}: {
  props: ConversionMailProps;
  t: ConversionMailT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  return renderConversionLayout(props, t, locale, recipientEmail).jsx;
}
