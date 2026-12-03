import "server-only";

import { z } from "zod";

const streamingRequest = z.looseObject({ stream: z.literal(true) });

/**
 * A quiet chat connection can still be healthy. Leave its lifetime to the
 * transport, provider events and the run's abort signal. Keep Bun's ordinary
 * idle deadline for catalog, polling and other non-streaming requests.
 */
export function waitForProviderStream(
  fetchImpl: typeof globalThis.fetch,
): typeof globalThis.fetch {
  return Object.assign(
    (input: RequestInfo | URL, init?: BunFetchRequestInit): Promise<Response> => {
      if (init?.method?.toUpperCase() !== "POST" || typeof init.body !== "string") {
        return fetchImpl(input, init);
      }
      let isStream: boolean;
      try {
        isStream = streamingRequest.safeParse(JSON.parse(init.body)).success;
      } catch {
        return fetchImpl(input, init);
      }
      return fetchImpl(input, isStream ? { ...init, timeout: false } : init);
    },
    { preconnect: fetchImpl.preconnect },
  );
}
