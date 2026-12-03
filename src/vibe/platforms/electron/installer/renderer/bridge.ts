/**
 * Typed access to the preload bridge (`window.vibeInstaller`).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createLogger } from "next-vibe/logger/create-logger";
import type { EndpointLogger } from "next-vibe/logger/types";
import { getLocalItem, setLocalItem } from "next-vibe/ui/lib/storage";
import { z } from "zod";

import type { InstallerBridge } from "../protocol";

declare global {
  /** Defined by the installer preload script (contextBridge). */
  var vibeInstaller: InstallerBridge | undefined;
}

export function getBridge(): InstallerBridge | null {
  return globalThis.vibeInstaller ?? null;
}

/** Console logger for the renderer (no server to report to). */
export const rendererLogger: EndpointLogger = createLogger(false, "en-US");

export interface LanguageOption {
  locale: CountryLanguage;
  /** Endonym, shown as-is in every UI language. */
  name: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { locale: "en-US", name: "English" },
  { locale: "de-DE", name: "Deutsch" },
  { locale: "pl-PL", name: "Polski" },
  { locale: "es-ES", name: "Español" },
  { locale: "fr-FR", name: "Français" },
  { locale: "it-IT", name: "Italiano" },
  { locale: "sk-SK", name: "Slovenčina" },
  { locale: "hi-IN", name: "हिन्दी" },
  { locale: "pt-BR", name: "Português" },
  { locale: "id-ID", name: "Bahasa Indonesia" },
];

/** Maps the OS locale ("de", "pt-BR", "hi-IN") onto a supported UI locale. */
export function matchLocale(osLocale: string): CountryLanguage {
  const lang = osLocale.toLowerCase().split(/[-_]/)[0] ?? "en";
  const match = LANGUAGE_OPTIONS.find((option) =>
    option.locale.startsWith(`${lang}-`),
  );
  return match?.locale ?? "en-US";
}

const STORAGE_KEY = "vibe-installer-prefs";

const prefsSchema = z.object({
  locale: z.string().nullable().optional(),
  dark: z.boolean().nullable().optional(),
});

export interface StoredPrefs {
  locale: CountryLanguage | null;
  dark: boolean | null;
}

export function loadPrefs(): StoredPrefs {
  try {
    const raw = getLocalItem(STORAGE_KEY, rendererLogger);
    if (!raw) {
      return { locale: null, dark: null };
    }
    const parsed = prefsSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return { locale: null, dark: null };
    }
    const locale =
      LANGUAGE_OPTIONS.find((option) => option.locale === parsed.data.locale)
        ?.locale ?? null;
    return { locale, dark: parsed.data.dark ?? null };
  } catch {
    return { locale: null, dark: null };
  }
}

export function savePrefs(prefs: StoredPrefs): void {
  setLocalItem(STORAGE_KEY, JSON.stringify(prefs), rendererLogger);
}
