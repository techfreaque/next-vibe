/** Prints the way into a fresh installation where only its operator reads it. */
import "server-only";

import { coreEnv } from "../../../core/env";
import { defaultLocale } from "../../../core/i18n/core/config";
import { issueSetupCode } from "../../../identity/setup-code";
import { SETUP_CODE_FRAGMENT } from "../../../identity/setup-code-link";
import { SETUP_PATH_SEGMENT } from "../../../identity/setup-state";
import type { EndpointLogger } from "../../../logger/types";
import { scopedTranslation } from "./i18n";

export function announceSetupCode(logger: EndpointLogger): void {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const code = issueSetupCode();
  const address = `${coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "")}/${defaultLocale}/${SETUP_PATH_SEGMENT}`;
  logger.vibe(
    t("admin.log", { code, url: `${address}${SETUP_CODE_FRAGMENT}${code}` }),
  );
}

/** At each start until somebody owns the installation. */
export async function announceSetupAtStart(
  logger: EndpointLogger,
): Promise<void> {
  const { SetupStatusRepository } = await import("../setup-status");
  const { firstRun, writable } = await SetupStatusRepository.getStatus();
  if (firstRun && writable) {
    announceSetupCode(logger);
  }
}
