import { describe, expect, test } from "bun:test";

import {
  estimateInputTokens,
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
    const user = spanish
      .repeat(Math.ceil(151_688 / spanish.length))
      .slice(0, 151_688);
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

  test("digit- and symbol-heavy text counts above chars/4 (prod 12-15 JV6UvC)", () => {
    // DeepInfra counted 280,427 tokens for 862,821 chars on Qwen3 235B
    // (3.08 chars/token); chars/4 let it through the 262,144 window.
    const table = "| 2026-12-15 | 04:45:39 | id=4821 | 93.50 | ok |\n".repeat(
      17_000,
    );
    expect(estimateTextTokens(table, 4)).toBeGreaterThan(table.length / 3.1);
    const code = "if (a[i] != b[i]) { return x.y(z, 1); }\n".repeat(20_000);
    expect(estimateTextTokens(code, 4)).toBeGreaterThan(code.length / 4);
  });

  test("English prose stays at chars/4 under the structure count", () => {
    const prose = english.repeat(1_000);
    expect(estimateTextTokens(prose, 4)).toBe(Math.ceil(prose.length / 4));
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
    ).toBe(400 + estimateTextTokens("abcd", 4));
  });
});

describe("estimateInputTokens counts prose parts like prose", () => {
  test("a user text part is counted at 3.5 chars per token, not the JSON 2.5 (prod 12-14 yOGZU_)", () => {
    const text = english.repeat(5_000);
    const estimate = estimateInputTokens(
      [{ role: "user", content: [{ type: "text", text }] }],
      "",
      undefined,
    );
    expect(estimate).toBe(Math.ceil(text.length / 3.5));
    expect(estimate).toBe(
      estimateInputTokens([{ role: "user", content: text }], "", undefined),
    );
  });
});
