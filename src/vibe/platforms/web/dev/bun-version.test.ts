import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "bun:test";

import { declaredBunVersion, isBunOlderThan } from "./bun-version";

describe("dev Bun version check", () => {
  it("reads the declared Bun from packageManager", () => {
    expect(declaredBunVersion('{ "packageManager": "bun@1.4.4" }')).toBe(
      "1.4.4",
    );
    expect(declaredBunVersion('{ "packageManager": "npm@10.0.0" }')).toBe(
      undefined,
    );
  });

  it("compares releases numerically", () => {
    expect(isBunOlderThan("1.3.14", "1.4.4")).toBe(true);
    expect(isBunOlderThan("1.4.4", "1.4.4")).toBe(false);
    expect(isBunOlderThan("1.10.0", "1.4.4")).toBe(false);
    expect(isBunOlderThan("1.5.0", "1.4.4")).toBe(false);
  });
});

describe("Bun pins outside package.json", () => {
  const declared = declaredBunVersion(readFileSync("package.json", "utf8"));

  // A workflow on an older Bun cannot install this bun.lock: "Generated
  // output" failed on every push from 2026-12-26 21:12 UTC.
  it("workflows read the version from package.json", () => {
    const setups = readdirSync(".github/workflows").flatMap((name) => {
      const text = readFileSync(`.github/workflows/${name}`, "utf8");
      return text
        .split("oven-sh/setup-bun@")
        .slice(1)
        .map((step) => ({
          name,
          fromFile: /^\S+\s+with:\s+bun-version-file: package\.json\b/.test(step),
        }));
    });
    expect(setups.length).toBeGreaterThan(0);
    expect(setups.filter(({ fromFile }) => !fromFile)).toEqual([]);
  });

  // A FROM line and an installer that runs before the clone cannot read it.
  it("images and installers name the declared version", () => {
    const pins = [
      ...["Dockerfile", "Dockerfile.pikapods"].flatMap((file) =>
        [...readFileSync(file, "utf8").matchAll(/oven\/bun:([\d.]+)/g)].map(
          ([, version]) => ({ file, version }),
        ),
      ),
      ...[
        { file: "scripts/install/install.sh", pin: /VIBE_BUN_VERSION:-([\d.]+)/ },
        { file: "scripts/install/install.ps1", pin: /RequiredBun = .*"([\d.]+)"/ },
      ].map(({ file, pin }) => ({
        file,
        version: pin.exec(readFileSync(file, "utf8"))?.[1],
      })),
    ];
    expect(pins).toHaveLength(5);
    expect(pins.filter(({ version }) => version !== declared)).toEqual([]);
  });
});
