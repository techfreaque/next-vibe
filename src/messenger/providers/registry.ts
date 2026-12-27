/**
 * Messenger Provider Registry
 * Returns the correct MessengerProvider instance for a given channel/account.
 * This is the single entry point for the rest of the system to get a provider.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import { messengerAccounts } from "../accounts/db";
import {
  MessageChannel,
  MessengerProvider as MessengerProviderEnum,
} from "../accounts/enum";
import { scopedTranslation as providerScopedTranslation } from "../i18n";
import { ResendMessengerProvider } from "./email/resend";
import { SmtpMessengerProvider } from "./email/smtp";
import type { MessengerProvider } from "./provider";
import { SmsMessengerProvider } from "./sms/twilio";
import { TelegramMessengerProvider } from "./telegram/telegram-bot";
import { WhatsAppMessengerProvider } from "./whatsapp/whatsapp-business";

/**
 * Get provider for a given messenger_accounts row ID (unified accounts table).
 */
export async function getProviderByMessengerAccountId(
  accountId: string,
  locale: CountryLanguage = defaultLocale,
): Promise<ResponseType<MessengerProvider>> {
  const { t } = providerScopedTranslation.scopedT(locale);
  const [account] = await db
    .select({
      channel: messengerAccounts.channel,
      provider: messengerAccounts.provider,
    })
    .from(messengerAccounts)
    .where(eq(messengerAccounts.id, accountId))
    .limit(1);

  if (!account) {
    return fail({
      message: t("providers.errors.accountNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  return {
    success: true,
    data: resolveProviderFromAccount(
      account.channel,
      account.provider,
      accountId,
    ),
  };
}

/**
 * Resolve a provider from channel + provider enum values + account ID.
 */
function resolveProviderFromAccount(
  channel: string,
  provider: string,
  accountId: string,
): MessengerProvider {
  if (channel === MessageChannel.EMAIL) {
    if (provider === MessengerProviderEnum.RESEND) {
      return new ResendMessengerProvider(accountId);
    }
    return new SmtpMessengerProvider(accountId);
  }

  if (channel === MessageChannel.WHATSAPP) {
    return new WhatsAppMessengerProvider(accountId);
  }

  if (channel === MessageChannel.TELEGRAM) {
    return new TelegramMessengerProvider(accountId);
  }

  // SMS (TWILIO / AWS_SNS / MESSAGEBIRD / HTTP)
  return new SmsMessengerProvider(accountId);
}
