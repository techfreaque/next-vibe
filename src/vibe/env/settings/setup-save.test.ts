import { describe, expect, test } from "bun:test";

import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  DEFAULT_ADMIN_PASSWORDS,
} from "../../identity/default-admin-password";
import { getSetupPhase, SETUP_STATE } from "../../identity/setup-state";
import { resolveSetupSave } from "./setup-save";

const fresh = {
  VIBE_ADMIN_USER_EMAIL: DEFAULT_ADMIN_EMAIL,
  VIBE_ADMIN_USER_PASSWORD: DEFAULT_ADMIN_PASSWORD,
};
const configured = {
  VIBE_ADMIN_USER_EMAIL: "admin@example.com",
  VIBE_ADMIN_USER_PASSWORD: "a-different-test-password",
};

describe("saving settings during the setup", () => {
  test("never saves a shipped password", () => {
    for (const password of DEFAULT_ADMIN_PASSWORDS) {
      for (const phase of ["first-run", "in-progress", "configured"] as const) {
        expect(
          resolveSetupSave(phase, { VIBE_ADMIN_USER_PASSWORD: password }),
        ).toBe("invalid");
      }
    }
  });

  test("the administrator's login is no setup step here", () => {
    const save = { ...configured, VIBE_SETUP_STATE: SETUP_STATE.IN_PROGRESS };
    for (const phase of [
      getSetupPhase(fresh),
      "in-progress",
      getSetupPhase(configured),
      "complete",
    ] as const) {
      expect(resolveSetupSave(phase, save)).toBe("invalid");
    }
    expect(resolveSetupSave("configured", configured)).toBe("settings");
  });

  test("only a started setup can be finished", () => {
    const done = { VIBE_SETUP_STATE: SETUP_STATE.COMPLETE };
    expect(resolveSetupSave("in-progress", done)).toBe("continue");
    expect(resolveSetupSave("first-run", done)).toBe("invalid");
    expect(resolveSetupSave("configured", done)).toBe("invalid");
    expect(resolveSetupSave("complete", done)).toBe("invalid");
  });
});
