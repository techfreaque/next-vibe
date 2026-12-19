/**
 * A native logout that did not reach the server keeps the session token and
 * sends the revoke again with it, until the server ends that session (or
 * answers that it is already gone).
 */

import { beforeEach, describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail, success } from "next-vibe/core/route/response.schema";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";
import {
  flushPendingLogoutRevoke,
  savePendingLogoutRevoke,
} from "./pending-revoke";

const stored = new Map<string, string>();
mock.module("next-vibe/ui/lib/storage", () => ({
  storage: {
    getItem: (key: string): Promise<string | null> =>
      Promise.resolve(stored.get(key) ?? null),
    setItem: (key: string, value: string): Promise<void> => {
      stored.set(key, value);
      return Promise.resolve();
    },
    removeItem: (key: string): Promise<void> => {
      stored.delete(key);
      return Promise.resolve();
    },
  },
}));

const { t } = scopedTranslation.scopedT(defaultLocale);
const sentTokens: Array<string | undefined> = [];
let nextAnswer: ResponseType<{ success: boolean; message: string }> = success({
  success: true,
  message: "ok",
});
mock.module("next-vibe/unified-ui/hooks/call-api", () => ({
  callApi: (
    ...args: [
      endpoint: object,
      logger: object,
      user: object,
      locale: string,
      data: object,
      pathParams: undefined,
      onRequestId: undefined,
      options: { nativeAuthToken?: string },
    ]
  ): Promise<ResponseType<{ success: boolean; message: string }>> => {
    sentTokens.push(args[7].nativeAuthToken);
    return Promise.resolve(nextAnswer);
  },
}));


const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000b1",
  leadId: "00000000-0000-4000-8000-0000000000b2",
  roles: [UserPermissionRole.CUSTOMER],
};

describe("pending native logout revoke", () => {
  beforeEach(() => {
    stored.clear();
    sentTokens.length = 0;
  });

  it("does nothing without a kept revoke", async () => {
    expect(await flushPendingLogoutRevoke(logger, defaultLocale)).toBe("none");
    expect(sentTokens).toHaveLength(0);
  });

  it("keeps the revoke while it fails and drops it once the server ends the session", async () => {
    await savePendingLogoutRevoke({ token: "device-token", user }, logger);

    nextAnswer = fail({
      message: t("errors.network_error.title"),
      errorType: ErrorResponseTypes.HTTP_ERROR,
    });
    expect(await flushPendingLogoutRevoke(logger, defaultLocale)).toBe(
      "pending",
    );
    expect(sentTokens).toEqual(["device-token"]);

    nextAnswer = success({ success: true, message: "ok" });
    expect(await flushPendingLogoutRevoke(logger, defaultLocale)).toBe(
      "revoked",
    );
    expect(sentTokens).toEqual(["device-token", "device-token"]);
    expect(await flushPendingLogoutRevoke(logger, defaultLocale)).toBe("none");
  });

  it("treats an already gone session as revoked", async () => {
    await savePendingLogoutRevoke({ token: "device-token", user }, logger);
    nextAnswer = fail({
      message: t("errors.unauthorized.title"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await flushPendingLogoutRevoke(logger, defaultLocale)).toBe(
      "revoked",
    );
  });
});
