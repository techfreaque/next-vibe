import { expect, it } from "bun:test";

import { warmSharp } from "./sharp-warmup";

it("loads sharp and its native libvips addon in a profiled startup phase", async () => {
  const phases: string[] = [];
  await warmSharp((phase) => {
    phases.push(phase);
    return (): void => {
      phases.push(`end:${phase}`);
    };
  });

  expect(phases).toEqual(["sharp-import", "end:sharp-import"]);

  const { default: sharp } = await import("sharp");
  expect(typeof sharp).toBe("function");
  expect(sharp.versions.vips.length).toBeGreaterThan(0);
});
