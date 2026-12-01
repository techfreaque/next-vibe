import { createRequire } from "node:module";

import { describe, expect, it } from "bun:test";

import { IOREDIS_WARM_STEPS } from "./proxy";

describe("IOREDIS_WARM_STEPS", () => {
  it("every warm-up path exists in the installed ioredis", () => {
    const resolveAppModule = createRequire(import.meta.url);
    const resolveRedisDependency = createRequire(
      resolveAppModule.resolve("ioredis"),
    );
    const missing = IOREDIS_WARM_STEPS.filter((step) => {
      try {
        resolveRedisDependency.resolve(step);
        return false;
      } catch {
        return true;
      }
    });
    expect(missing).toEqual([]);
  });

  it("loads the sampled dependencies before their parent modules", () => {
    expect(IOREDIS_WARM_STEPS.indexOf("@ioredis/commands/built/commands.json"))
      .toBeLessThan(IOREDIS_WARM_STEPS.indexOf("@ioredis/commands"));
    expect(IOREDIS_WARM_STEPS.indexOf("@ioredis/commands"))
      .toBeLessThan(IOREDIS_WARM_STEPS.indexOf("ioredis/built/Command.js"));
    expect(IOREDIS_WARM_STEPS.indexOf("ioredis/built/resp/decoder.js"))
      .toBeLessThan(IOREDIS_WARM_STEPS.indexOf("ioredis/built/DataHandler.js"));
  });
});
