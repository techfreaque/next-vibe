import "server-only";

import { asSchema, type ModelMessage, type ToolSet } from "ai";

import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { tokenCalibrationForCreator } from "./token-calibration";
import {
  estimateInputTokens,
  estimateModelMessageTokens,
  estimateTextTokens,
} from "./token-estimator";

export type RequestInputRoute = Pick<
  ChatModelOption,
  "apiProvider" | "providerModel"
> &
  Partial<Pick<ChatModelOption, "provider">>;

/** Resolve the same JSON Schema the SDK sends, including lazy schemas. */
export async function estimateRequestToolTokens(
  tools?: ToolSet,
): Promise<number> {
  if (!tools || Object.keys(tools).length === 0) {
    return 0;
  }
  const serialized = await Promise.all(
    Object.entries(tools).map(async ([name, tool]) => ({
      type: tool.type === "provider" ? "provider" : "function",
      name,
      description: tool.description,
      strict: tool.strict,
      inputExamples: tool.inputExamples,
      ...(tool.type === "provider"
        ? { id: tool.id, args: tool.args }
        : { inputSchema: await asSchema(tool.inputSchema).jsonSchema }),
    })),
  );
  return estimateRequestSchemaTokens(JSON.stringify(serialized));
}

/** JSON tool definitions and other structured prompt fields are denser than prose. */
export function estimateRequestSchemaTokens(json: string): number {
  return Math.max(Math.ceil(json.length / 2.5), estimateTextTokens(json, 2.5));
}

/** Count each message independently so dropping a message removes its full estimate. */
export function estimateRequestMessageTokens(
  messages: ModelMessage[],
  route?: RequestInputRoute,
): number {
  const calibration = tokenCalibrationForCreator(route?.provider);
  const parasail =
    route?.apiProvider === ApiProvider.UNCENSORED_AI &&
    route.providerModel === "uncensored-lm";
  return messages.reduce((total, message) => {
    const flat = estimateInputTokens([message], "", undefined);
    const script = estimateModelMessageTokens([message], calibration);
    // The provider adds role/turn framing around the message content.
    return (
      total + Math.max(flat, parasail ? Math.ceil(script * 1.2) : script) + 4
    );
  }, 0);
}

/** Estimate the prepared prompt without counting a binary encoding as model text. */
export async function estimateRequestInputTokens(params: {
  messages: ModelMessage[];
  systemPrompt?: string;
  tools?: ToolSet;
  route?: RequestInputRoute;
}): Promise<number> {
  const { messages, systemPrompt, tools, route } = params;
  const prompt: ModelMessage[] = systemPrompt
    ? [{ role: "system", content: systemPrompt }, ...messages]
    : messages;
  return (
    estimateRequestMessageTokens(prompt, route) +
    (await estimateRequestToolTokens(tools))
  );
}
