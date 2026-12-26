/**
 * Immediate critical alert when a provider answers 402 insufficient_quota
 * (OpenUncensored 2026-12-25 16:35-17:22 UTC: balance -$0.05, users saw errors
 * for 47 minutes while the fixed low-balance floors had fired minutes before).
 *
 * One alert per incident: the first 402 raises it, further 402s of the same
 * provider stay quiet while they keep coming. An incident ends after
 * INCIDENT_GAP_MS without a 402; the next 402 is a new state change and
 * alerts again (unique dedup key per incident, never swallowed by the dedup
 * window).
 */

import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ApiProvider } from "@/vibe/agent/models/models";

import type { FinanceSourceValue } from "./enum";
import { AlertSeverity, FinanceAlertType, FinanceSource } from "./enum";

export const INCIDENT_GAP_MS = 30 * 60 * 1000;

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

/** Last 402 seen per provider (this process). */
const lastSeen = new Map<string, number>();

/** True when this 402 starts a new incident for the provider. */
export function startsExhaustionIncident(
  provider: string,
  now: number,
): boolean {
  const previous = lastSeen.get(provider);
  lastSeen.set(provider, now);
  return previous === undefined || now - previous > INCIDENT_GAP_MS;
}

export function resetExhaustionIncidents(): void {
  lastSeen.clear();
}

export async function reportProviderCreditsExhausted(
  apiProvider: ApiProvider,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<void> {
  const source = PROVIDER_SOURCES[apiProvider];
  if (
    source === undefined ||
    !startsExhaustionIncident(source, now.getTime())
  ) {
    return;
  }
  try {
    const { FinanceRepository } = await import("./repository");
    const thresholds = await FinanceRepository.loadThresholds();
    await FinanceRepository.raiseAlerts(
      [
        {
          type: FinanceAlertType.LOW_BALANCE,
          severity: AlertSeverity.CRITICAL,
          subject: source,
          dedupKey: `low-balance:${source}:credits-exhausted:${now.toISOString()}`,
          message: `${source} answered 402 insufficient_quota: the provider balance is used up and calls to it fail. Top up now; the route is held and new turns use the model's next route.`,
          metadata: { provider: source, detectedAt: now.toISOString() },
        },
      ],
      thresholds,
      false,
      now,
      undefined,
      logger,
      defaultLocale,
    );
  } catch (error) {
    logger.error("[Finance] Provider exhaustion alert failed", {
      provider: source,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
