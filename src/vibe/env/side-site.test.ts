import { describe, expect, it } from "bun:test";

import { chooseSite, leavesSideSite } from "./side-site";
import {
  SIDE_SITE_ENV_KEY,
  SITE_ENV_KEY,
  siteEnv,
  siteFolder,
} from "./site";

const vibe = (...args: string[]): string[] => [
  "bun",
  "vibe-runtime.ts",
  ...args,
];

describe("the site of a command", () => {
  it("takes --site, then the environment, then .env, then unbottled", () => {
    const env = { [SITE_ENV_KEY]: "two" };
    expect(
      chooseSite({ argv: vibe("dev", "--site=one"), env, home: "three" }),
    ).toEqual({ site: "one", side: true });
    expect(chooseSite({ argv: vibe("dev"), env, home: "three" })).toEqual({
      site: "two",
      side: true,
    });
    expect(chooseSite({ argv: vibe("dev"), env: {}, home: "three" })).toEqual({
      site: "three",
      side: false,
    });
    expect(chooseSite({ argv: vibe("dev"), env: {}, home: undefined })).toEqual(
      { site: "unbottled", side: false },
    );
  });

  it("is the only site of an image, which has no .env file", () => {
    const env = { [SITE_ENV_KEY]: "two" };
    expect(chooseSite({ argv: vibe("start"), env, home: undefined })).toEqual({
      site: "two",
      side: false,
    });
  });

  it("stays a side site in the processes it starts", () => {
    const env = { [SITE_ENV_KEY]: "two", [SIDE_SITE_ENV_KEY]: "two" };
    expect(chooseSite({ argv: vibe("gen"), env, home: undefined })).toEqual({
      site: "two",
      side: true,
    });
    expect(leavesSideSite(vibe("gen"), env)).toBe(false);
    expect(leavesSideSite(vibe("gen", "--site", "unbottled"), env)).toBe(true);
  });

  it("refuses an id that is no folder name", () => {
    expect(
      chooseSite({
        argv: vibe("dev", "--site=../x"),
        env: {},
        home: undefined,
      }),
    ).toHaveProperty("problem");
  });
});

describe("what a side site keeps for itself", () => {
  it("names the site to a worker, and nothing it does not have", () => {
    expect(siteEnv({ [SITE_ENV_KEY]: "one", PATH: "/bin" })).toEqual({
      [SITE_ENV_KEY]: "one",
    });
    expect(
      siteEnv({ [SITE_ENV_KEY]: "two", [SIDE_SITE_ENV_KEY]: "two" }),
    ).toEqual({ [SITE_ENV_KEY]: "two", [SIDE_SITE_ENV_KEY]: "two" });
  });

  it("has its own work folder, and the home site keeps the plain ones", () => {
    expect(siteFolder(".tmp", {})).toBe(".tmp");
    expect(siteFolder(".tmp", { [SIDE_SITE_ENV_KEY]: "two" })).toBe(
      ".tmp/sites/two",
    );
  });
});
