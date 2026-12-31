/** The folder a model without a CLI works in: who gets one, and which. */

import { mkdirSync, mkdtempSync, realpathSync, symlinkSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import {
  type NativeRunAuthContext,
  resolveProjectFolder,
} from "../options/policy";
import type { NativeRunOptions } from "../options/schema";

const base = realpathSync(mkdtempSync(join(tmpdir(), "vibe-project-folder-")));
const project = join(base, "project");
const workspaceRoot = join(base, "native-root");
mkdirSync(project);
mkdirSync(workspaceRoot);
symlinkSync("/etc", join(base, "to-etc"));
symlinkSync(project, join(base, "to-project"));

const admin: NativeRunAuthContext = {
  user: { isPublic: false, roles: [UserPermissionRole.ADMIN] },
  isIncognito: false,
  relayReceiver: false,
};

const resolve = (
  options: NativeRunOptions,
  auth: Partial<NativeRunAuthContext> = {},
): ReturnType<typeof resolveProjectFolder> =>
  resolveProjectFolder({
    auth: { ...admin, ...auth },
    options,
    workspaceRoot,
    locale: defaultLocale,
  });

describe("the project folder of a credit model", () => {
  it("is the real path, with write access unless the run says otherwise", () => {
    expect(resolve({ cwd: join(base, "to-project") })).toMatchObject({
      success: true,
      data: { path: project, sandbox: "workspace-write" },
    });
    for (const sandbox of ["read-only", "danger-full-access"] as const) {
      expect(resolve({ cwd: project, sandbox })).toMatchObject({
        data: { path: project, sandbox },
      });
    }
    expect(resolve({})).toMatchObject({ success: true, data: null });
  });

  it("is never the home folder, one around it, or where this server keeps chats", () => {
    const stored = join(process.cwd(), "chat-data");
    mkdirSync(stored, { recursive: true });
    for (const cwd of [homedir(), join(homedir(), ".."), stored]) {
      expect([cwd, resolve({ cwd })]).toMatchObject([
        cwd,
        { success: false, errorType: ErrorResponseTypes.FORBIDDEN },
      ]);
    }
    expect(
      resolve({ cwd: stored, sandbox: "danger-full-access" }),
    ).toMatchObject({ success: true });
  });

  it("is refused to everyone but an admin in a chat of their own", () => {
    const others: Partial<NativeRunAuthContext>[] = [
      { user: { isPublic: true, roles: [] } },
      { user: { isPublic: false, roles: [UserPermissionRole.CUSTOMER] } },
      { isIncognito: true },
      { relayReceiver: true },
    ];
    for (const auth of others) {
      expect(resolve({ cwd: project }, auth)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
  });

  it("is never a system folder, the home folder or vibe's own", () => {
    for (const cwd of [
      "/",
      homedir(),
      join(base, "to-etc"),
      workspaceRoot,
      "relative",
      join(base, "missing"),
    ]) {
      expect(resolve({ cwd })).toMatchObject({ success: false });
    }
  });
});
