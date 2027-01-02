import "server-only";

import { type SQL, sql } from "drizzle-orm";

import { emails } from "@/messenger/messages/db";
import { newsletterSubscriptions } from "@/newsletter/db";

// `campaign` is the name or alias of `email_campaigns` in the outer query:
// Drizzle would leave its columns unqualified and bind them to the inner table.

/** A bounce is written to the `emails` ledger only, so every figure reads it there. */
export function campaignBouncedAt(
  campaign = "email_campaigns",
): SQL<Date | null> {
  const row = sql.identifier(campaign);
  return sql<Date | null>`(
    select min(ledger.bounced_at) from ${emails} as ledger
    where ledger.lead_id = ${row}.lead_id and ledger.bounced_at is not null
      and ledger.metadata->>'campaignId' = ${row}.id::text
  )`;
}

/**
 * An unsubscribe link names the address, not the mail: it counts for the last
 * campaign mail sent to that lead before it.
 */
export function campaignUnsubscribedAt(
  campaign = "email_campaigns",
): SQL<Date | null> {
  const row = sql.identifier(campaign);
  return sql<Date | null>`(
    select min(reader.unsubscribed_date at time zone 'UTC')
    from ${emails} as ledger
    join ${newsletterSubscriptions} as reader
      on reader.company_id is null
      and reader.email in (ledger.recipient_email, lower(btrim(ledger.recipient_email)))
    where ledger.lead_id = ${row}.lead_id
      and ledger.metadata->>'campaignId' = ${row}.id::text
      and reader.unsubscribed_date at time zone 'UTC' >= ${row}.sent_at
      and not exists (
        select 1 from email_campaigns as later
        where later.lead_id = ${row}.lead_id and later.sent_at > ${row}.sent_at
          and later.sent_at <= reader.unsubscribed_date at time zone 'UTC'
      )
  )`;
}
