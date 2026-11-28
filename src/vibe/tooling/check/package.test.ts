import { expect, test } from "bun:test";

const packageDir = process.env.CHECKER_PACKAGE_DIR;

test.skipIf(!packageDir)(
  "packed checker runs in an empty npm project",
  async () => {
    const result = Bun.spawn(
      [
        "bash",
        "scripts/checker-package-smoke.sh",
        packageDir ?? ".dist/checker",
      ],
      { stdout: "inherit", stderr: "inherit" },
    );
    expect(await result.exited).toBe(0);
  },
  180_000,
);
