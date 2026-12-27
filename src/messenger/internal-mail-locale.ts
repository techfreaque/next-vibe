import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { cliEnv } from "next-vibe/platforms/cli/env";

/** Locale for automated mail addressed to the instance's operators. */
export function getInternalMailLocale(): CountryLanguage {
  return cliEnv.VIBE_CLI_LOCALE;
}
