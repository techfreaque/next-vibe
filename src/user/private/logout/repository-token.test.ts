/**
 * Logout revokes the session the request authenticated with. The native app
 * sends only `Authorization: Bearer <token>####<leadId>`; logout used to read
 * only the session cookie, so a native logout left its server session alive.
 */

import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { SessionRepository } from "next-vibe/identity/session/repository";
import type { Session } from "next-vibe/identity/session/db";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

import { scopedTranslation } from "./i18n";
import { LogoutRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-0000000000a1",
  leadId: "00000000-0000-4000-8000-0000000000a2",
  roles: [UserPermissionRole.CUSTOMER],
};

describe("LogoutRepository.logout session token", () => {
  const spies: Array<{ mockRestore: () => void }> = [];
  afterEach(() => {
    for (const spy of spies.splice(0)) {
      spy.mockRestore();
    }
  });

  it("deletes the session named by the native Bearer token", async () => {
    const session: Session = {
      id: "00000000-0000-4000-8000-0000000000a3",
      userId: user.id,
      token: "native-session-token",
      name: null,
      kind: "interactive",
      lastUsedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      createdAt: new Date(),
    };
    const findByToken = spyOn(
      SessionRepository,
      "findByToken",
    ).mockResolvedValue(success(session));
    const deleteById = spyOn(SessionRepository, "deleteById").mockResolvedValue(
      success(),
    );
    const clear = spyOn(
      AuthRepository,
      "clearAuthTokenForPlatform",
    ).mockResolvedValue(success());
    spies.push(findByToken, deleteById, clear);

    const request = new NextRequest(
      `http://localhost/api/${defaultLocale}/user/private/logout`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer native-session-token${BEARER_LEAD_ID_SEPARATOR}${user.leadId}`,
        },
      },
    );
    const result = await LogoutRepository.logout(
      user,
      logger,
      Platform.NEXT_API,
      defaultLocale,
      t,
      request,
    );

    expect(result.success).toBe(true);
    expect(findByToken.mock.calls[0]?.[0]).toBe("native-session-token");
    expect(deleteById.mock.calls[0]?.[0]).toBe(session.id);
  });
});
