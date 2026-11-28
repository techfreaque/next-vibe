import { afterEach, describe, expect, it } from "bun:test";

import {
  type ClientLocaleEntry,
  isClientLanguageLoaded,
  loadClientLanguage,
  setActiveClientLanguage,
} from "./client-language-switch";
import type { CountryLanguage } from "./config";
import { createScopedTranslation } from "./scoped-translation";

const en = { greeting: "Hello", nested: { title: "Settings" } };
const de = { greeting: "Hallo", nested: { title: "Einstellungen" } };

interface TestScope {
  scopedT: (locale: CountryLanguage) => {
    t: (key: "greeting" | "nested.title") => string;
  };
}

/** A scope as the browser loader emits it: holder + registry entry. */
function browserScope(options: { fail?: boolean } = {}): {
  entry: ClientLocaleEntry;
  scope: TestScope;
  loads: () => number;
} {
  let loads = 0;
  const entry: ClientLocaleEntry = {
    language: "de",
    value: undefined,
    load: async () => {
      loads++;
      if (options.fail) {
        return Promise.reject(new Error("chunk failed"));
      }
      return { translations: de };
    },
  };
  (globalThis.__vibeI18nRegistry ??= []).push(entry);
  const scope = createScopedTranslation({
    en,
    de: () => entry.value ?? {},
    pl: () => ({}),
    fr: () => ({}),
  });
  return { entry, scope, loads: () => loads };
}

afterEach(() => {
  globalThis.__vibeI18nRegistry = undefined;
  globalThis.__vibeI18nActiveLang = undefined;
});

describe("client-language-switch", () => {
  it("treats every language as loaded without a browser registry", async () => {
    expect(isClientLanguageLoaded("de")).toBe(true);
    expect(await loadClientLanguage("de")).toBe(true);
    setActiveClientLanguage("de");
    expect(globalThis.__vibeI18nActiveLang).toBeUndefined();
  });

  it("loads a language for evaluated scopes and translates after the switch", async () => {
    const { scope, loads } = browserScope();
    const { t } = scope.scopedT("de-DE");

    // Not loaded yet: English fallback, and the empty placeholder is not cached
    expect(t("greeting")).toBe("Hello");
    expect(isClientLanguageLoaded("de")).toBe(false);

    expect(await loadClientLanguage("de")).toBe(true);
    expect(isClientLanguageLoaded("de")).toBe(true);
    expect(t("greeting")).toBe("Hallo");
    expect(scope.scopedT("de-AT").t("nested.title")).toBe("Einstellungen");

    // Already loaded: no second fetch
    expect(await loadClientLanguage("de")).toBe(true);
    expect(loads()).toBe(1);
  });

  it("shares one fetch between concurrent loads", async () => {
    const { loads } = browserScope();
    const [first, second] = await Promise.all([
      loadClientLanguage("de"),
      loadClientLanguage("de"),
    ]);
    expect(first).toBe(true);
    expect(second).toBe(true);
    expect(loads()).toBe(1);
  });

  it("reports a failed chunk so the caller can fall back to a reload", async () => {
    browserScope({ fail: true });
    const { scope } = browserScope();
    expect(await loadClientLanguage("de")).toBe(false);
    expect(isClientLanguageLoaded("de")).toBe(false);
    // Scopes that did load keep their dictionary
    expect(scope.scopedT("de-DE").t("greeting")).toBe("Hallo");
  });

  it("marks the active language for chunks evaluated later", () => {
    browserScope();
    setActiveClientLanguage("de");
    expect(globalThis.__vibeI18nActiveLang).toBe("de");
  });
});
