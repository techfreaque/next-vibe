import "server-only";

import { asSchema, type ModelMessage, type ToolSet } from "ai";

import { ApiProvider } from "../../../models/models";
import type { ChatModelOption } from "../../models";
import { tokenCalibrationForCreator } from "../billing/token-calibration";
import {
  estimateInputTokens,
  estimateModelMessageTokens,
  estimateTextTokens,
} from "../billing/token-estimator";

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

interface CachedMessageTokens {
  readonly content: ModelMessage["content"];
  readonly contentLength: number;
  readonly byRoute: Map<string, number>;
}

const messageTokenCache = new WeakMap<ModelMessage, CachedMessageTokens>();

/** Count each message independently so dropping a message removes its full estimate. */
export function estimateRequestMessageTokens(
  messages: ModelMessage[],
  route?: RequestInputRoute,
): number {
  const calibration = tokenCalibrationForCreator(route?.provider);
  const parasail =
    route?.apiProvider === ApiProvider.UNCENSORED_AI &&
    route.providerModel === "uncensored-lm";
  const routeKey = `${calibration.latin}:${calibration.indic}:${parasail ? 1 : 0}`;
  return messages.reduce((total, message) => {
    const contentLength = Array.isArray(message.content)
      ? message.content.length
      : -1;
    let entry = messageTokenCache.get(message);
    if (
      !entry ||
      entry.content !== message.content ||
      entry.contentLength !== contentLength
    ) {
      entry = {
        content: message.content,
        contentLength,
        byRoute: new Map(),
      };
      messageTokenCache.set(message, entry);
    }
    let messageTokens = entry.byRoute.get(routeKey);
    if (messageTokens === undefined) {
      const flat = estimateInputTokens([message], "", undefined);
      const script = estimateModelMessageTokens([message], calibration);
      // The provider adds role/turn framing around the message content.
      messageTokens =
        Math.max(flat, parasail ? Math.ceil(script * 1.2) : script) + 4;
      entry.byRoute.set(routeKey, messageTokens);
    }
    return total + messageTokens;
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
