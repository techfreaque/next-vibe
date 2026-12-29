/**
 * Who the hourly reminder picks: a stopped or late run loses nobody, a stored
 * challenge ends it, and an address with a recorded delivery failure is never
 * picked (one "send failed" error each per run, prod E9H2jzwtraWK_OBw).
 */
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, describe, expect, it } from "vitest";

import { recipientDeliveryFailures } from "@/messenger/messages/db";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "@/vibe/agent/ai-stream/testing/e2e-credit-user";

import { accountEmailChallenges } from "../public/verify-email/db";
import { scopedTranslation } from "./i18n";
import { VerifyEmailReminderRepository } from "./repository";
import { HOUR_MS, reminderDueRange } from "./window";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("verify-email reminder", () => {
  let account: E2ECreditUser | undefined;
  let email = "";

  afterAll(async () => {
    if (email) {
      await db
        .delete(recipientDeliveryFailures)
        .where(eq(recipientDeliveryFailures.email, email));
    }
    await account?.remove();
  });

  const candidates = async (): Promise<number> => {
    const result = await VerifyEmailReminderRepository.sendDueReminders(
      { batchSize: 1000, dryRun: true },
      logger,
      t,
    );
    expect(result.success).toBe(true);
    return result.success ? result.data.candidates : -1;
  };
  const createdAt = async (userId: string, at: Date): Promise<void> => {
    await db
      .update(users)
      .set({ emailVerified: false, createdAt: at })
      .where(eq(users.id, userId));
  };

  it("still picks an account hours after its first due run, until a challenge is stored", async () => {
    const late = await createE2ECreditUser("verify-reminder-late", 0);
    try {
      const now = Date.now();
      await createdAt(late.user.id, new Date(now - 23 * HOUR_MS));
      const others = await candidates();
      for (const ageHours of [25, 30, 47]) {
        await createdAt(late.user.id, new Date(now - ageHours * HOUR_MS));
        expect(await candidates()).toBe(others + 1);
      }
      const [row] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, late.user.id));
      await db.insert(accountEmailChallenges).values({
        userId: late.user.id,
        email: row?.email ?? "",
        codeHash: "test",
        sentAt: new Date(),
      });
      expect(await candidates()).toBe(others);
    } finally {
      await late.remove();
    }
  }, 60_000);

  it("skips an address whose mail failed to deliver", async () => {
    account = await createE2ECreditUser("verify-reminder", 0);
    const { from } = reminderDueRange(new Date());
    await createdAt(account.user.id, new Date(from.getTime() + HOUR_MS));
    const [row] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, account.user.id));
    email = row?.email.toLowerCase() ?? "";
    expect(email).not.toBe("");

    const due = await candidates();
    await db
      .insert(recipientDeliveryFailures)
      .values({ email, firstFailedAt: new Date() });
    expect(await candidates()).toBe(due - 1);
  }, 60_000);
});
