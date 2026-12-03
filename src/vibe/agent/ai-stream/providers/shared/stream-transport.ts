import "server-only";

import { z } from "zod";

import type { TurnTiming } from "../../repository/core/turn-timing";

const streamingRequest = z.looseObject({ stream: z.literal(true) });

/**
 * A quiet chat connection can still be healthy. Leave its lifetime to the
 * transport, provider events and the run's abort signal. Keep Bun's ordinary
 * idle deadline for catalog, polling and other non-streaming requests.
 */
export function waitForProviderStream(
  fetchImpl: typeof globalThis.fetch,
  timing?: TurnTiming,
): typeof globalThis.fetch {
  return Object.assign(
    (
      input: RequestInfo | URL,
      init?: BunFetchRequestInit,
    ): Promise<Response> => {
      if (
        init?.method?.toUpperCase() !== "POST" ||
        typeof init.body !== "string"
      ) {
        return fetchImpl(input, init);
      }
      let isStream: boolean;
      try {
        isStream = streamingRequest.safeParse(JSON.parse(init.body)).success;
      } catch {
        return fetchImpl(input, init);
      }
      if (!isStream) {
        return fetchImpl(input, init);
      }
      const attempt = timing?.startAttempt();
      const response = fetchImpl(input, { ...init, timeout: false });
      if (!attempt) {
        return response;
      }
      return response.then(
        (received) => {
          attempt.headers();
          if (!received.body) {
            attempt.end();
            return received;
          }
          const reader = received.body.getReader();
          const body = new ReadableStream<Uint8Array>(
            {
              async pull(controller): Promise<void> {
                try {
                  const { done, value } = await reader.read();
                  if (done) {
                    attempt.end();
                    controller.close();
                  } else {
                    if (value.byteLength > 0) {
                      attempt.firstByte();
                    }
                    controller.enqueue(value);
                  }
                } catch (error) {
                  attempt.end();
                  controller.error(error);
                }
              },
              async cancel(reason): Promise<void> {
                attempt.end();
                await reader.cancel(reason);
              },
            },
            { highWaterMark: 0 },
          );
          const observed = new Response(body, received);
          Object.defineProperties(observed, {
            url: { value: received.url },
            redirected: { value: received.redirected },
            type: { value: received.type },
          });
          return observed;
        },
        (error: Error) => {
          attempt.end();
          return Promise.reject(error);
        },
      );
    },
    { preconnect: fetchImpl.preconnect },
  );
}
