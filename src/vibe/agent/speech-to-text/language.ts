import { STT_AUTO_LANGUAGE } from "./constants";

/**
 * Language hint sent to the STT provider. `undefined` = the provider detects
 * the spoken language. Never derived from the UI locale: there is no
 * Portuguese UI, so a locale fallback forced Brazilian audio to English or
 * Spanish and came back garbled (tudosobreia.com.br review, 2026-11).
 */
export function resolveSttLanguage(
  language: string | undefined,
): string | undefined {
  if (!language || language === STT_AUTO_LANGUAGE) {
    return undefined;
  }
  return language.toLowerCase();
}
