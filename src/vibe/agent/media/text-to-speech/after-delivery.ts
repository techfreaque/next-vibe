import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import { trackPendingDbWork } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { holdInFlightRequest } from "next-vibe/platforms/web/in-flight-requests";

/**
 * Bill speech that already plays. OpenRouter reports the cost of an audio
 * reply on a receipt it writes seconds after the audio, so the listener never
 * waits for it: the credit hold stays until `bill` ends. A deploy drain waits
 * for the request that started it, and a closing CLI process for the write.
 */
export function billAfterDelivery(
  bill: () => Promise<void>,
  logger: EndpointLogger,
): void {
  const endRequest = holdInFlightRequest();
  const run = async (): Promise<void> => {
    try {
      await bill();
    } catch (error) {
      logger.error("[TTS] Delivered speech could not be billed", {
        error: parseError(error).message,
      });
    } finally {
      endRequest();
    }
  };
  trackPendingDbWork(run());
}
