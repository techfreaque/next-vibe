import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";

/** What names an endpoint across two versions of its definition. */
export type EndpointIdentity = Pick<CreateApiEndpointAny, "method" | "path">;

declare global {
  /** Set by the dev client entry (tooling/builder/repository/dev-tab-updates.ts). */
  var __vibeEndpointInUse: ((endpoint: EndpointIdentity) => void) | undefined;
}

/**
 * Tell the dev client that this tab works with a definition. A tab keeps the
 * endpoint object it was given, so an edit of the definition needs a fresh page
 * here, and only here. Nothing happens in a build.
 */
export function noteEndpointInUse(
  endpoint: EndpointIdentity | null | undefined,
): void {
  if (endpoint) {
    globalThis.__vibeEndpointInUse?.(endpoint);
  }
}
