/**
 * Generic handler identity hardening (prod outage 2026-11-29).
 *
 * A polluted Object.prototype (`?__proto__.user={...admin}` with the old
 * parser) used to make the destructured `user` param inherit the injected
 * identity, skipping authentication for every request on the node. These
 * cases drive the real generic handler against an admin-only endpoint and
 * assert the business handler never runs with an injected identity.
 */

import "server-only";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createGenericHandler } from "next-vibe/core/route/handler";
import {
  type HandlerResponse,
  success,
} from "next-vibe/core/route/response.schema";
import { resetPrototypeGuardForTests } from "next-vibe/core/utils/prototype-guard";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterEach, describe, expect, it } from "vitest";

import summaryDefinitions from "@/users/summary/definition";

const endpoint = summaryDefinitions.GET;
const errors: string[] = [];
const infos: { message: string; meta: LoggerMetadata[] }[] = [];
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: (message: string) => {
    errors.push(message);
  },
  info: (message: string, ...meta: LoggerMetadata[]) => {
    infos.push({ message, meta });
  },
  warn: () => undefined,
  vibe: () => undefined,
};

const adminPayload: JwtPayloadType = {
  isPublic: false,
  id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a11",
  leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21",
  roles: [UserPermissionRole.ADMIN],
};

function buildHandler(seen: JwtPayloadType[]): ReturnType<
  typeof createGenericHandler<CreateApiEndpointAny>
> {
  return createGenericHandler<CreateApiEndpointAny>({
    endpoint,
    handler: ({ user }) => {
      seen.push(user);
      return success(endpoint.examples.responses.default);
    },
  });
}

/** True for a successful ResponseType (the other handler shapes never occur here). */
function succeeded<T>(result: HandlerResponse<T>): boolean {
  return "success" in result && result.success === true;
}

const baseCall = {
  data: {},
  urlPathParams: {},
  locale: defaultLocale,
  logger,
  platform: Platform.CLI,
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
};

afterEach(() => {
  Reflect.deleteProperty(Object.prototype, "user");
  Reflect.deleteProperty(Object.prototype, "roles");
  resetPrototypeGuardForTests();
  errors.length = 0;
  infos.length = 0;
});

describe("generic handler never takes an identity from the prototype", () => {
  it("refuses every request while Object.prototype carries a user", async () => {
    Object.defineProperty(Object.prototype, "user", {
      value: adminPayload,
      enumerable: true,
      configurable: true,
      writable: true,
    });
    const seen: JwtPayloadType[] = [];
    const result = await buildHandler(seen)({ ...baseCall });
    expect(succeeded(result)).toBe(false);
    expect(seen).toEqual([]);
    expect(
      errors.some((line) => line.includes("Object.prototype is polluted")),
    ).toBe(true);
  });

  it("stays closed after the key is removed (sticky until restart)", async () => {
    Object.defineProperty(Object.prototype, "roles", {
      value: [UserPermissionRole.ADMIN],
      enumerable: false,
      configurable: true,
      writable: true,
    });
    const seen: JwtPayloadType[] = [];
    const handler = buildHandler(seen);
    expect(succeeded(await handler({ ...baseCall, user: adminPayload }))).toBe(
      false,
    );
    Reflect.deleteProperty(Object.prototype, "roles");
    expect(succeeded(await handler({ ...baseCall, user: adminPayload }))).toBe(
      false,
    );
    expect(seen).toEqual([]);
  });

  it("refuses a provided user whose fields are inherited", async () => {
    const inheriting = Object.create(adminPayload) as JwtPayloadType;
    const seen: JwtPayloadType[] = [];
    const result = await buildHandler(seen)({ ...baseCall, user: inheriting });
    expect(succeeded(result)).toBe(false);
    expect(seen).toEqual([]);
  });

  it("refuses a provided user with string roles (substring match)", async () => {
    const stringRoles = JSON.parse(
      JSON.stringify({ ...adminPayload, roles: UserPermissionRole.ADMIN }),
    ) as JwtPayloadType;
    const seen: JwtPayloadType[] = [];
    const result = await buildHandler(seen)({ ...baseCall, user: stringRoles });
    expect(succeeded(result)).toBe(false);
    expect(seen).toEqual([]);
  });

  it("refuses a provided user with unknown extra fields", async () => {
    const extra = JSON.parse(
      JSON.stringify({ ...adminPayload, isAdmin: true }),
    ) as JwtPayloadType;
    const seen: JwtPayloadType[] = [];
    const result = await buildHandler(seen)({ ...baseCall, user: extra });
    expect(succeeded(result)).toBe(false);
    expect(seen).toEqual([]);
  });

  it("still runs a well-formed provided admin", async () => {
    const seen: JwtPayloadType[] = [];
    const result = await buildHandler(seen)({
      ...baseCall,
      user: { ...adminPayload, roles: [...adminPayload.roles] },
    });
    expect(succeeded(result)).toBe(true);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ id: adminPayload.id, isPublic: false });
  });

  it("writes an audit line for an admin HTTP request", async () => {
    const seen: JwtPayloadType[] = [];
    const request = new NextRequest(
      "https://example.test/api/en-US/users/summary",
      { headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" } },
    );
    const result = await buildHandler(seen)({
      ...baseCall,
      platform: Platform.NEXT_API,
      request,
      user: { ...adminPayload, roles: [...adminPayload.roles] },
    });
    expect(succeeded(result)).toBe(true);
    const audit = infos.find((line) => line.message === "[Audit] Admin request");
    expect(audit?.meta[0]).toMatchObject({
      userId: adminPayload.id,
      ip: "203.0.113.9",
      routePath: "users/summary/GET",
    });
  });
});
