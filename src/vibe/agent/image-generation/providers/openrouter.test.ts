import { describe, expect, test } from "bun:test";

import { loggableProviderReason } from "./openrouter";

describe("loggableProviderReason", () => {
  test("keeps the provider's reason with links masked (prod 7h1ml7Kt Seedream 400)", () => {
    expect(
      loggableProviderReason(
        [
          "Provider returned error",
          '{"error":{"message":"image size must be at most 10MB: https://cdn.example.com/a.png"}}',
        ],
        "a cat on a red sofa, cinematic light",
      ),
    ).toBe(
      'Provider returned error | {"error":{"message":"image size must be at most 10MB: <url>"}}',
    );
  });

  test("drops a reason that echoes the prompt", () => {
    const prompt = "a very private prompt about something personal";
    expect(
      loggableProviderReason([`Invalid prompt: ${prompt}`], prompt),
    ).toBeNull();
  });

  test("returns null without any reason", () => {
    expect(loggableProviderReason([undefined, ""], "prompt text")).toBeNull();
  });
});
