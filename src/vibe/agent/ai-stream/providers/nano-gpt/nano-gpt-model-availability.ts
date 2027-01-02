import "server-only";

import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import { chatModelDefinitions } from "../../models-definitions";
import { unrefTimer } from "../../repository/messages/incognito-delivery-store";
import {
  activeProviderModelHold,
  clearProviderModelHold,
  PROVIDER_MODEL_REPROBE_MS,
  type ProviderModelHold,
  recordProviderModelHold,
} from "../routing/route-stall-breaker";

const catalogEntrySchema = z.object({
  id: z.string(),
  available: z.boolean().optional().catch(undefined),
  status: z.string().optional().catch(undefined),
  unavailable_reason: z.string().optional().catch(undefined),
});
type CatalogEntry = z.infer<typeof catalogEntrySchema>;

/** The catalog pauses only models that run in a verified enclave. */
const enclaveModels = [
  ...new Set(
    Object.values(chatModelDefinitions).flatMap(({ providers }) =>
      providers
        .filter(
          ({ apiProvider, providerModel }) =>
            apiProvider === ApiProvider.NANO_GPT &&
            providerModel.startsWith("TEE/"),
        )
        .map(({ providerModel }) => providerModel),
    ),
  ),
];

const teePausedCode = "tee_verification_unavailable";
const catalogHolds = new Map<string, ProviderModelHold>();
let refreshInProgress = false;

declare global {
  // eslint-disable-next-line no-var
  var __vibeNanoGptCatalogWatch: ReturnType<typeof setInterval> | undefined;
}

/** Reflect the vendor's explicit catalog decision before a completion is sent. */
export function updateNanoGptCatalogModelHolds(
  entries: readonly CatalogEntry[],
  now: number,
): void {
  for (const model of entries) {
    const active = activeProviderModelHold(ApiProvider.NANO_GPT, model.id, now);
    const previousCatalogHold = catalogHolds.get(model.id);
    if (
      model.available === false &&
      model.status === "paused" &&
      model.unavailable_reason === "tee_verification"
    ) {
      // A completion refusal may have its own Retry-After. The catalog must
      // never replace that independently observed hold.
      if (!active || active === previousCatalogHold) {
        const { hold } = recordProviderModelHold(
          ApiProvider.NANO_GPT,
          model.id,
          {
            code: teePausedCode,
            holdMs: PROVIDER_MODEL_REPROBE_MS,
            refusal: {
              status: 503,
              statusText: "Service Unavailable",
              contentType: "application/json",
              body: JSON.stringify({
                error: {
                  code: teePausedCode,
                  type: "service_unavailable",
                  message: teePausedCode,
                },
              }),
            },
          },
          now,
        );
        catalogHolds.set(model.id, hold);
      }
    } else if (
      previousCatalogHold &&
      model.available !== false &&
      model.status !== "paused"
    ) {
      if (active === previousCatalogHold) {
        clearProviderModelHold(ApiProvider.NANO_GPT, model.id);
      }
      catalogHolds.delete(model.id);
    }
  }
}

/** Nothing if it cannot be read: the hold of a refused completion still applies. */
async function readCatalogEntry(model: string): Promise<CatalogEntry[]> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(
      `https://nano-gpt.com/api/v1/models/${model}?detailed=true`,
      { cache: "no-store", headers: { Accept: "application/json" } },
    );
    if (!response.ok) {
      await response.body?.cancel();
      return [];
    }
    const entry = catalogEntrySchema.safeParse(await response.json());
    return entry.success ? [entry.data] : [];
  } catch {
    return [];
  }
}

/**
 * Each model is asked for by itself: the whole catalog is 1.9 MB, and parsing
 * it every five minutes held the event loop for 160 ms (j3QwAFMcZTyyNbFe).
 */
async function refreshNanoGptCatalogModelHolds(): Promise<void> {
  if (refreshInProgress) {
    return;
  }
  refreshInProgress = true;
  try {
    const entries = await Promise.all(enclaveModels.map(readCatalogEntry));
    updateNanoGptCatalogModelHolds(entries.flat(), Date.now());
  } finally {
    refreshInProgress = false;
  }
}

/**
 * Holds live in one process, and the page that shows the picker can be rendered
 * by another one than the one that takes the message. So every process reads the
 * catalog on its own clock, twice per hold: a pause the vendor still lists never
 * lapses, and all processes agree on it. Nothing waits for the read.
 */
export function watchNanoGptCatalogModelHolds(): void {
  if (globalThis.__vibeNanoGptCatalogWatch) {
    return;
  }
  const timer = setInterval(() => {
    void refreshNanoGptCatalogModelHolds();
  }, PROVIDER_MODEL_REPROBE_MS / 2);
  unrefTimer(timer);
  globalThis.__vibeNanoGptCatalogWatch = timer;
  void refreshNanoGptCatalogModelHolds();
}
