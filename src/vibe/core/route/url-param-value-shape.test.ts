import { describe, expect, it } from "bun:test";

import remoteConnectionListDefinition from "../../remote-connection/list/definition";
import { serializeGetQuery } from "../../unified-ui/hooks/call-api";
import {
  urlParamQueryStructure,
  urlParamValueShape,
} from "./request-validator";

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

  it("extracts bounded query-like structure without retaining values", () => {
    expect(
      urlParamQueryStructure("list?range=secret-val&granularity=auto&range=x"),
    ).toEqual({
      prefix: "list",
      hasQuestionMark: true,
      paramNames: ["range", "granularity"],
      pairCount: 3,
    });
    expect(urlParamQueryStructure("token=super-secret-value")).toEqual({
      prefix: null,
      hasQuestionMark: false,
      paramNames: ["token"],
      pairCount: 1,
    });
  });

  it("leaves optional remote-connection list analytics query params omitted by default", () => {
    const parsed = remoteConnectionListDefinition.GET.formSchema.safeParse({});
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(serializeGetQuery(parsed.data)).toBe("");
    }
  });
});
