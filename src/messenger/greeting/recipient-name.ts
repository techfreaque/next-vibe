/**
 * Who reads this mail: the name we hold for an address. Account first
 * (private, then public name), then the newsletter subscription, then the lead.
 */

import "server-only";

import { and, inArray, isNotNull } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "@/newsletter/db";

import {
  fillMailGreeting,
  hasMailGreeting,
  type RecipientNames,
} from "./greeting";
import { fullName } from "./person-name";

export async function loadRecipientNames(
  email: string,
): Promise<RecipientNames> {
  const spellings = [...new Set([email, email.trim().toLowerCase()])];
  const [account] = await db
    .select({
      privateName: users.privateName,
      publicName: users.publicName,
    })
    .from(users)
    .where(inArray(users.email, spellings))
    .limit(1);
  const accountName =
    fullName(account?.privateName) ?? fullName(account?.publicName);
  if (accountName) {
    return { account: accountName, other: null };
  }
  const [subscription] = await db
    .select({ name: newsletterSubscriptions.name })
    .from(newsletterSubscriptions)
    .where(
      and(
        inArray(newsletterSubscriptions.email, spellings),
        platformNewsletterSubscription,
        isNotNull(newsletterSubscriptions.name),
      ),
    )
    .limit(1);
  const subscriptionName = fullName(subscription?.name);
  if (subscriptionName) {
    return { account: null, other: subscriptionName };
  }
  const [lead] = await db
    .select({ name: leads.contactName })
    .from(leads)
    .where(inArray(leads.email, spellings))
    .limit(1);
  return { account: null, other: fullName(lead?.name) };
}

/** A mail with a marked greeting gets its reader's name. It goes out either way. */
export async function greetRecipient<
  TMail extends { to: string; html: string; text?: string },
>(mail: TMail, logger: EndpointLogger): Promise<TMail> {
  if (!hasMailGreeting(mail.html)) {
    return mail;
  }
  try {
    return fillMailGreeting(mail, await loadRecipientNames(mail.to));
  } catch (error) {
    logger.error("mail.greeting.name_lookup_failed", parseError(error));
    return mail;
  }
}
