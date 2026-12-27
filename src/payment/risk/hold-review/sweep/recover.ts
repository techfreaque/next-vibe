import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isFinanceProductionInstance } from "@/finance/env";

import { isWhopConfigured } from "../../../providers/whop/config";
import { withWhopHoldLock } from "../lock";
import { scopedTranslation } from "./i18n";
import { sweepWhopHolds } from "./repository";

let running = false;

/** Run one inventory pass on demand, with no background timer. */
export async function recoverWhopHolds(
  trigger: "startup" | "failure" | "event",
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  if (!isFinanceProductionInstance || !isWhopConfigured() || running) {
    return;
  }
  running = true;
  try {
    await withWhopHoldLock("whop-hold-recovery", async () => {
      const { t } = scopedTranslation.scopedT(locale);
      await sweepWhopHolds(
        false,
        logger,
        locale,
        t,
        new Date(),
        undefined,
        trigger === "event",
      );
    });
  } finally {
    running = false;
  }
}
