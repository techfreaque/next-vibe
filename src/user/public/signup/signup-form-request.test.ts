import { describe, expect, it } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { SignupRepository } from "./repository";

const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;

function patch(referer: string, build: string | null): NextRequest {
  return new NextRequest(`${appOrigin}/api/de-DE/user/public/signup`, {
    method: "PATCH",
    headers: {
      accept: "application/json, */*;q=0.1",
      referer,
      "sec-fetch-site": "same-origin",
      ...(build ? { "x-vibe-page-build": build } : {}),
    },
  });
}

describe("parseSignupFormRequest", () => {
  it("recognizes the form when Safari trims the Referer to the origin", () => {
    expect(
      SignupRepository.parseSignupFormRequest(
        Platform.NEXT_API,
        patch(`${appOrigin}/`, "a8c8930ecd391bf29f801e21c77f8b8aab2da63c"),
        "PATCH",
      ).signupForm,
    ).toBe(true);
  });

  it("recognizes the form a skill page opens over itself", () => {
    expect(
      SignupRepository.parseSignupFormRequest(
        Platform.NEXT_API,
        patch(
          `${appOrigin}/de-DE/skill/thea`,
          "a8c8930ecd391bf29f801e21c77f8b8aab2da63c",
        ),
        "PATCH",
      ).signupForm,
    ).toBe(true);
  });

  it("keeps callers without our page build header outside the form", () => {
    expect(
      SignupRepository.parseSignupFormRequest(
        Platform.NEXT_API,
        patch(`${appOrigin}/`, null),
        "PATCH",
      ).signupForm,
    ).toBe(false);
    expect(
      SignupRepository.parseSignupFormRequest(
        Platform.NEXT_API,
        patch(`${appOrigin}/de-DE/chat`, null),
        "PATCH",
      ).signupForm,
    ).toBe(false);
  });
});
