import "server-only";

import { randomUUID } from "node:crypto";

import { and, asc, eq, inArray, isNull, lt, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withRunLock } from "next-vibe/database/run-lock";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { automatedSignupsSql } from "@/leads/analytics/automated-signups-sql";
import {
  campaignSchedulerService,
  normalizeEmail,
} from "@/leads/campaigns/emails/services/scheduler";
import { recipientDeliveryFailures } from "@/messenger/messages/db";

import { newsletterSubscriptions, platformNewsletterSubscription } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import type { ConfirmSignupsInput, ConfirmSignupsOutput } from "./definition";
import { scopedTranslation } from "./i18n";

/**
 * Starts the `source` a run writes, so the row names its consent: the box at
 * signup plus the code mail that said it confirms the newsletter too.
 * `subscription_date` keeps the time of the consent, `confirmed_at` the run.
 */
const RUN_PREFIX = "signup-checkbox:";
const BATCH = 250;
const PAUSE_MS = 500;
const LOCK_KEY = "newsletter-confirm-signups";

const pause = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, PAUSE_MS);
  });

async function inBatches(
  ids: string[],
  write: (batch: string[]) => Promise<number>,
): Promise<number> {
  let changed = 0;
  for (let offset = 0; offset < ids.length; offset += BATCH) {
    if (offset > 0) {
      await pause();
    }
    changed += await write(ids.slice(offset, offset + BATCH));
  }
  return changed;
}

/** Ticked at signup, address confirmed, newsletter never confirmed. */
async function findWaiting(): Promise<{
  ids: string[];
  held: Omit<ConfirmSignupsOutput, "preview" | "run" | "found" | "changed">;
}> {
  const rows = await db
    .select({
      id: newsletterSubscriptions.id,
      email: newsletterSubscriptions.email,
      userId: users.id,
      accountEmail: users.email,
      banned: users.isBanned,
      signedUpAt: users.createdAt,
    })
    .from(newsletterSubscriptions)
    .innerJoin(users, eq(users.id, newsletterSubscriptions.userId))
    .where(
      and(
        platformNewsletterSubscription,
        eq(
          newsletterSubscriptions.status,
          NewsletterSubscriptionStatus.SUBSCRIBED,
        ),
        eq(newsletterSubscriptions.marketingConsent, true),
        isNull(newsletterSubscriptions.confirmedAt),
        eq(users.emailVerified, true),
        eq(users.marketingConsent, true),
        // Later ones come from a form inside the app, not from the signup box.
        lt(
          newsletterSubscriptions.createdAt,
          sql`${users.createdAt} + interval '2 minutes'`,
        ),
      ),
    )
    .orderBy(asc(users.createdAt), asc(newsletterSubscriptions.id));
  const held = {
    heldWave: 0,
    heldBanned: 0,
    heldSuppressed: 0,
    heldUndeliverable: 0,
    heldOtherAddress: 0,
  };
  const first = rows.at(0);
  if (!first) {
    return { ids: [], held };
  }
  const [waves, suppressed, undeliverable] = await Promise.all([
    db.execute<{ user_id: string }>(
      sql.raw(
        automatedSignupsSql(
          `timestamp '${first.signedUpAt.toISOString()}'`,
          `timestamp '${new Date().toISOString()}'`,
        ),
      ),
    ),
    campaignSchedulerService.getSuppressedEmails(),
    db
      .select({ email: recipientDeliveryFailures.email })
      .from(recipientDeliveryFailures),
  ]);
  const inWave = new Set(waves.rows.map((row) => row.user_id));
  const failed = new Set(undeliverable.map((row) => row.email));
  const ids: string[] = [];
  for (const row of rows) {
    const address = normalizeEmail(row.email);
    const reason = inWave.has(row.userId)
      ? "heldWave"
      : row.banned
        ? "heldBanned"
        : suppressed.has(address)
          ? "heldSuppressed"
          : failed.has(address)
            ? "heldUndeliverable"
            : address !== normalizeEmail(row.accountEmail)
              ? "heldOtherAddress"
              : null;
    if (reason) {
      held[reason] += 1;
    } else {
      ids.push(row.id);
    }
  }
  return { ids, held };
}

async function confirmWaiting(
  data: ConfirmSignupsInput,
): Promise<ConfirmSignupsOutput> {
  const { ids, held } = await findWaiting();
  const found = { ...held, found: ids.length };
  if (data.dryRun) {
    return { ...found, preview: true, run: null, changed: 0 };
  }
  const now = new Date();
  const run = `${RUN_PREFIX}${now.toISOString().slice(0, 10)}:${randomUUID().slice(0, 8)}`;
  const changed = await inBatches(ids.slice(0, data.limit), async (batch) => {
    const rows = await db
      .update(newsletterSubscriptions)
      .set({ confirmedAt: now, source: run, updatedAt: now })
      .where(
        and(
          inArray(newsletterSubscriptions.id, batch),
          // Somebody may have clicked or left since the list was read.
          eq(
            newsletterSubscriptions.status,
            NewsletterSubscriptionStatus.SUBSCRIBED,
          ),
          isNull(newsletterSubscriptions.confirmedAt),
        ),
      )
      .returning({ id: newsletterSubscriptions.id });
    return rows.length;
  });
  return { ...found, preview: false, run, changed };
}

/** Back to waiting, except for who left the newsletter since. */
async function undoRun(
  run: string,
  dryRun: boolean,
): Promise<ConfirmSignupsOutput> {
  const ofRun = and(
    eq(newsletterSubscriptions.source, run),
    eq(newsletterSubscriptions.status, NewsletterSubscriptionStatus.SUBSCRIBED),
  );
  const rows = await db
    .select({ id: newsletterSubscriptions.id })
    .from(newsletterSubscriptions)
    .where(ofRun);
  const changed = dryRun
    ? 0
    : await inBatches(
        rows.map((row) => row.id),
        async (batch) => {
          const undone = await db
            .update(newsletterSubscriptions)
            .set({
              confirmedAt: null,
              source: "website",
              updatedAt: new Date(),
            })
            .where(and(inArray(newsletterSubscriptions.id, batch), ofRun))
            .returning({ id: newsletterSubscriptions.id });
          return undone.length;
        },
      );
  return {
    preview: dryRun,
    run,
    found: rows.length,
    changed,
    heldWave: 0,
    heldBanned: 0,
    heldSuppressed: 0,
    heldUndeliverable: 0,
    heldOtherAddress: 0,
  };
}

/**
 * The credits need no step here: the next balance read of each account finds
 * the confirmation and applies the normal rules (credits/free-allowance.ts).
 */
export async function confirmSignups(
  data: ConfirmSignupsInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<ConfirmSignupsOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    const result = await withRunLock(LOCK_KEY, async () =>
      data.undoRun
        ? await undoRun(data.undoRun, data.dryRun)
        : await confirmWaiting(data),
    );
    if (!result) {
      return fail({
        message: t("otherRun"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (!result.preview) {
      logger.info("Newsletter confirmed for people who ticked it at signup", {
        ...result,
        undone: data.undoRun !== undefined,
      });
    }
    return success(result);
  } catch (error) {
    logger.error("newsletter.confirm_signups.failed", parseError(error));
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
