/**
 * Ops conversion mail templates, for registry previews and test sends. The
 * live mails go out through ./send.ts from the payment handlers. New accounts
 * are told once a day (src/users/stats/daily-mail).
 */

import type {
  ErrorResponseType,
  SuccessResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import type {
  EmailRenderSkip,
  EmailResolvedData,
  EmailTemplateDefinition,
} from "@/messenger/registry/template";

import {
  adminUserUrl,
  type ConversionMailInput,
  loadConversionContext,
} from "./context";
import {
  composeConversionSubject,
  ConversionAdminMail,
  ConversionKind,
  type ConversionKindValue,
  type ConversionMailProps,
  conversionMailPropsSchema,
} from "./conversion.email";
import { scopedTranslation } from "./i18n";
import { renderConversionLayout } from "./layout";
import { conversionMailRecipients } from "./recipients";

/** Test sends from the template registry name the user to describe. */
interface ConversionMailRequest {
  userId?: string;
}

const APP = "https://unbottled.ai";
const USER_ID = "3f6b2a1e-9c4d-4e8a-b7f2-5d1c0a9e8b47";

/** Sample props shared by the registry previews. */
export const conversionMailExample: ConversionMailProps = {
  kind: ConversionKind.SUBSCRIPTION_NEW,
  userId: USER_ID,
  maskedEmail: "ja***@gmail.com",
  offer: "Starter (monthly)",
  amount: "$8.00",
  provider: "Whop",
  previous: "",
  sourceLabel: "google.com (search)",
  sourceShort: "google.com",
  landingPath: "/en-US/story/blog/best-uncensored-llm",
  landingNote: "",
  landingUrl: `${APP}/en-US/story/blog/best-uncensored-llm`,
  referrerUrl: "https://www.google.com/",
  lastCampaign: "",
  lastPageUrl: `${APP}/en-US/subscription`,
  signupFlow: "Chat",
  signupUrl: `${APP}/en-US/threads/incognito/new`,
  locale: "en-US",
  country: "DE",
  device: "Desktop / Firefox",
  timeline: "first visit 2026-11-29 13:02 UTC · signup +42m · payment +18m",
  purchases: "0 before this one",
  revenue: "$8.00",
  balance: "820",
  firstModel: "glm-5.3-uncensored",
  topModel: "glm-5.3-uncensored (412 credits)",
  abuse: "",
  highPaymentRisk: false,
  adminUserUrl: adminUserUrl(USER_ID, APP),
  adminBillingUrl: adminUserUrl(USER_ID, APP, "billing"),
};

async function renderForUser(
  kind: ConversionKindValue,
  userId: string | undefined,
  logger: EndpointLogger,
): Promise<
  SuccessResponseType<EmailResolvedData | EmailRenderSkip> | ErrorResponseType
> {
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const toEmail = conversionMailRecipients()[0];
  if (!toEmail) {
    return success({ skip: true as const, reason: "No such ops inbox" });
  }
  if (!userId) {
    return success({ skip: true as const, reason: "No user to describe" });
  }
  const input: ConversionMailInput = { kind, userId };
  const props = await loadConversionContext(input, logger, locale);
  if (!props) {
    return fail({
      message: t("value.unknown"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  return success({
    mailLocale: locale,
    toEmail,
    toName: toEmail,
    subject: composeConversionSubject(props, t, locale),
    leadId: userId,
    ...renderConversionLayout(props, t, locale, toEmail),
  });
}

function opsMeta(
  id: string,
  name: "template.subscription.name" | "template.pack.name",
  description:
    | "template.subscription.description"
    | "template.pack.description",
  defaultSubject: "subject.subscriptionNew" | "subject.pack",
): EmailTemplateDefinition<
  ConversionMailProps,
  typeof scopedTranslation,
  ConversionMailRequest,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
>["meta"] {
  return {
    id,
    version: "2.0.0",
    name,
    description,
    category: "category",
    path: "/leads/growth/conversion-mail/email.tsx",
    defaultSubject,
  };
}

export const subscriptionOpsEmailTemplate: EmailTemplateDefinition<
  ConversionMailProps,
  typeof scopedTranslation,
  ConversionMailRequest,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation,
  meta: opsMeta(
    "admin-subscription-notification",
    "template.subscription.name",
    "template.subscription.description",
    "subject.subscriptionNew",
  ),
  schema: conversionMailPropsSchema,
  component: ConversionAdminMail,
  subject: ({ props, t, locale }) => composeConversionSubject(props, t, locale),
  exampleProps: conversionMailExample,
  render: ({ requestData, logger }) =>
    renderForUser(ConversionKind.SUBSCRIPTION_NEW, requestData.userId, logger),
};

export const creditPackOpsEmailTemplate: EmailTemplateDefinition<
  ConversionMailProps,
  typeof scopedTranslation,
  ConversionMailRequest,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation,
  meta: opsMeta(
    "credits-credit-pack-admin",
    "template.pack.name",
    "template.pack.description",
    "subject.pack",
  ),
  schema: conversionMailPropsSchema,
  component: ConversionAdminMail,
  subject: ({ props, t, locale }) => composeConversionSubject(props, t, locale),
  exampleProps: {
    ...conversionMailExample,
    kind: ConversionKind.PACK,
    offer: "5,000 credits",
    amount: "$10.00",
    purchases: "1 before this one",
    revenue: "$18.00",
    balance: "5,640",
  },
  render: ({ requestData, logger }) =>
    renderForUser(ConversionKind.PACK, requestData.userId, logger),
};
