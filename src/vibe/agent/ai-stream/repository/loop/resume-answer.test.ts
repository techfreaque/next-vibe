import { describe, expect, it } from "bun:test";

import { answerPrefix, joinToPrefix } from "./resume-answer";

describe("what a cut-off answer goes on from", () => {
  it.each([
    ["drops the word that was cut", "The lookup is compl", "The lookup is "],
    ["keeps a finished word", "The lookup is ", "The lookup is "],
    ["keeps the line break", "One.\n\nTw", "One.\n\n"],
    ["keeps text written without spaces", "答えはここに", "答えはここに"],
    ["starts again after one word", "The", ""],
    ["starts again without text", "", ""],
    ["starts again when only thoughts were written", "<think>so far", ""],
    ["starts again after closed thoughts", "<think>a b</think>", ""],
    [
      "drops thoughts that were cut",
      "It is late. <think>now",
      "It is late. ",
    ],
    [
      "keeps finished thoughts with their text",
      "<think>a b</think>It is la",
      "<think>a b</think>It is ",
    ],
  ])("%s", (...[, shown, prefix]) => {
    expect(answerPrefix(shown)).toBe(prefix);
  });

  it("joins without a second space or a new line", () => {
    expect(joinToPrefix("It is ", " late.")).toBe("It is late.");
    expect(joinToPrefix("It is ", "late.")).toBe("It is late.");
    expect(joinToPrefix("答えは", "ここ")).toBe("答えはここ");
  });
});
