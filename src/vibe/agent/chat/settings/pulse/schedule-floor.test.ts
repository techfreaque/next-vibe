import { describe, expect, it } from "bun:test";

import { defaultLocale } from "../../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../../logger/server";
import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";
import { ChatSettingsRepository } from "../repository";

describe("pulse schedule floor in settings", () => {
  it("refuses new sub-hourly pulse schedules and saves hourly ones", async () => {
    const account = await createE2ECreditUser("pulse-schedule-floor", 0);
    const { user } = account;
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const save = (
      data: Parameters<typeof ChatSettingsRepository.upsertSettings>[0],
    ): ReturnType<typeof ChatSettingsRepository.upsertSettings> =>
      ChatSettingsRepository.upsertSettings(
        { turnStepLimit: undefined, ...data },
        user,
        logger,
        t,
        defaultLocale,
      );
    try {
      const everyMinute = await save({ dreamerSchedule: "* * * * *" });
      expect(everyMinute.success).toBe(false);
      expect(everyMinute.success ? "" : everyMinute.message).toContain("60");
      expect((await save({ autopilotSchedule: "*/30 * * * *" })).success).toBe(
        false,
      );
      expect((await save({ mamaSchedule: "0,15 * * * *" })).success).toBe(
        false,
      );

      expect((await save({ dreamerSchedule: "13 * * * *" })).success).toBe(
        true,
      );
      // Re-sending the saved value with another change still saves.
      expect(
        (await save({ dreamerSchedule: "13 * * * *", dreamerPrompt: null }))
          .success,
      ).toBe(true);
    } finally {
      await account.remove();
    }
  }, 30_000);
});
