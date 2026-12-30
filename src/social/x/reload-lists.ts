/**
 * Reload the lists after something was saved, sent or deleted. They come
 * from our own tables, so this costs nothing at X. Client-safe.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

export async function reloadXLists(logger: EndpointLogger): Promise<void> {
  const [{ apiClient }, posts, replies] = await Promise.all([
    import("next-vibe/unified-ui/hooks/store"),
    import("./posts/definition"),
    import("./replies/definition"),
  ]);
  await apiClient.refetchEndpointVariants(posts.default.GET, logger);
  await apiClient.refetchEndpointVariants(replies.default.GET, logger);
}
