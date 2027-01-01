import { type ModelMessage, modelMessageSchema } from "ai";
import { mapInSlices } from "next-vibe/core/utils/concurrency";
import type { JsonValue } from "next-vibe/core/utils/json";

export type MessageNormalizationPhase =
  | "messageJsonEncoding"
  | "messageJsonValidation";

const stringReference = "\u0000";
const largeStringLength = 4096;
const parsePromptJson: (
  text: string,
  reviver?: (key: string, value: JsonValue) => JsonValue | undefined,
) => JsonValue = JSON.parse;

interface EncodedMessage {
  json: string;
  /** Bulky strings stay out of the JSON, which only refers to them. */
  strings: string[];
}

function encodeMessage(message: ModelMessage): EncodedMessage {
  const strings: string[] = [];
  const json = JSON.stringify(message, <T>(...[, value]: [string, T]) => {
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
  return { json, strings };
}

function decodeMessage({ json, strings }: EncodedMessage): JsonValue {
  return strings.length === 0
    ? parsePromptJson(json)
    : parsePromptJson(json, (...[, value]) => {
        return typeof value === "string" && value.startsWith(stringReference)
          ? strings[Number(value.slice(stringReference.length))]
          : value;
      });
}

/**
 * Keep JSON normalization for tool output, without copying bulky strings. A
 * long chat has hundreds of messages, so other requests run in between.
 */
export async function sanitizeStepMessages(
  messages: ModelMessage[],
  startPhase: (phase: MessageNormalizationPhase) => (() => void) | undefined,
): Promise<ModelMessage[]> {
  const endEncoding = startPhase("messageJsonEncoding");
  const encoded = await mapInSlices(messages, encodeMessage);
  endEncoding?.();

  const endValidation = startPhase("messageJsonValidation");
  const parsed = await mapInSlices(
    encoded,
    (message) => modelMessageSchema.safeParse(decodeMessage(message)).data,
  );
  endValidation?.();
  const valid = parsed.filter((message) => message !== undefined);
  return valid.length === messages.length ? valid : messages;
}
