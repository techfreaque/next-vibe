/** Client-reported deployment evidence for HTTP failures. */
export const PAGE_BUILD_HEADER_NAME = "x-vibe-page-build";

export function readPageBuildId(value: string | null): string | null {
  return value !== null && /^[a-z0-9_-]{1,64}$/i.test(value) ? value : null;
}

/**
 * The revision of the server that answered an API call. A page whose build
 * differs reads a response shaped by newer (or older) code: a schema mismatch
 * there is build skew, not a broken endpoint.
 */
export const SERVER_BUILD_HEADER_NAME = "x-vibe-server-build";
