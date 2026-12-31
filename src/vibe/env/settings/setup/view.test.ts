import { describe, expect, test } from "bun:test";

import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { resolveSetupView } from "./view";

const guest = {
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
} satisfies Pick<JwtPayloadType, "isPublic" | "roles">;
const member = {
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
} satisfies Pick<JwtPayloadType, "isPublic" | "roles">;
const admin = {
  isPublic: false,
  roles: [UserPermissionRole.ADMIN],
} satisfies Pick<JwtPayloadType, "isPublic" | "roles">;

const fresh = {
  pending: true,
  firstRun: true,
  alreadySetUp: false,
  complete: false,
};
const inProgress = { ...fresh, firstRun: false };
const configured = {
  ...inProgress,
  pending: false,
  alreadySetUp: true,
};

describe("resolveSetupView", () => {
  test("asks an installation that kept the shipped password for an own one", () => {
    expect(
      resolveSetupView({
        status: { ...fresh, alreadySetUp: true },
        user: guest,
        stepCookie: "ai",
      }),
    ).toEqual({ kind: "ownPassword" });
  });

  test("a configured instance never shows setup", () => {
    expect(
      resolveSetupView({
        status: configured,
        user: guest,
        stepCookie: null,
      }),
    ).toBeNull();
    expect(
      resolveSetupView({ status: configured, user: admin, stepCookie: null }),
    ).toBeNull();
    expect(
      resolveSetupView({ status: configured, user: admin, stepCookie: "ai" }),
    ).toBeNull();
    expect(
      resolveSetupView({
        status: configured,
        user: guest,
        stepCookie: "done",
      }),
    ).toBeNull();
    expect(
      resolveSetupView({
        status: configured,
        user: admin,
        stepCookie: "done",
      }),
    ).toBeNull();
  });

  test("the admin who just finished sees the done screen after the restart", () => {
    expect(
      resolveSetupView({
        status: { ...configured, complete: true },
        user: admin,
        stepCookie: "done",
      }),
    ).toEqual({ kind: "wizard", step: "done" });
  });

  test.each([guest, member])(
    "a finished setup denies visitors even with the done cookie",
    (user) => {
      expect(
        resolveSetupView({
          status: { ...configured, complete: true },
          user,
          stepCookie: "done",
        }),
      ).toBeNull();
    },
  );

  test("the finished instance denies admin setup unless returning from completion", () => {
    expect(
      resolveSetupView({
        status: { ...configured, complete: true },
        user: admin,
        stepCookie: null,
      }),
    ).toBeNull();
  });

  test("nobody owns it yet: everybody gets the administrator form", () => {
    for (const user of [guest, member, admin]) {
      expect(
        resolveSetupView({ status: fresh, user, stepCookie: "ai" }),
      ).toEqual({ kind: "wizard", step: "admin" });
    }
  });

  test("a started setup asks visitors to sign in", () => {
    expect(
      resolveSetupView({ status: inProgress, user: guest, stepCookie: "ai" }),
    ).toEqual({ kind: "welcome" });
    expect(
      resolveSetupView({
        status: inProgress,
        user: member,
        stepCookie: null,
      }),
    ).toEqual({ kind: "welcome" });
  });

  test("desktop setup starts at Modules after the installer configures AI and admin", () => {
    expect(
      resolveSetupView({
        status: inProgress,
        user: admin,
        stepCookie: null,
        installerManaged: true,
      }),
    ).toEqual({ kind: "wizard", step: "modules" });
  });

  test("the admin resumes at the step from the cookie", () => {
    expect(
      resolveSetupView({ status: fresh, user: admin, stepCookie: null }),
    ).toEqual({ kind: "wizard", step: "admin" });
    expect(
      resolveSetupView({
        status: inProgress,
        user: admin,
        stepCookie: "extras",
      }),
    ).toEqual({ kind: "wizard", step: "extras" });
    expect(
      resolveSetupView({ status: inProgress, user: admin, stepCookie: null }),
    ).toEqual({ kind: "wizard", step: "ai" });
    expect(
      resolveSetupView({ status: fresh, user: admin, stepCookie: "bogus" }),
    ).toEqual({ kind: "wizard", step: "admin" });
    expect(
      resolveSetupView({ status: fresh, user: admin, stepCookie: "done" }),
    ).toEqual({ kind: "wizard", step: "admin" });
  });
});
