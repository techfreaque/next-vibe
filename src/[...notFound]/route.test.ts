import { expect, it } from "bun:test";

import { GET, POST } from "./route";

it("answers an unknown API path with the localized JSON NOT_FOUND envelope", async () => {
  for (const handler of [GET, POST]) {
    const response = handler(
      new Request("https://example.com/api/en-US/vibe/missing", {
        headers: { "accept-language": "de-DE" },
      }),
    );
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({
      success: false,
      message: "API-Endpunkt nicht gefunden",
      errorType: { errorKey: "errorTypes.not_found", errorCode: 404 },
    });
  }
});
