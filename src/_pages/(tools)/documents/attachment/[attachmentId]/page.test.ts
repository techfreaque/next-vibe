import { expect, it, spyOn } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type {
  JWTPublicPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { attachmentPath } from "@/documents/attachment/shared/attachment-path";

import { tanstackLoader } from "./page";

const locale: CountryLanguage = "en-US";
const attachmentId = "00000000-0000-4000-8000-000000000001";
const leadId = "00000000-0000-4000-8000-000000000002";
const params = Promise.resolve({ locale, attachmentId });

it("sends a guest to login with the shared attachment as the return path", async () => {
  const guest: JWTPublicPayloadType = {
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    guest,
  );
  try {
    const callback = encodeURIComponent(attachmentPath(locale, attachmentId));
    await expect(tanstackLoader({ params })).rejects.toMatchObject({
      digest: `NEXT_REDIRECT;replace;/en-US/user/login?callbackUrl=${callback};307;`,
    });
  } finally {
    auth.mockRestore();
  }
});

it("passes the shared attachment ID and the colleague's session to the page", async () => {
  const user: JwtPrivatePayloadType = {
    id: "00000000-0000-4000-8000-000000000003",
    isPublic: false,
    leadId,
    roles: [UserPermissionRole.CUSTOMER],
  };
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    user,
  );
  try {
    await expect(tanstackLoader({ params })).resolves.toEqual({
      locale,
      attachmentId,
      user,
    });
  } finally {
    auth.mockRestore();
  }
});
