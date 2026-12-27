import { type ModelMessage, modelMessageSchema } from "ai";
import type { JsonValue } from "next-vibe/core/utils/json";
import { z } from "zod";

export type MessageNormalizationPhase =
  | "messageJsonEncoding"
  | "messageJsonValidation";

const promptSchema = z.array(modelMessageSchema);
const stringReference = "\u0000";
const largeStringLength = 4096;
const parsePromptJson: (
  text: string,
  reviver?: (key: string, value: JsonValue) => JsonValue | undefined,
) => JsonValue = JSON.parse;

/** Keep JSON normalization for tool output, without copying bulky strings. */
export function sanitizeStepMessages(
  messages: ModelMessage[],
  startPhase: (phase: MessageNormalizationPhase) => (() => void) | undefined,
): ModelMessage[] {
  const endEncoding = startPhase("messageJsonEncoding");
  const strings: string[] = [];
  const encoded = JSON.stringify(messages, <T>(...[, value]: [string, T]) => {
    if (
      typeof value !== "string" ||
      (value.length < largeStringLength && !value.startsWith(stringReference))
    ) {
      return value;
    }

    // The encoder also saves short strings beginning with the marker, so
    // every marker seen by the decoder was generated in this call.
    const reference = stringReference + strings.length;
    strings.push(value);
    return reference;
  });
  endEncoding?.();

  const endValidation = startPhase("messageJsonValidation");
  const decoded =
    strings.length === 0
      ? parsePromptJson(encoded)
      : parsePromptJson(encoded, (...[, value]) => {
          return typeof value === "string" && value.startsWith(stringReference)
            ? strings[Number(value.slice(stringReference.length))]
            : value;
        });
  const parsed = promptSchema.safeParse(decoded);
  endValidation?.();
  return parsed.data ?? messages;
}
