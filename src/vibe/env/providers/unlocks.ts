import { translations as providerEn } from "./i18n/en";

type UnlocksKey = keyof typeof providerEn.keys;

/** Whether `keys.<envKey>` says what this provider key is good for. */
export function isUnlocksKey(envKey: string): envKey is UnlocksKey {
  return Object.hasOwn(providerEn.keys, envKey);
}
