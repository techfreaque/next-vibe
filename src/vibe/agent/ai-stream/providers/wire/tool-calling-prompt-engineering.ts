/**
 * Shared utility functions for tool calling via prompt engineering
 * Used by providers that don't support native tool calling (Venice.ai, Uncensored.ai, etc.)
 */

import { z } from "zod";

import { EXECUTE_TOOL_ALIAS } from "../../../../execute-tool/constants";
import { CORTEX_WRITE_ALIAS } from "../../../cortex/constants";
import {
  IMAGE_EDIT_MODEL_CHOICE_GUIDANCE,
  IMAGE_GEN_ALIAS,
  IMAGE_TOOL_ARGUMENT_GUIDANCE,
} from "../../../media/image-generation/constants";
import { imageGenModelsAcceptingReference } from "../../../media/image-generation/models";
import { FETCH_URL_ALIAS } from "../../../tools/fetch-url-content/constants";
import FETCH_URL_DEFINITION from "../../../tools/fetch-url-content/definition";
import { WEB_SEARCH_ALIAS } from "../../../tools/web-search/constants";
import SEARCH_DEFINITION from "../../../tools/web-search/definition";
import { type CacheControl, cacheControlSchema } from "./prompt-cache";
import { stripEchoedToolResults } from "./prompt-tool-call-parser";

/**
 * OpenAI API Types
 */

type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };

export interface OpenAIMessage {
  role: string;
  content:
    | string
    | Array<{
        type: string;
        text?: string;
        cache_control?: CacheControl;
        [key: string]: JSONValue | undefined;
      }>
    | null;
  tool_calls?: OpenAIToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface OpenAIToolCall {
  index?: number;
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
}

export interface OpenAITool {
  type: string;
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, JSONValue>;
  };
}

const openAiContentPartSchema = z
  .object({
    type: z.string(),
    text: z.string().optional(),
    cache_control: cacheControlSchema.optional(),
  })
  .catchall(z.json());

const openAiToolCallSchema = z.object({
  index: z.number().optional(),
  id: z.string(),
  type: z.string(),
  function: z.object({
    name: z.string(),
    arguments: z.string(),
  }),
});

const openAiMessageSchema = z
  .object({
    role: z.string(),
    content: z.union([z.string(), z.array(openAiContentPartSchema), z.null()]),
    tool_calls: z.array(openAiToolCallSchema).optional(),
    tool_call_id: z.string().optional(),
    name: z.string().optional(),
  })
  .catchall(z.json());

const openAiToolSchema = z
  .object({
    type: z.string(),
    function: z.object({
      name: z.string(),
      description: z.string().optional(),
      parameters: z.record(z.string(), z.json()).optional(),
    }),
  })
  .catchall(z.json());

export const openAiRequestBodySchema = z
  .object({
    model: z.string(),
    messages: z.array(openAiMessageSchema),
    tools: z.array(openAiToolSchema).optional(),
    tool_choice: z.json().optional(),
    temperature: z.number().optional(),
    max_tokens: z.number().optional(),
    stream: z.boolean().optional(),
  })
  .catchall(z.json());

export {
  normalizePromptToolCalls,
  type ParsedToolCall,
  parseToolCalls,
} from "./prompt-tool-call-parser";

/**
 * Generate system prompt for tool calling instructions
 */
export function generateToolSystemPrompt(tools: OpenAITool[]): string {
  const toolNames = tools.map((t) => `"${t.function.name}"`).join(", ");
  const toolDescriptions = tools
    .map((tool) => {
      const func = tool.function;
      return `- ${func.name}: ${func.description || "No description"}
  Parameters: ${JSON.stringify(func.parameters || {}, null, 2)}`;
    })
    .join("\n\n");

  const offered = new Set(tools.map((tool) => tool.function.name));
  // A new picture, never an edit: the edit example taught two models to send
  // a reference nobody had given, 27 times on example.com itself (prod
  // 2026-12-13..24), and to models that take text only.
  const imageArguments = { prompt: "A goldfinch on a garden fence" };
  const hasImageTool = offered.has(IMAGE_GEN_ALIAS);
  const hasDispatcher = offered.has(EXECUTE_TOOL_ALIAS);
  const imageEditGuidance =
    hasImageTool || hasDispatcher
      ? `\nAn image edit requires a model that accepts an image. Known compatible model IDs: ${imageGenModelsAcceptingReference()
          .map((model) => model.id)
          .join(
            ", ",
          )}. Omit model to use automatic selection if no model was selected. If the selected model accepts text only, follow this rule for any edit. ${IMAGE_EDIT_MODEL_CHOICE_GUIDANCE} ${IMAGE_TOOL_ARGUMENT_GUIDANCE} If the edit needs several references, ask which one to use.`
      : "";
  const nativeImageGuidance = hasImageTool
    ? `\nCall ${IMAGE_GEN_ALIAS} directly as the name of the tool for image generation and edits.`
    : "";
  const dispatcherGuidance = hasDispatcher
    ? `\nCall a tool directly when its own schema is listed above. For other catalog tools, set name to ${EXECUTE_TOOL_ALIAS}. Its arguments object must contain toolName with the exact catalog name and input with that tool's actual fields. Include both fields on every call, including after an error. When essential details are missing, ask for them in a normal reply.`
    : "";
  const examples = [
    {
      name: WEB_SEARCH_ALIAS,
      arguments: SEARCH_DEFINITION.GET.examples.requests.default,
    },
    {
      name: FETCH_URL_ALIAS,
      arguments: FETCH_URL_DEFINITION.GET.examples.requests.default,
    },
    {
      name: CORTEX_WRITE_ALIAS,
      arguments: {
        path: "/memories/note.md",
        content: "User prefers dark mode.",
      },
    },
    // Show the direct call when its schema is offered and the dispatcher
    // envelope when the model discovers the image tool through the catalog.
    hasImageTool
      ? { name: IMAGE_GEN_ALIAS, arguments: imageArguments }
      : {
          name: EXECUTE_TOOL_ALIAS,
          arguments: { toolName: IMAGE_GEN_ALIAS, input: imageArguments },
        },
  ]
    .filter((example) => offered.has(example.name))
    .map(
      (example) =>
        `\nExample: <tool_calls>${JSON.stringify([example])}</tool_calls>`,
    )
    .join("");
  return `You have access to the following tools (use EXACT names: ${toolNames}):

${toolDescriptions}

TOOL CALLING FORMAT (the only format that runs): wrap one complete JSON array in <tool_calls> and </tool_calls>.

RULES:
1. Inside the tags: only a JSON array of objects. Each object has name (an offered tool's exact name) and arguments (a JSON object filled with the tool's actual fields). No prose, no comments, no \`\`\` fences.
2. Never use another format: no "Tool calls:" or "[Tool Calls]" header, no \`\`\`json block, no <tool_call> or <function=...> tags. Those are shown to the user as text and do nothing.
3. Calls that do not need each other's result go into the ONE array together. A call that builds on another one (change, run or link a file that an earlier call has to read or write first) waits for that result: send it in your next reply. Text for the user goes BEFORE the block; write nothing after </tool_calls>.
4. Results arrive later as "[Tool Result for ...]" messages. Only you see them: never describe or invent results before they arrive, and never copy a "[Tool Result for ...]" block or its JSON into your reply. Tell the user what it means in plain words.
5. For a request that needs a media tool, use an available tool or explain that the requested operation is unavailable.
6. No tool needed: answer normally, without the block.

After a result: answer if you have enough, otherwise call again with different arguments (never repeat the exact same call). Use only the listed tool names and their declared parameters.${dispatcherGuidance}${nativeImageGuidance}${imageEditGuidance}${examples}`;
}

/** Kept for reading tool validation receipts from older provider requests. */
export const LEGACY_USER_TOOL_FORMAT_REMINDER =
  "[Tool format: this note is from the app, not from the user. Reply to the message above it. If the reply needs no tool, write it as normal text. If it needs a tool, enclose a complete JSON array in <tool_calls> tags, give each call the exact tool name and an arguments object with actual values, copy the structure of the tool examples, and stop after the closing tag.]";

export const TOOL_FORMAT_REMINDER =
  "Answer the latest user request. If a tool is needed, follow the tool calling format and examples above. If no tool is needed, write a normal reply.";

function withReminder(message: OpenAIMessage): OpenAIMessage {
  const content = message.content;
  if (Array.isArray(content)) {
    return {
      ...message,
      content: [
        ...content,
        { type: "text", text: `\n\n${TOOL_FORMAT_REMINDER}` },
      ],
    };
  }
  return {
    ...message,
    content: `${content ?? ""}\n\n${TOOL_FORMAT_REMINDER}`,
  };
}

/**
 * Move system notes that follow the last user or tool turn ahead of it.
 *
 * The turn setup ends every prompt with system notes. Prompt-engineered models
 * then stopped after announcing a call or echoed the tool result, and the
 * user or tool turn had to remain last (T-203).
 */
export function keepLastUserTurnLast(
  messages: OpenAIMessage[],
): OpenAIMessage[] {
  const end = messages.findLastIndex(({ role }) => role !== "system") + 1;
  // Native tool results must directly follow their call: that call and all
  // its results move as one turn.
  const start =
    messages[end - 1]?.role === "tool"
      ? messages.findLastIndex(({ role }) => role === "assistant")
      : end - 1;
  const lastRole = messages[end - 1]?.role;
  const isTurn = lastRole === "user" || lastRole === "tool";
  if (!isTurn || start < 0 || end === messages.length) {
    return messages;
  }
  return [
    ...messages.slice(0, start),
    ...messages.slice(end),
    ...messages.slice(start, end),
  ];
}

/** Keep app instructions in the nearest system message before the user turn. */
function placeSystemToolFormatReminder(
  input: OpenAIMessage[],
): OpenAIMessage[] {
  const messages = keepLastUserTurnLast(input);
  if (messages.at(-1)?.role !== "user") {
    return messages;
  }
  const index = messages.findLastIndex(({ role }) => role === "system");
  return messages.map((message, position) =>
    position === index ? withReminder(message) : message,
  );
}

/**
 * Convert "developer" role messages to "system" role for API compatibility
 */
export function convertDeveloperToSystemMessages(
  messages: OpenAIMessage[],
): OpenAIMessage[] {
  return messages.map((msg) => {
    if (msg.role === "developer") {
      return { ...msg, role: "system" };
    }
    return msg;
  });
}

/**
 * Convert "tool" role messages to "user" role for API compatibility
 * Also converts assistant tool_calls from OpenAI format to prompt engineering format
 * Used by APIs that only support user, system, and assistant roles
 */
export function convertToolMessagesToUserMessages(
  messages: OpenAIMessage[],
): OpenAIMessage[] {
  return messages.map((original) => {
    // A reply that echoed a tool result (stored before the stream filter
    // existed) would teach the model to echo again: show it without the echo.
    const msg =
      original.role === "assistant"
        ? withoutEchoedToolResults(original)
        : original;
    if (
      msg.role === "assistant" &&
      msg.tool_calls &&
      msg.tool_calls.length > 0
    ) {
      // Convert OpenAI tool_calls format back to our <tool_calls> prompt format
      const toolCallsArray = msg.tool_calls.map((tc) => {
        const parsedArgs = z
          .json()
          .safeParse(JSON.parse(tc.function.arguments));
        return {
          id: tc.id,
          name: tc.function.name,
          arguments: parsedArgs.success ? parsedArgs.data : {},
        };
      });

      const toolCallsJson = JSON.stringify(toolCallsArray, null, 2);
      const content = msg.content || "";

      return {
        role: "assistant",
        content: Array.isArray(content)
          ? [
              ...content,
              {
                type: "text",
                text: `\n<tool_calls>\n${toolCallsJson}\n</tool_calls>`,
              },
            ]
          : `${content}\n<tool_calls>\n${toolCallsJson}\n</tool_calls>`,
      };
    }

    if (msg.role === "tool") {
      const toolCallId = msg.tool_call_id || "unknown";
      const result = msg.content || "Tool execution completed";

      return {
        role: "user",
        content: Array.isArray(result)
          ? [
              { type: "text", text: `[Tool Result for ${toolCallId}]\n` },
              ...result,
            ]
          : `[Tool Result for ${toolCallId}]\n${result}`,
      };
    }

    return msg;
  });
}

function withoutEchoedToolResults(message: OpenAIMessage): OpenAIMessage {
  const content = message.content;
  if (typeof content === "string") {
    const echo = stripEchoedToolResults(content, 0, true);
    return echo.stripped > 0 ? { ...message, content: echo.content } : message;
  }
  if (!Array.isArray(content)) {
    return message;
  }
  let changed = false;
  const parts = content.map((part) => {
    if (part.type !== "text" || typeof part.text !== "string") {
      return part;
    }
    const echo = stripEchoedToolResults(part.text, 0, true);
    if (echo.stripped === 0) {
      return part;
    }
    changed = true;
    return { ...part, text: echo.content };
  });
  return changed ? { ...message, content: parts } : message;
}

/**
 * Inject tool calling instructions into the first system message
 */
export function injectToolInstructions(
  messages: OpenAIMessage[],
  tools: OpenAITool[],
  cacheTools?: ReadonlyMap<string, CacheControl>,
): OpenAIMessage[] {
  const toolSystemPrompt = generateToolSystemPrompt(tools);
  // These models receive tool definitions as text. Preserve a client breakpoint
  // on the last marked definition inside that synthetic system message.
  const marked = tools.filter((tool) => cacheTools?.has(tool.function.name));
  const toolParts: Exclude<OpenAIMessage["content"], string | null> = [];
  let cursor = 0;
  for (const tool of marked) {
    const start = toolSystemPrompt.indexOf(`- ${tool.function.name}: `, cursor);
    if (start < 0) {
      continue;
    }
    const params = JSON.stringify(tool.function.parameters || {}, null, 2);
    const paramStart = toolSystemPrompt.indexOf(`Parameters: ${params}`, start);
    if (paramStart < 0) {
      continue;
    }
    const end = paramStart + "Parameters: ".length + params.length;
    toolParts.push({
      type: "text",
      text: toolSystemPrompt.slice(cursor, end),
      cache_control: cacheTools?.get(tool.function.name),
    });
    cursor = end;
  }
  toolParts.push({ type: "text", text: toolSystemPrompt.slice(cursor) });
  const firstSystemIdx = messages.findIndex((msg) => msg.role === "system");

  if (firstSystemIdx !== -1) {
    // Append to existing system message
    const existingContent = messages[firstSystemIdx].content;
    const contentStr =
      typeof existingContent === "string" ? existingContent : "";
    const updatedMessages = [...messages];
    updatedMessages[firstSystemIdx] = {
      ...messages[firstSystemIdx],
      content:
        Array.isArray(existingContent) || marked.length
          ? [
              ...(Array.isArray(existingContent)
                ? existingContent
                : [{ type: "text", text: contentStr }]),
              { type: "text", text: "\n\n" },
              ...toolParts,
            ]
          : `${contentStr}\n\n${toolSystemPrompt}`,
    };
    return placeSystemToolFormatReminder(updatedMessages);
  }

  // No system message found, add one at the beginning
  return placeSystemToolFormatReminder([
    {
      role: "system",
      content: marked.length ? toolParts : toolSystemPrompt,
    },
    ...messages,
  ]);
}
