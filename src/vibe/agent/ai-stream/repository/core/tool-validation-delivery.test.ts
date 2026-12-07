import { expect, it } from "bun:test";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import { scopedTranslation } from "../../stream/i18n";
import {
  toolValidationReceipt,
  wireToolValidationReceipts,
} from "./tool-validation-delivery";

const { t } = scopedTranslation.scopedT("en-US");
const refusal = fail({
  message: t("errors.toolExecutionErrorDetail", {
    error: "The model chroma does not accept reference images.",
  }),
  errorType: ErrorResponseTypes.BAD_REQUEST,
});
const sdkError =
  "Invalid input for tool generate_image: JSON parsing failed: Text: {\"prompt\": \"A lighthouse.\nError message: Unterminated string";

it("reads native tool results and the user text of prompt-engineered tools", () => {
  expect(
    wireToolValidationReceipts({
      model: "uncensored-lm",
      messages: [
        { role: "user", content: "Draw a lighthouse from my photo." },
        { role: "tool", tool_call_id: "call-native", content: JSON.stringify(refusal) },
        // tool-calling-prompt-engineering.ts sends results as user text.
        {
          role: "user",
          content: `[Tool Result for call-markup]\n${JSON.stringify(refusal)}`,
        },
        {
          role: "user",
          content: [
            { type: "text", text: "[Tool Result for call-unfinished]\n" },
            { type: "text", text: sdkError },
          ],
        },
      ],
    }),
  ).toEqual([
    toolValidationReceipt("call-native", "result", refusal.message),
    toolValidationReceipt("call-markup", "result", refusal.message),
    toolValidationReceipt("call-unfinished", "sdk", sdkError),
  ]);
});

it("ignores results that are not argument refusals", () => {
  expect(
    wireToolValidationReceipts({
      model: "glm-5.3-uncensored",
      messages: [
        {
          role: "tool",
          tool_call_id: "call-paid",
          content: JSON.stringify(
            fail({
              message: t("errors.toolExecutionError"),
              errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            }),
          ),
        },
        { role: "user", content: "[Tool Result for call-text]\nDone." },
        { role: "assistant", content: `[Tool Result for call-echo]\n${sdkError}` },
      ],
    }),
  ).toEqual([]);
});
