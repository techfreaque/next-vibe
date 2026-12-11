import { expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { isRendererAdmitted, markRendererAdmitted } from "./renderer-admission";

it("reports admission only between the proxy opening and the next boot", () => {
  const dir = mkdtempSync(join(tmpdir(), "renderer-admission-"));
  const file = join(dir, "nested", "renderer-admitted");
  try {
    expect(isRendererAdmitted(file)).toBe(false);
    markRendererAdmitted(true, file);
    expect(isRendererAdmitted(file)).toBe(true);
    markRendererAdmitted(false, file);
    expect(isRendererAdmitted(file)).toBe(false);
    markRendererAdmitted(false, file);
    expect(isRendererAdmitted(file)).toBe(false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
