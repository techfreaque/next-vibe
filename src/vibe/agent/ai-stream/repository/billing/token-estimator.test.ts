import type { ModelMessage } from "ai";
import { describe, expect, spyOn, test } from "bun:test";

import { sortObjectKeysPreservingStrings } from "../loop/helpers";
import { estimateRequestMessageTokens } from "../context/request-input";
import {
  tokenCalibrationForCreator,
  UNCALIBRATED,
} from "./token-calibration";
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

  test("CJK punctuation and non-ASCII symbols count a token each (prod 12-17 7wBmL3)", () => {
    // Parasail counted at least 49,158 tokens where the estimate said 42,533:
    // 12,348 fullwidth/CJK punctuation chars were priced at chars/4.
    const dialogue = "「你好，世界！」他说。".repeat(1_000);
    expect(estimateTextTokens(dialogue, 4)).toBeGreaterThanOrEqual(
      dialogue.length,
    );
    // Five non-ASCII symbols and one word per repeat: chars/4 said 4,000.
    const symbols = "→ “quoted” … ★ ".repeat(1_000);
    expect(estimateTextTokens(symbols, 4)).toBeGreaterThanOrEqual(6_000);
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

  test("encoded data counts at 1.6 chars per token (prod 12-19 eqEh4C17)", () => {
    // GLM 5.3 Flash counted 1,267,882 tokens for 2.1M chars of accent-free
    // ASCII with base64's letter/digit mix; the structure count said 636k.
    const alphabet =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let base64 = "";
    for (let line = 0; line < 2_000; line++) {
      for (let i = 0; i < 76; i++) {
        base64 += alphabet[((line * 76 + i) * 29 + line) % 64];
      }
      base64 += "\n";
    }
    const tokens = estimateTextTokens(base64, 4);
    expect(tokens).toBeGreaterThanOrEqual(Math.floor((76 * 2_000) / 1.6));
    // A UUID tokenizes the same way.
    const ids = "id 6a5e72ff-1c99-405a-aaee-1991a5546bdc\n".repeat(1_000);
    expect(estimateTextTokens(ids, 4)).toBeGreaterThan((36 * 1_000) / 1.7);
  });

  test("words without digits are never encoded runs", () => {
    const long = "internationalization_responsibilities ".repeat(1_000);
    expect(estimateTextTokens(long, 4)).toBeLessThan(long.length / 3);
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

describe("tokenizer-family calibration", () => {
  const hindi = "यह एक परीक्षण वाक्य है जो हिंदी में लिखा गया है। ".repeat(200);
  const table = "| 2026-12-15 | 04:45:39 | id=4821 | 93.50 | ok |\n".repeat(
    2_000,
  );

  test("unmeasured creators keep the uncalibrated estimate", () => {
    expect(tokenCalibrationForCreator("anthropic")).toEqual(UNCALIBRATED);
    expect(tokenCalibrationForCreator(undefined)).toEqual(UNCALIBRATED);
    expect(tokenCalibrationForCreator("constructor")).toEqual(UNCALIBRATED);
  });

  test("Qwen and GLM count Devanagari at their measured density", () => {
    // Their tokenizers counted Hindi UI copy at 1.61x / 1.74x our estimate.
    const base = estimateTextTokens(hindi, 4);
    const qwen = estimateTextTokens(hindi, 4, tokenCalibrationForCreator("alibaba"));
    const glm = estimateTextTokens(hindi, 4, tokenCalibrationForCreator("zAi"));
    expect(qwen / base).toBeGreaterThan(1.5);
    expect(glm / base).toBeGreaterThan(1.6);
  });

  test("Qwen's digit-split table counts above the uncalibrated estimate", () => {
    const base = estimateTextTokens(table, 4);
    const qwen = estimateTextTokens(table, 4, tokenCalibrationForCreator("alibaba"));
    expect(qwen).toBeGreaterThan(base * 1.016);
  });

  test("factors never lower an estimate", () => {
    for (const creator of ["alibaba", "zAi", "deepSeek", "moonshotAI", "mistralAI", "google", "minimax", "openAI"]) {
      const calibration = tokenCalibrationForCreator(creator);
      expect(estimateTextTokens(hindi + table, 4, calibration)).toBeGreaterThanOrEqual(
        estimateTextTokens(hindi + table, 4),
      );
    }
  });
});

describe("estimateRequestMessageTokens memoization", () => {
  test("reuses per-message estimates without repeating JSON.stringify across calls", () => {
    const toolMessage: ModelMessage = {
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolCallId: "call-1",
          toolName: "read-file",
          output: { type: "json", value: { ok: true, lines: ["a", "b", "c"] } },
        },
      ],
    };
    const stringifySpy = spyOn(JSON, "stringify");
    try {
      const first = estimateRequestMessageTokens([toolMessage]);
      const callsAfterFirst = stringifySpy.mock.calls.length;
      expect(callsAfterFirst).toBeGreaterThan(0);

      const second = estimateRequestMessageTokens([toolMessage]);
      expect(second).toBe(first);
      expect(stringifySpy.mock.calls.length).toBe(callsAfterFirst);
    } finally {
      stringifySpy.mockRestore();
    }
  });

  test("sortObjectKeysPreservingStrings sorts nested JSON strings and preserves already-sorted references", () => {
    const alreadySorted = { a: 1, b: [1, 2, { c: "plain" }] };
    expect(sortObjectKeysPreservingStrings(alreadySorted)).toBe(alreadySorted);

    const unsorted = { z: '{"b":1,"a":2}', a: 0 };
    expect(sortObjectKeysPreservingStrings(unsorted)).toEqual({
      a: 0,
      z: '{"a":2,"b":1}',
    });
  });
});
