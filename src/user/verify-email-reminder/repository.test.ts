/**
 * The hourly reminder never picks an address with a recorded delivery
 * failure: those accounts got one "send failed" error each per run (prod
 * E9H2jzwtraWK_OBw 2026-12-19).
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

import { scopedTranslation } from "./i18n";
import { VerifyEmailReminderRepository } from "./repository";
import { HOUR_MS, reminderWindow } from "./window";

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

  it("skips an address whose mail failed to deliver", async () => {
    account = await createE2ECreditUser("verify-reminder", 0);
    const { from } = reminderWindow(new Date());
    const [row] = await db
      .update(users)
      .set({
        emailVerified: false,
        createdAt: new Date(from.getTime() + HOUR_MS / 2),
      })
      .where(eq(users.id, account.user.id))
      .returning({ email: users.email });
    email = row?.email.toLowerCase() ?? "";
    expect(email).not.toBe("");

    const run = async (): Promise<number> => {
      const result = await VerifyEmailReminderRepository.sendDueReminders(
        { batchSize: 1000, dryRun: true },
        logger,
        t,
      );
      expect(result.success).toBe(true);
      return result.success ? result.data.candidates : -1;
    };

    const due = await run();
    await db
      .insert(recipientDeliveryFailures)
      .values({ email, firstFailedAt: new Date() });
    expect(await run()).toBe(due - 1);
  }, 60_000);
});
