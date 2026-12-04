/**
 * Creator-supplied provider hosts.
 *
 * A few providers put a credential straight into the request host
 * (`https://${mappDomain}/api/...`). The creator types that value, and any
 * visitor who submits the creator's lead form makes our server call it, so it
 * must be a bare public hostname: no port, path, userinfo or query that would
 * steer the call elsewhere, and no private/loopback target.
 */

import "server-only";

import { checkPublicHttpUrl } from "next-vibe/core/utils/ssrf-guard";

/** Credential keys whose value becomes (part of) a request hostname. */
export const PROVIDER_HOST_CREDENTIAL_KEYS = [
  "emarsysSubDomain",
  "expertSenderApiDomain",
  "mappDomain",
  "salesManagoDomain",
  "shopifyDomain",
] as const;

const HOSTNAME_LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const HOSTNAME = new RegExp(
  `^${HOSTNAME_LABEL}(?:\\.${HOSTNAME_LABEL})*$`,
  "i",
);

/** True for a syntactically bare hostname (letters, digits, hyphens, dots). */
export function isBareHostname(value: string): boolean {
  return value.length <= 253 && HOSTNAME.test(value);
}

/**
 * Null when every host credential present is a bare public hostname, else the
 * key of the first one that is not.
 */
export async function findUnsafeProviderHost(
  credentials: Record<string, string>,
): Promise<string | null> {
  for (const key of PROVIDER_HOST_CREDENTIAL_KEYS) {
    const value = credentials[key];
    if (value === undefined || value === "") {
      continue;
    }
    if (!isBareHostname(value)) {
      return key;
    }
    if ((await checkPublicHttpUrl(`https://${value}/`)) !== null) {
      return key;
    }
  }
  return null;
}
