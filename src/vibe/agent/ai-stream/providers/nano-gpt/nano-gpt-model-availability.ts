import "server-only";

import { safeParseJSON } from "@ai-sdk/provider-utils";
import { z } from "zod";

import { ApiProvider } from "../../../models/models";
import {
  activeProviderModelHold,
  clearProviderModelHold,
  PROVIDER_MODEL_REPROBE_MS,
  type ProviderModelHold,
  recordProviderModelHold,
} from "../routing/route-stall-breaker";

export const NANO_GPT_CHAT_CATALOG_URL =
  "https://nano-gpt.com/api/v1/models?detailed=true";

const catalogSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      available: z.boolean().optional().catch(undefined),
      status: z.string().optional().catch(undefined),
      unavailable_reason: z.string().optional().catch(undefined),
    }),
  ),
});

const teePausedCode = "tee_verification_unavailable";
const catalogHolds = new Map<string, ProviderModelHold>();
let refreshInProgress = false;
let nextRefreshAt = 0;

/** Reflect the vendor's explicit catalog decision before a completion is sent. */
export function updateNanoGptCatalogModelHolds(
  catalog: z.infer<typeof catalogSchema>,
  now: number,
): void {
  for (const model of catalog.data) {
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

/** Revalidate in the background so model selection never waits on the catalog. */
export async function refreshNanoGptCatalogModelHolds(): Promise<void> {
  const now = Date.now();
  if (refreshInProgress || now < nextRefreshAt) {
    return;
  }
  refreshInProgress = true;
  nextRefreshAt = now + PROVIDER_MODEL_REPROBE_MS;
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(NANO_GPT_CHAT_CATALOG_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      await response.body?.cancel();
      return;
    }
    const catalog = await safeParseJSON({
      text: await response.text(),
      schema: catalogSchema,
    });
    if (catalog.success) {
      updateNanoGptCatalogModelHolds(catalog.value, Date.now());
    }
  } catch {
    // The existing completion-time model hold still applies if the public
    // pricing catalog cannot be refreshed.
  } finally {
    refreshInProgress = false;
  }
}
