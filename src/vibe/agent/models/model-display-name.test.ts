import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { chatModelOptions } from "../ai-stream/models";
import { envAvailability } from "../availability/env-availability";
import {
  allModelDefinitions,
  getModelDisplayName,
  getModelRouteLabel,
} from "./all-models";
import { scopedTranslation } from "./i18n";
import { isApiProviderAvailable } from "./models";

/** Hosts of the same model, set here: a release test has no provider keys. */
const availability = {
  ...envAvailability,
  openRouter: true,
  nanoGPT: true,
  veniceAI: true,
};

const severalHosts = chatModelOptions.filter(
  ({ name }) =>
    (allModelDefinitions
      .find((def) => def.name === name)
      ?.providers.filter((p) =>
        isApiProviderAvailable(p.apiProvider, availability),
      ).length ?? 0) > 1,
);

describe("getModelDisplayName", () => {
  it("names no host to accounts that are not admins", () => {
    for (const model of chatModelOptions) {
      expect(getModelDisplayName(model, false, availability)).toBe(
        model.name,
      );
    }
  });

  it("tells an admin the host when a model has several", () => {
    expect(severalHosts.length).toBeGreaterThan(0);
    for (const model of severalHosts) {
      expect(getModelDisplayName(model, true, availability)).toStartWith(
        `${model.name} (`,
      );
    }
  });
});

describe("getModelRouteLabel", () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const names = new Map<string, typeof chatModelOptions>();
  for (const option of chatModelOptions) {
    names.set(option.name, [...(names.get(option.name) ?? []), option]);
  }
  const twins = [...names.values()].filter((options) => options.length > 1);

  it("tells rows of one name apart without naming a provider", () => {
    expect(twins.length).toBeGreaterThan(0);
    for (const options of twins) {
      const labels = options.map((option) =>
        getModelRouteLabel(option, false, t),
      );
      expect(new Set(labels).size).toBe(options.length);
      for (const label of labels) {
        expect(label).not.toMatch(/nano|openrouter|claude/i);
      }
    }
  });
});
