/**
 * Path parameters (`[threadId]` segments) a subscription is missing. A channel
 * built without them names no resource, so the server can only deny it (prod
 * f97c9ae8: a guest page subscribed `chat/threads/[threadId]/messages` with
 * neither thread id nor root folder, 6x 11-30..12-09).
 */
export function missingSubscriptionPathParams(
  path: readonly string[],
  params: { readonly [K in string]: string },
): string[] {
  return path
    .filter((segment) => /^\[[^\]]+\]$/.test(segment))
    .map((segment) => segment.slice(1, -1))
    .filter((name) => {
      const value = Object.hasOwn(params, name) ? params[name] : undefined;
      return typeof value !== "string" || value.length === 0;
    });
}
