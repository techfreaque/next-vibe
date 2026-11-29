/**
 * Provider keys the setup flows offer, read from the generated env-keys
 * registry (each env field that declares `provider`). Nothing here is hand
 * maintained: adding `provider` to an env field lists it everywhere.
 * Client-safe.
 */

import type { EnvKeyMeta, EnvKeyName } from "@/generated/env/keys";
import { ENV_KEYS } from "@/generated/env/keys";

import type { ProviderGroup, ProviderKeyCheck } from "./types";
import { PROVIDER_GROUPS } from "./types";

export interface ProviderKey {
  envKey: EnvKeyName;
  name: string;
  group: ProviderGroup;
  keyUrl: string;
  example: string;
  check?: ProviderKeyCheck;
}

export interface ProviderKeyGroup {
  group: ProviderGroup;
  keys: readonly ProviderKey[];
}

const ALL_KEYS: readonly EnvKeyMeta[] = ENV_KEYS;
const KEY_NAMES: ReadonlySet<string> = new Set(ENV_KEYS.map((m) => m.key));

function isEnvKeyName(key: string): key is EnvKeyName {
  return KEY_NAMES.has(key);
}

export const PROVIDER_KEYS: readonly ProviderKey[] = ALL_KEYS.flatMap(
  (meta): ProviderKey[] => {
    const provider = meta.provider;
    if (!provider || !isEnvKeyName(meta.key)) {
      return [];
    }
    return [
      {
        envKey: meta.key,
        name: provider.name,
        group: provider.group,
        keyUrl: provider.keyUrl,
        example: meta.example,
        ...(provider.check ? { check: provider.check } : {}),
      },
    ];
  },
);

/** Provider keys in group order (chat, uncensored, media, search). */
export const PROVIDER_KEY_GROUPS: readonly ProviderKeyGroup[] =
  PROVIDER_GROUPS.map((group) => ({
    group,
    keys: PROVIDER_KEYS.filter((key) => key.group === group),
  })).filter((entry) => entry.keys.length > 0);

const BY_ENV_KEY = new Map(PROVIDER_KEYS.map((key) => [key.envKey, key]));

export function findProviderKey(envKey: string): ProviderKey | undefined {
  return isEnvKeyName(envKey) ? BY_ENV_KEY.get(envKey) : undefined;
}
