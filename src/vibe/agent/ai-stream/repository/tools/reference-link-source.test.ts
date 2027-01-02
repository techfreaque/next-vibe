import { describe, expect, test } from "bun:test";

import { referenceLinkSource } from "./reference-link-source";

const LINK = "https://lh3.googleusercontent.com/example-token=s512";
const input = { model: "m", inputMediaUrl: LINK };
const call = {
  role: "assistant" as const,
  content: [
    {
      type: "tool-call" as const,
      toolCallId: "1",
      toolName: "execute-tool",
      input,
    },
  ],
};

describe("referenceLinkSource", () => {
  test("a link the person wrote", () => {
    expect(
      referenceLinkSource(input, [
        { role: "user", content: `edit ${LINK}` },
        call,
      ]),
    ).toBe("user");
  });

  test("a link only the refused call itself holds was made up", () => {
    expect(
      referenceLinkSource(input, [
        { role: "user", content: "edit my picture" },
        call,
      ]),
    ).toBe("not-in-conversation");
  });

  test("an altered link is not the link in the chat", () => {
    expect(
      referenceLinkSource({ inputMediaUrl: `${LINK}x` }, [
        { role: "user", content: `edit ${LINK}` },
      ]),
    ).toBe("not-in-conversation");
  });

  test("no link, no answer", () => {
    expect(
      referenceLinkSource({ inputMediaUrl: "latest" }, []),
    ).toBeUndefined();
  });
});
