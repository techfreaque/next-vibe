import { expect, it } from "bun:test";

import { NextResponse } from "./request";

it("reads response cookies from Set-Cookie without confusing cookie attributes", () => {
  const response = NextResponse.next();
  response.cookies.set("lead_id", "original", { path: "/", httpOnly: true });
  response.cookies.set("lead_locale", "de-DE");
  response.cookies.set("lead_id", "replacement", { maxAge: 60 });

  expect(response.cookies.get("lead_id")?.value).toBe("replacement");
  expect(response.cookies.get("lead_locale")?.value).toBe("de-DE");
  expect(response.cookies.get("Path")).toBeUndefined();
  expect(response.cookies.get("unknown")).toBeUndefined();
});
