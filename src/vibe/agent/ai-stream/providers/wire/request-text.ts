import "server-only";

import { stripNulEscapes } from "next-vibe/database/json-text";

/**
 * NUL means nothing in a prompt, and Venice refuses the whole request for one
 * ("String must not contain null bytes"). Removed from the finished JSON, so
 * chats, /v1 clients, tools and summaries of every provider are covered. The
 * chat providers call it once more, before inline media turns the text to bytes.
 */
export function withoutNulCharacters(
  fetchImpl: typeof globalThis.fetch,
): typeof globalThis.fetch {
  return Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const body = init?.body;
      return fetchImpl(
        input,
        typeof body === "string" && body.includes(String.raw`\u0000`)
          ? { ...init, body: stripNulEscapes(body) }
          : init,
      );
    },
    { preconnect: fetchImpl.preconnect },
  );
}
