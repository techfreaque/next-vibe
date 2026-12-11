import { describe, expect, it } from "bun:test";

import { urlParamValueShape } from "./request-validator";

describe("urlParamValueShape", () => {
  it("names the kind of a rejected url param without the value", () => {
    expect(urlParamValueShape("0d0defd2-6291-4993-ba4a-476b7e6bd092")).toBe(
      "uuid",
    );
    expect(urlParamValueShape("eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl")).toBe(
      "jwt-like",
    );
    expect(urlParamValueShape("someone@example.com")).toBe("email-like");
    expect(urlParamValueShape("https://example.com/x")).toBe("url-or-path");
    expect(urlParamValueShape("instanceId=abc")).toBe("query-like");
    expect(urlParamValueShape("hermes-local_2")).toBe("slug");
    expect(urlParamValueShape("ab cd")).toBe("other");
  });
});
