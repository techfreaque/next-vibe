import { describe, expect, it } from "bun:test";

import { chatModelOptions } from "../ai-stream/models";
import { envAvailability } from "../availability/env-availability";
import { allModelDefinitions, getModelDisplayName } from "./all-models";
import { isApiProviderAvailable } from "./models";

const severalHosts = chatModelOptions.filter(
  ({ name }) =>
    (allModelDefinitions
      .find((def) => def.name === name)
      ?.providers.filter((p) =>
        isApiProviderAvailable(p.apiProvider, envAvailability),
      ).length ?? 0) > 1,
);

describe("getModelDisplayName", () => {
  it("names no host to accounts that are not admins", () => {
    for (const model of chatModelOptions) {
      expect(getModelDisplayName(model, false, envAvailability)).toBe(
        model.name,
      );
    }
  });

  it("tells an admin the host when a model has several", () => {
    expect(severalHosts.length).toBeGreaterThan(0);
    for (const model of severalHosts) {
      expect(getModelDisplayName(model, true, envAvailability)).toStartWith(
        `${model.name} (`,
      );
    }
  });
});
