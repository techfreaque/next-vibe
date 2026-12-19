import { describe, expect, it } from "bun:test";
import { NextRequest, NextResponse } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";

import { applySessionHint } from "./document-hints";

function setCookiesFor(cookie: string): string[] {
  const request = new NextRequest(
    new URL("/en-GLOBAL/models", "http://localhost:3000"),
    { headers: cookie ? { cookie } : {} },
  );
  const response = NextResponse.next();
  applySessionHint(request, response);
  return response.headers.getSetCookie();
}

describe("applySessionHint", () => {
  it("adds the readable session hint next to an auth cookie", () => {
    const setCookies = setCookiesFor(`${AUTH_TOKEN_COOKIE_NAME}=jwt`);
    expect(setCookies).toHaveLength(1);
    expect(setCookies[0]).toStartWith(`${SESSION_HINT_COOKIE_NAME}=1`);
    expect(setCookies[0]?.toLowerCase()).not.toContain("httponly");
  });

  it("sends nothing once hint and session agree, and nothing to guests", () => {
    expect(
      setCookiesFor(`${AUTH_TOKEN_COOKIE_NAME}=jwt; ${SESSION_HINT_COOKIE_NAME}=1`),
    ).toEqual([]);
    expect(setCookiesFor("")).toEqual([]);
  });

  it("drops a hint the session no longer backs", () => {
    const setCookies = setCookiesFor(`${SESSION_HINT_COOKIE_NAME}=1`);
    expect(setCookies).toHaveLength(1);
    expect(setCookies[0]).toStartWith(`${SESSION_HINT_COOKIE_NAME}=;`);
  });
});
