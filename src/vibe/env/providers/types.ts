/**
 * Provider metadata on env fields: which AI, media and search keys the setup
 * flows (the desktop installer, the /setup page) offer. Declared once on the
 * env definition, carried into the generated env-keys registry.
 * Client-safe: no server imports.
 */

export const PROVIDER_GROUPS = [
  "chat",
  "uncensored",
  "media",
  "search",
] as const;

export type ProviderGroup = (typeof PROVIDER_GROUPS)[number];

/** How the key is sent on the check request. */
export type ProviderKeyAuth = "bearer" | "token" | "x-api-key";

/**
 * A free request that proves a key works: 2xx means valid, 401 or 403 means
 * the provider rejected it, anything else means it could not be checked.
 */
export interface ProviderKeyCheck {
  url: string;
  method: "GET" | "POST";
  auth: ProviderKeyAuth;
}

/** Set on an env field to list it as a provider key. */
export interface EnvProviderMeta {
  /** Brand name, shown as is in every locale. */
  name: string;
  group: ProviderGroup;
  /** Where to create a key. Defaults to the first URL in the field comment. */
  keyUrl?: string;
  check?: ProviderKeyCheck;
}
