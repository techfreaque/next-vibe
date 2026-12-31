import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  checkSetupCode,
  endSetupCode,
  hasSetupCode,
  issueSetupCode,
  SETUP_CODE_MAX_TRIES,
} from "./setup-code";

let root = "";
beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "setup-code-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("one-time setup code", () => {
  test("is long, typed in any form, and stored only as a hash for this user", () => {
    const code = issueSetupCode(root);
    expect(code).toMatch(/^[2-9A-HJKMNP-TV-Z]{4}(-[2-9A-HJKMNP-TV-Z]{4}){2}$/);
    expect(checkSetupCode(code, root)).toBe(true);
    expect(checkSetupCode(code.toLowerCase().replaceAll("-", " "), root)).toBe(
      true,
    );
    const folder = path.join(root, ".tmp");
    expect(readdirSync(folder)).toEqual(["setup-code"]);
    const file = path.join(folder, "setup-code");
    expect(readFileSync(file, "utf8")).not.toContain(code);
    expect(statSync(file).mode & 0o077).toBe(0);
  });

  test("nothing opens without a code, and a new start ends the old one", () => {
    expect(checkSetupCode("", root)).toBe(false);
    const first = issueSetupCode(root);
    const second = issueSetupCode(root);
    expect(checkSetupCode(first, root)).toBe(false);
    expect(checkSetupCode(second, root)).toBe(true);
  });

  test("wrong tries use it up, the right code is too late then", () => {
    const code = issueSetupCode(root);
    for (let i = 0; i < SETUP_CODE_MAX_TRIES; i++) {
      expect(hasSetupCode(root)).toBe(true);
      expect(checkSetupCode("2222-2222-2222", root)).toBe(false);
    }
    expect(hasSetupCode(root)).toBe(false);
    expect(checkSetupCode(code, root)).toBe(false);
  });

  test("ends after use", () => {
    const code = issueSetupCode(root);
    endSetupCode(root);
    expect(checkSetupCode(code, root)).toBe(false);
    expect(hasSetupCode(root)).toBe(false);
  });
});
