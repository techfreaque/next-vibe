import { describe, expect, it } from "bun:test";

import { UserPermissionRole } from "../roles/enum";
import { parseTrustedJwtPayload } from "./trusted-payload";
import type { JwtPayloadType } from "./types";

const admin: JwtPayloadType = {
  isPublic: false,
  id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a11",
  leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21",
  roles: [UserPermissionRole.ADMIN],
};

function fromJson(value: Record<string, string | boolean | string[]>): JwtPayloadType {
  return JSON.parse(JSON.stringify(value)) as JwtPayloadType;
}

describe("parseTrustedJwtPayload", () => {
  it("accepts well-formed public and private payloads", () => {
    expect(parseTrustedJwtPayload(admin).ok).toBe(true);
    expect(
      parseTrustedJwtPayload({
        isPublic: true,
        leadId: "",
        roles: [UserPermissionRole.PUBLIC],
      }).ok,
    ).toBe(true);
  });

  it("rejects inherited fields", () => {
    const inheriting = Object.create(admin) as JwtPayloadType;
    expect(parseTrustedJwtPayload(inheriting)).toEqual({
      ok: false,
      reason: "inheritedField",
    });
    const noId = Object.create({ id: admin.id }) as JwtPayloadType;
    Object.assign(noId, { isPublic: false, leadId: admin.leadId, roles: [] });
    expect(parseTrustedJwtPayload(noId)).toEqual({
      ok: false,
      reason: "inheritedField",
    });
  });

  it("rejects string roles", () => {
    expect(
      parseTrustedJwtPayload(fromJson({ ...admin, roles: UserPermissionRole.ADMIN })),
    ).toEqual({ ok: false, reason: "rolesNotArray" });
  });

  it("rejects unknown roles, public users with private roles and extra keys", () => {
    expect(
      parseTrustedJwtPayload(fromJson({ ...admin, roles: ["root"] })).ok,
    ).toBe(false);
    expect(
      parseTrustedJwtPayload(
        fromJson({
          isPublic: true,
          leadId: "x",
          roles: [UserPermissionRole.ADMIN],
        }),
      ).ok,
    ).toBe(false);
    expect(
      parseTrustedJwtPayload(fromJson({ ...admin, isAdmin: true })).ok,
    ).toBe(false);
    expect(
      parseTrustedJwtPayload(fromJson({ ...admin, isPublic: "false" })).ok,
    ).toBe(false);
  });

  it("rejects non-objects", () => {
    expect(parseTrustedJwtPayload(null).ok).toBe(false);
    expect(parseTrustedJwtPayload(undefined).ok).toBe(false);
  });
});
