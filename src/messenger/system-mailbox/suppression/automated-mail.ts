import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { and, eq, inArray, isNotNull, or } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadStatus } from "next-vibe/identity/lead/enum";

import { waveMemberEmails } from "@/credits/anti-farming/signup-waves/members";
import { lifecycleSends } from "@/leads/lifecycle/db";
import { outreachContacts } from "@/leads/outreach/db";
import { OutreachContactStatus } from "@/leads/outreach/enum";
import {
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { pendingSignups } from "@/user/public/signup/db";
import { caseFoldedEmailSql } from "@/user/public/signup/email-guard";
import { accountEmailChallenges } from "@/user/public/verify-email/db";

import { recipientDeliveryFailures } from "../../messages/db";
import { normalizeRecipientAddress } from "../../messages/recipient-delivery";
import { listSystemMailboxSuppressedEmails } from "./lookup";

const NORMALIZE_YIELD_INTERVAL = 500;
const SUPPRESSION_BATCH_SIZE = 100;

/** Address-level signals from outside the lead and newsletter snapshots. */
export async function loadAutomatedMailSuppression(
  emails: readonly string[],
): Promise<Set<string>> {
  const blocked = new Set<string>();
  const uniqueAddresses = new Set<string>();
  for (let i = 0; i < emails.length; i++) {
    if (i > 0 && i % NORMALIZE_YIELD_INTERVAL === 0) {
      await yieldToEventLoop();
    }
    const email = emails[i];
    if (email !== undefined) {
      uniqueAddresses.add(normalizeRecipientAddress(email));
    }
  }
  const addresses = [...uniqueAddresses];
  for (
    let offset = 0;
    offset < addresses.length;
    offset += SUPPRESSION_BATCH_SIZE
  ) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = addresses.slice(offset, offset + SUPPRESSION_BATCH_SIZE);
    const [
      shared,
      outreach,
      signup,
      challenges,
      lifecycle,
      failures,
      lead,
      newsletter,
      wave,
    ] = await Promise.all([
      listSystemMailboxSuppressedEmails(batch),
      db
        .select({ email: outreachContacts.email })
        .from(outreachContacts)
        .where(
          and(
            inArray(caseFoldedEmailSql(outreachContacts.email), batch),
            inArray(outreachContacts.status, [
              OutreachContactStatus.OPT_OUT,
              OutreachContactStatus.BOUNCED,
            ]),
          ),
        ),
      db
        .select({ email: pendingSignups.email })
        .from(pendingSignups)
        .where(
          and(
            inArray(caseFoldedEmailSql(pendingSignups.email), batch),
            or(
              eq(pendingSignups.bounced, true),
              eq(pendingSignups.deliveryFailed, true),
            ),
          ),
        ),
      db
        .select({ email: accountEmailChallenges.email })
        .from(accountEmailChallenges)
        .where(
          and(
            inArray(caseFoldedEmailSql(accountEmailChallenges.email), batch),
            or(
              eq(accountEmailChallenges.bounced, true),
              eq(accountEmailChallenges.deliveryFailed, true),
            ),
          ),
        ),
      db
        .select({ email: lifecycleSends.email })
        .from(lifecycleSends)
        .where(
          and(
            inArray(caseFoldedEmailSql(lifecycleSends.email), batch),
            isNotNull(lifecycleSends.deliveryFailedAt),
          ),
        ),
      db
        .select({ email: recipientDeliveryFailures.email })
        .from(recipientDeliveryFailures)
        .where(inArray(recipientDeliveryFailures.email, batch)),
      db
        .select({ email: caseFoldedEmailSql(leads.email) })
        .from(leads)
        .where(
          and(
            inArray(caseFoldedEmailSql(leads.email), batch),
            inArray(leads.status, [
              LeadStatus.BOUNCED,
              LeadStatus.INVALID,
              LeadStatus.UNSUBSCRIBED,
            ]),
          ),
        ),
      db
        .select({ email: newsletterSubscriptions.email })
        .from(newsletterSubscriptions)
        .where(
          and(
            platformNewsletterSubscription,
            inArray(caseFoldedEmailSql(newsletterSubscriptions.email), batch),
            inArray(newsletterSubscriptions.status, [
              NewsletterSubscriptionStatus.BOUNCED,
              NewsletterSubscriptionStatus.COMPLAINED,
              NewsletterSubscriptionStatus.UNSUBSCRIBED,
            ]),
          ),
        ),
      waveMemberEmails(batch),
    ]);
    for (const email of [...shared, ...wave]) {
      blocked.add(email);
    }
    for (const row of [
      ...outreach,
      ...signup,
      ...challenges,
      ...lifecycle,
      ...failures,
      ...lead,
      ...newsletter,
    ]) {
      blocked.add(normalizeRecipientAddress(row.email));
    }
  }
  return blocked;
}
