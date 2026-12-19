import { describe, expect, test } from "bun:test";
import type { ModelMessage } from "ai";

import {
  collapseRepeatedUserText,
  repeatedUserTextNote,
} from "./repeated-user-text";

const pasted = "Ligne de données 42. ".repeat(500);

describe("collapseRepeatedUserText", () => {
  test("sends a large text the user sent three times once (prod 12-19 eqEh4C17)", () => {
    // Two refused sends left their copies (and empty error turns) in the
    // history; the third send carried all three past the model's window.
    const messages: ModelMessage[] = [
      { role: "user", content: [{ type: "text", text: pasted }] },
      { role: "assistant", content: [] },
      { role: "user", content: [{ type: "text", text: pasted }] },
      { role: "assistant", content: [] },
      { role: "user", content: [{ type: "text", text: pasted }] },
    ];
    const result = collapseRepeatedUserText(messages);
    expect(result.collapsedParts).toBe(2);
    expect(result.messages[4]).toBe(messages[4]);
    const note = repeatedUserTextNote(pasted.length);
    expect(result.messages[0]).toEqual({
      role: "user",
      content: [{ type: "text", text: note }],
    });
    expect(result.messages[2]).toEqual({
      role: "user",
      content: [{ type: "text", text: note }],
    });
    expect(result.savedChars).toBe(2 * (pasted.length - note.length));
    // Idempotent and stable for the prompt cache.
    expect(collapseRepeatedUserText(result.messages).messages).toEqual(
      result.messages,
    );
  });

  test("keeps short repeats, different texts and non-user messages", () => {
    const messages: ModelMessage[] = [
      { role: "user", content: "yes" },
      { role: "assistant", content: pasted },
      { role: "user", content: "yes" },
      { role: "user", content: `${pasted}!` },
      { role: "user", content: [{ type: "text", text: pasted }] },
    ];
    const result = collapseRepeatedUserText(messages);
    expect(result.collapsedParts).toBe(0);
    expect(result.messages).toEqual(messages);
  });
});
