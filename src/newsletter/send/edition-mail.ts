import "server-only";

import {
  and,
  count,
  eq,
  gt,
  inArray,
  isNotNull,
  like,
  min,
  ne,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { emailSendLog } from "next-vibe/identity/lead/db";
import { EmailJourneyVariant } from "next-vibe/identity/lead/enum";

import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";

import { newsletterSubscriptions, platformNewsletterSubscription } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";

/** One send per address and newsletter: the scope of its claims. */
export const newsletterClaimScope = (editionId: string): string =>
  `${EmailJourneyVariant.NEWSLETTER_NOV_2026}:${editionId}`;

/** Names the mails of one newsletter in the `emails` ledger. */
export const newsletterMailTemplate = (editionId: string): string =>
  `newsletter:${editionId}`;

export interface EditionState {
  startedAt: Date | null;
  sent: number;
  bounced: number;
  complained: number;
}

export async function loadEditionState(
  editionId: string,
): Promise<EditionState> {
  const ours = eq(emailSendLog.journeyVariant, newsletterClaimScope(editionId));
  const [[claims], [bounces], [complaints]] = await Promise.all([
    db
      .select({
        startedAt: min(emailSendLog.claimedAt),
        sent: sql<number>`count(*) filter (where ${emailSendLog.status} = ${MessageStatus.SENT})::int`,
      })
      .from(emailSendLog)
      .where(ours),
    db
      .select({ count: count() })
      .from(emails)
      .where(
        and(
          eq(emails.templateId, newsletterMailTemplate(editionId)),
          isNotNull(emails.bouncedAt),
        ),
      ),
    db
      .select({ count: count() })
      .from(newsletterSubscriptions)
      .where(
        and(
          platformNewsletterSubscription,
          eq(
            newsletterSubscriptions.status,
            NewsletterSubscriptionStatus.COMPLAINED,
          ),
          inArray(
            sql`lower(btrim(${newsletterSubscriptions.email}))`,
            db
              .select({ email: emailSendLog.email })
              .from(emailSendLog)
              .where(ours),
          ),
        ),
      ),
  ]);
  return {
    startedAt: claims?.startedAt ?? null,
    sent: claims?.sent ?? 0,
    bounced: bounces?.count ?? 0,
    complained: complaints?.count ?? 0,
  };
}

/** When the mails of all newsletters since `since` left. A refused mail is none. */
export async function loadNewsletterSendTimes(since: Date): Promise<Date[]> {
  const rows = await db
    .select({ claimedAt: emailSendLog.claimedAt })
    .from(emailSendLog)
    .where(
      and(
        like(emailSendLog.journeyVariant, newsletterClaimScope("%")),
        gt(emailSendLog.claimedAt, since),
        ne(emailSendLog.status, MessageStatus.FAILED),
      ),
    );
  return rows.map(({ claimedAt }) => claimedAt);
}
