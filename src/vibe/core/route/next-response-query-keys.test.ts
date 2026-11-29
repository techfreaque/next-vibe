import { describe, expect, it } from "bun:test";

import { queryKeysForLog } from "./next-response";

describe("queryKeysForLog", () => {
  it("keeps key names, never values", () => {
    const keys = queryKeysForLog(
      new URLSearchParams(
        "__proto__[user]=secret&token=abc&token=def&page=2",
      ),
    );
    expect(keys).toEqual(["__proto__[user]", "token", "page"]);
    expect(keys.join(" ")).not.toContain("secret");
  });

  it("bounds count and length", () => {
    const params = new URLSearchParams();
    for (let i = 0; i < 50; i++) {
      params.append(`k${String(i)}${"x".repeat(200)}`, "v");
    }
    const keys = queryKeysForLog(params);
    expect(keys).toHaveLength(30);
    expect(keys.every((key) => key.length <= 80)).toBe(true);
  });
});
