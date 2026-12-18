import { describe, expect, it } from "bun:test";

import { parseScrappeyBody } from "./scrappey-envelope";

const page = (statusCode: number | string | undefined): string =>
  JSON.stringify({
    solution: {
      response: "<html>challenge</html>",
      ...(statusCode !== undefined && { statusCode }),
    },
  });

describe("Scrappey envelope target status", () => {
  it("records an out-of-range numeric status with its value", () => {
    const envelope = parseScrappeyBody(page(0), true);
    expect(envelope.page).toBeUndefined();
    expect(envelope.invalidTargetStatusShape).toBe("number-outside-schema");
    expect(envelope.invalidTargetStatusValue).toBe(0);
    expect(parseScrappeyBody(page(1020), true).invalidTargetStatusValue).toBe(
      1020,
    );
  });

  it("records no value for other shapes or a valid status", () => {
    expect(
      parseScrappeyBody(page("403"), true).invalidTargetStatusValue,
    ).toBeUndefined();
    expect(
      parseScrappeyBody(page(undefined), true).invalidTargetStatusValue,
    ).toBeUndefined();
    const valid = parseScrappeyBody(page(403), true);
    expect(valid.page?.solution.statusCode).toBe(403);
    expect(valid.invalidTargetStatusValue).toBeUndefined();
  });
});
