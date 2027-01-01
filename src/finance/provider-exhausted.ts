/**
 * Immediate critical alert when a provider refuses a call because our credits
 * are used up (OpenUncensored 2026-12-25 16:35-17:22 UTC: balance -$0.05,
 * users saw errors for 47 minutes while the fixed low-balance floors had fired
 * minutes before). FinanceRepository.raiseProviderExhausted decides whether
 * the refusal starts a new outage.
 */

import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ApiProvider } from "@/vibe/agent/models/models";

import type { FinanceSourceValue } from "./enum";
import { FinanceSource } from "./enum";

const PROVIDER_SOURCES: Partial<
  Record<ApiProvider, typeof FinanceSourceValue>
> = {
  [ApiProvider.OPENROUTER]: FinanceSource.OPENROUTER,
  [ApiProvider.NANO_GPT]: FinanceSource.NANO_GPT,
  [ApiProvider.VENICE_AI]: FinanceSource.VENICE,
  [ApiProvider.UNCENSORED_AI]: FinanceSource.UNCENSORED_AI,
  [ApiProvider.GAB_AI]: FinanceSource.GAB,
  [ApiProvider.FREEDOMGPT]: FinanceSource.FREEDOM_GPT,
  [ApiProvider.MODELSLAB]: FinanceSource.MODELSLAB,
  [ApiProvider.AIMLAPI]: FinanceSource.AIMLAPI,
  [ApiProvider.OPENUNCENSORED]: FinanceSource.OPEN_UNCENSORED,
};

/** False for a provider whose balance nobody can read from outside. */
export function readsProviderBalance(apiProvider: ApiProvider): boolean {
  return PROVIDER_SOURCES[apiProvider] !== undefined;
}

/** Sources being checked right now: a burst of refusals needs one check. */
const checking = new Set<typeof FinanceSourceValue>();

export async function reportProviderCreditsExhausted(
  apiProvider: ApiProvider,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<void> {
  const source = PROVIDER_SOURCES[apiProvider];
  if (source === undefined || checking.has(source)) {
    return;
  }
  checking.add(source);
  try {
    const { FinanceRepository } = await import("./repository");
    await FinanceRepository.raiseProviderExhausted(
      source,
      now,
      logger,
      defaultLocale,
    );
  } catch (error) {
    logger.error("[Finance] Provider exhaustion alert failed", {
      provider: source,
      error: error instanceof Error ? error.message : String(error),
    });
  } finally {
    checking.delete(source);
  }
}
