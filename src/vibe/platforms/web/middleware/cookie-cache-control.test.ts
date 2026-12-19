import { expect, it } from "bun:test";
import { NextResponse } from "next-vibe/ui/lib/request";

import {
  COOKIE_RESPONSE_CACHE_CONTROL,
  privateWhenSettingCookies,
} from "./cookie-cache-control";

it("marks a cookie-setting passthrough private", () => {
  const response = NextResponse.next();
  response.cookies.set("lead_id", "fixture");
  expect(privateWhenSettingCookies(response).headers.get("cache-control")).toBe(
    COOKIE_RESPONSE_CACHE_CONTROL,
  );
});

it("replaces a shared-cache header on a cookie-setting response", () => {
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "s-maxage=3600, stale-while-revalidate=31532400");
  response.headers.append("set-cookie", "csrf_token=fixture; Path=/");
  expect(privateWhenSettingCookies(response).headers.get("cache-control")).toBe(
    COOKIE_RESPONSE_CACHE_CONTROL,
  );
});

it("keeps an explicit private answer and leaves cookieless responses alone", () => {
  const explicit = NextResponse.json({}, { headers: { "Cache-Control": "private, no-cache" } });
  explicit.cookies.set("lead_id", "fixture");
  expect(privateWhenSettingCookies(explicit).headers.get("cache-control")).toBe(
    "private, no-cache",
  );

  const cookieless = NextResponse.next();
  expect(privateWhenSettingCookies(cookieless).headers.has("cache-control")).toBe(false);
});
