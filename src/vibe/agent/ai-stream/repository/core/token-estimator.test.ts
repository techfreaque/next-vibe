import { describe, expect, test } from "bun:test";

import {
  estimateModelMessageTokens,
  estimateSystemPromptTokens,
  estimateTextTokens,
} from "./token-estimator";

const english =
  "The quick brown fox jumps over the lazy dog while the farmer watches. ";
const spanish =
  "El zorro marrón salta sobre el perro perezoso mientras el granjero mira. ¿Qué pasará mañana? ";

describe("estimateTextTokens", () => {
  test("English keeps the call site's divisor", () => {
    const text = english.repeat(100);
    expect(estimateTextTokens(text, 4)).toBe(Math.ceil(text.length / 4));
  });

  test("accented Latin covers the provider's count (prod XsqfNF, es-ES)", () => {
    // Parasail counted 61,441 input tokens: 151,688 chars of Spanish user
    // text, 9,466 chars of a system message and a 16,393-char system prompt.
    const user = spanish.repeat(Math.ceil(151_688 / spanish.length)).slice(0, 151_688);
    const systemMessage = english.repeat(140).slice(0, 9_466);
    const systemPrompt = english.repeat(240).slice(0, 16_393);
    const estimate =
      estimateModelMessageTokens([
        { role: "user", content: [{ type: "text", text: user }] },
        { role: "system", content: systemMessage },
      ]) + estimateSystemPromptTokens(systemPrompt);
    expect(estimate).toBeGreaterThanOrEqual(61_441);
    // The old flat chars/4 estimate stayed under a 32,768 x 1.5 refusal.
    expect(Math.ceil((user.length + systemMessage.length) / 4)).toBeLessThan(
      49_152,
    );
  });

  test("dense scripts count more tokens per char", () => {
    const hindi = "यह एक परीक्षण वाक्य है जो हिंदी में लिखा गया है। ".repeat(50);
    const chinese = "这是一个用中文写的测试句子。".repeat(50);
    expect(estimateTextTokens(hindi, 4)).toBeGreaterThan(hindi.length / 2);
    expect(estimateTextTokens(chinese, 4)).toBeGreaterThanOrEqual(
      chinese.length * 0.9,
    );
  });

  test("media parts stay fixed overheads", () => {
    expect(
      estimateModelMessageTokens([
        {
          role: "user",
          content: [
            { type: "image", image: new URL("https://example.com/a.png") },
            { type: "text", text: "abcd" },
          ],
        },
      ]),
    ).toBe(401);
  });
});
