import "server-only";

import { and, eq, inArray, isNotNull, or } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadStatus } from "next-vibe/identity/lead/enum";

import { lifecycleSends } from "@/leads/lifecycle/db";
import { outreachContacts } from "@/leads/outreach/db";
import { OutreachContactStatus } from "@/leads/outreach/enum";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { pendingSignups } from "@/user/public/signup/db";
import { caseFoldedEmailSql } from "@/user/public/signup/email-guard";
import { accountEmailChallenges } from "@/user/public/verify-email/db";

import { recipientDeliveryFailures } from "../../messages/db";
import { normalizeRecipientAddress } from "../../messages/recipient-delivery";
import { listSystemMailboxSuppressedEmails } from "./lookup";

/** Address-level signals from outside the lead and newsletter snapshots. */
export async function loadAutomatedMailSuppression(
  emails: readonly string[],
): Promise<Set<string>> {
  const blocked = new Set<string>();
  const addresses = [...new Set(emails.map(normalizeRecipientAddress))];
  for (let offset = 0; offset < addresses.length; offset += 400) {
    const batch = addresses.slice(offset, offset + 400);
    const [
      shared,
      outreach,
      signup,
      challenges,
      lifecycle,
      failures,
      lead,
      newsletter,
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
            inArray(caseFoldedEmailSql(newsletterSubscriptions.email), batch),
            inArray(newsletterSubscriptions.status, [
              NewsletterSubscriptionStatus.BOUNCED,
              NewsletterSubscriptionStatus.COMPLAINED,
              NewsletterSubscriptionStatus.UNSUBSCRIBED,
            ]),
          ),
        ),
    ]);
    for (const email of shared) {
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
