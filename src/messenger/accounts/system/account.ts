import "server-only";

import { CountriesArr, LanguagesArr } from "next-vibe/core/i18n/core/config";

import type { messengerAccounts } from "../db";
import {
  CampaignType,
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "../enum";

/** The account of the app itself. Seeds and the mail setup find it by name. */
export const SYSTEM_MAIL_ACCOUNT_NAME = "System Email";

/** Mails an hour a mail server takes from one login unless an account says otherwise. */
export const SMTP_RATE_LIMIT_PER_HOUR = 500;

export interface SystemMailLogin {
  smtpHost: string;
  smtpPort: number;
  smtpSecurityType: (typeof messengerAccounts.$inferInsert)["smtpSecurityType"];
  smtpUsername: string;
  smtpPassword: string;
  smtpFromEmail: string;
  smtpFromName: string;
}

export function systemMailAccount(
  login: SystemMailLogin,
): typeof messengerAccounts.$inferInsert {
  return {
    name: SYSTEM_MAIL_ACCOUNT_NAME,
    description: "System emails: notifications, password resets, transactional",
    channel: MessageChannel.EMAIL,
    provider: MessengerProvider.SMTP,
    ...login,
    smtpConnectionTimeout: 30000,
    smtpMaxConnections: 5,
    smtpRateLimitPerHour: SMTP_RATE_LIMIT_PER_HOUR,
    status: MessengerAccountStatus.ACTIVE,
    isDefault: false,
    priority: 90,
    consecutiveFailures: 0,
    messagesSentToday: 0,
    messagesSentTotal: 0,
    campaignTypes: [
      CampaignType.SYSTEM,
      CampaignType.TRANSACTIONAL,
      CampaignType.NOTIFICATION,
    ],
    emailJourneyVariants: [],
    emailCampaignStages: [],
    countries: [...CountriesArr],
    languages: [...LanguagesArr],
    isExactMatch: false,
    weight: 90,
    isFailover: false,
    failoverPriority: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
