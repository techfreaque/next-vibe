import { describe, expect, it } from "bun:test";

import { isEchoOfReply } from "./echo";

describe("isEchoOfReply", () => {
  const reply = "Oh, nice—what were you two talking about?";

  it("flags the spoken reply coming back as a transcript", () => {
    expect(isEchoOfReply("Oh nice. What were you two talking about?", reply)).toBe(
      true,
    );
    // The tool label read before the reply does not hide the echo.
    expect(
      isEchoOfReply("Run tool. Oh, nice, what were you two talking about?", reply),
    ).toBe(true);
    expect(
      isEchoOfReply(
        "Oh, nice, what were you two talking about?",
        `Run tool. ${reply}`,
      ),
    ).toBe(true);
  });

  it("keeps a real answer that reuses a few of the reply's words", () => {
    expect(
      isEchoOfReply("We were talking about GPUs and the new chips", reply),
    ).toBe(false);
    expect(isEchoOfReply("about that", reply)).toBe(false);
  });
});
