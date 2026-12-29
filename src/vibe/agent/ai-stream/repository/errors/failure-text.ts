import "server-only";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { ApiProvider } from "../../../models/models";
import type { AiStreamT, AiStreamTranslationKey } from "../../stream/i18n";

const MAX_CAUSE_CHARS = 600;

/**
 * The text of a failed answer. Without a known cause a person's own coding
 * agent shows what it reported; a provider's raw text stays in the error log.
 */
export function failureText(
  t: AiStreamT,
  key: AiStreamTranslationKey,
  cause: string | null,
  apiProvider: ApiProvider,
): TranslatedKeyType {
  return key === "errors.streamError" &&
    cause &&
    apiProvider === ApiProvider.NATIVE_AGENT
    ? t("errors.agentStopped", { cause: cause.slice(0, MAX_CAUSE_CHARS) })
    : t(key);
}
