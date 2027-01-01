/**
 * GET and POST /v1/tools: the media tools and ai-run of the chat, callable
 * with an API key. The list carries the schema the MCP server shows for each
 * tool; a call runs the same endpoint the chat runs, billed to the key's
 * account. `@next-vibe/mcp` is the client this surface exists for.
 */

import "server-only";

import { DEFAULT_CHAT_MODEL_SELECTION } from "next-vibe/agent/ai-stream/constants";
import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  buildStorageFilePath,
  findStorageUrls,
  parseStorageFileRef,
  replaceStorageUrls,
} from "next-vibe/agent/chat/storage/storage-url";
import { ChatFileRepository } from "next-vibe/agent/chat/threads/files/[threadId]/[filename]/repository";
import { getUnavailableModelIds } from "next-vibe/agent/models/all-models";
import { FETCH_URL_SHORT_ALIAS } from "next-vibe/agent/tools/fetch-url-content/constants";
import { WEB_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/constants";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  createStreamingResponse,
  type StreamingResponse,
} from "next-vibe/core/route/response.schema";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { runEndpointByName } from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { endpointToMCPTool } from "next-vibe/platforms/mcp/server/converter";
import type { MCPTool } from "next-vibe/platforms/mcp/types";
import { Platform } from "next-vibe/platforms/platforms";

import { recordKeySpend } from "@/api-keys/spend";
import { toLedgerCredits } from "@/credits/precision";
import {
  type CallBudget,
  runWithApiKeyUsageChannel,
  runWithCallBudget,
} from "@/credits/usage-channel-context";
import { getEndpoint } from "@/generated/endpoints/endpoint";

import { scopedTranslation, type V1T } from "../i18n";
import { PRICE_CONFIRMATION_REQUIRED } from "../shared/constants";
import { v1Error } from "../shared/errors";
import { gateApiKeyRequest } from "../shared/gate";
import {
  mediaToolContext,
  signedMediaUrl,
  v1ErrorFromToolFailure,
} from "../shared/media";
import { openAiErrorResponse, openAiJson } from "../shared/openai";
import { V1_AI_RUN_FIELDS, V1_TOOL_ALIASES } from "./constants";
import type { V1ToolCallRequestOutput } from "./definition";

const CATALOGUE_TTL_MS = 5 * 60_000;
/**
 * Proxies in front of us cut a response that sends nothing for about 100
 * seconds. JSON allows leading spaces, so a slow call sends one regularly.
 */
const FIRST_BYTE_MS = 25_000;
const KEEPALIVE_MS = 15_000;

const V1_MEDIA_URL =
  /(?:https?:\/\/[^\s"'<>()]+)?\/api\/[A-Za-z-]+\/v1\/media\/([\w-]+)\/([\w.-]+)(?:\?[^\s"'<>()]*)?/g;

const catalogues = new Map<
  CountryLanguage,
  { until: number; tools: Promise<MCPTool[]> }
>();

/**
 * An agent takes the model of ai-run from a skill or favorite, so MCP hides
 * the field. Whoever calls with an API key picks a model like on /v1/chat.
 */
function platformOf(alias: string): Platform {
  return alias === AI_RUN_ALIAS ? Platform.NEXT_API : Platform.MCP;
}

async function buildCatalogue(locale: CountryLanguage): Promise<MCPTool[]> {
  const { t } = scopedTranslation.scopedT(locale);
  const unavailable = getUnavailableModelIds(await getEnvAvailability());
  const tools: MCPTool[] = [];
  for (const alias of V1_TOOL_ALIASES) {
    const endpoint = await getEndpoint(alias);
    if (!endpoint) {
      continue;
    }
    const tool = endpointToMCPTool(
      endpoint,
      locale,
      [UserPermissionRole.CUSTOMER],
      unavailable,
      platformOf(alias),
    );
    if (alias === AI_RUN_ALIAS) {
      const { model, ...fields } = Object.fromEntries(
        Object.entries(tool.inputSchema.properties ?? {}).filter(([field]) =>
          V1_AI_RUN_FIELDS.includes(field),
        ),
      );
      tool.inputSchema = {
        type: "object",
        properties: {
          ...fields,
          ...(typeof model === "object"
            ? { model: { ...model, description: t("tools.aiRunModel") } }
            : {}),
        },
      };
      tool.inputSchema.required = ["prompt"];
    }
    tools.push({ ...tool, name: alias });
  }
  return tools;
}

function catalogue(locale: CountryLanguage): Promise<MCPTool[]> {
  const cached = catalogues.get(locale);
  if (cached && cached.until > Date.now()) {
    return cached.tools;
  }
  const tools = buildCatalogue(locale);
  catalogues.set(locale, { until: Date.now() + CATALOGUE_TTL_MS, tools });
  tools.catch(() => catalogues.delete(locale));
  return tools;
}

/** Every text of a value, changed by `change`; the shape stays. */
function mapTexts(
  value: WidgetData,
  change: (text: string) => string,
): WidgetData {
  if (typeof value === "string") {
    return change(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => mapTexts(item, change));
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, mapTexts(item, change)]),
    );
  }
  return value;
}

/**
 * A link this API returned names a stored file. The tools read that file
 * with the permissions of the key's account, whoever holds the link.
 */
export function withStoredFiles(text: string): string {
  return text.startsWith("data:")
    ? text
    : text.replace(V1_MEDIA_URL, (...[, threadId, filename]: string[]) =>
        buildStorageFilePath(threadId, filename),
      );
}

/**
 * A signed link opens the file for whoever holds it, and a result can quote
 * any link. Only files the key's account may read are signed.
 */
export async function withSignedLinks(
  value: WidgetData,
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  request: Request | undefined,
): Promise<WidgetData> {
  const links = new Set<string>();
  mapTexts(value, (text) => {
    for (const url of findStorageUrls(text)) {
      links.add(url);
    }
    return text;
  });
  const signed = new Map<string, string>();
  for (const url of links) {
    const ref = parseStorageFileRef(url);
    const lookup =
      ref &&
      (await ChatFileRepository.getFileSourceWithReason(
        ref,
        user,
        logger,
        locale,
        undefined,
        "v1-tools",
      ));
    if (lookup?.source) {
      signed.set(url, signedMediaUrl(url, request));
    }
  }
  return mapTexts(value, (text) =>
    replaceStorageUrls(text, (url) => signed.get(url) ?? url),
  );
}

/** ai-run as a key may start it: answers, searches and reads pages. */
function aiRunInput(input: Record<string, WidgetData>): {
  [field: string]: WidgetData;
} {
  return {
    ...input,
    ...(input["model"] || input["skill"] || input["favoriteId"]
      ? {}
      : { model: DEFAULT_CHAT_MODEL_SELECTION.manualModelId }),
    availableTools: [
      { toolId: WEB_SEARCH_ALIAS },
      { toolId: FETCH_URL_SHORT_ALIAS },
    ],
    excludeMemories: true,
    rootFolderId: DefaultFolderId.BACKGROUND,
  };
}

/** Sends the answer when it is ready, and spaces while a slow one runs. */
async function keptAlive(
  answer: Promise<StreamingResponse>,
): Promise<StreamingResponse> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const early = await Promise.race([
    answer,
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), FIRST_BYTE_MS);
    }),
  ]);
  clearTimeout(timer);
  if (early) {
    return early;
  }
  const encoder = new TextEncoder();
  let beat: ReturnType<typeof setInterval> | undefined;
  return createStreamingResponse(
    new Response(
      new ReadableStream<Uint8Array>({
        async start(controller): Promise<void> {
          let open = true;
          const send = (text: string): void => {
            try {
              controller.enqueue(encoder.encode(text));
            } catch {
              // The client hung up; the paid work still finishes and books.
              open = false;
              clearInterval(beat);
            }
          };
          send(" ");
          beat = setInterval(() => send(" "), KEEPALIVE_MS);
          const text = await (await answer).response.text();
          clearInterval(beat);
          if (open) {
            send(text);
          }
          if (open) {
            controller.close();
          }
        },
        cancel(): void {
          clearInterval(beat);
        },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store, no-transform",
          "X-Accel-Buffering": "no",
        },
      },
    ),
  );
}

export class V1ToolsRepository {
  static async list(
    locale: CountryLanguage,
    t: V1T,
    logger: EndpointLogger,
  ): Promise<StreamingResponse> {
    try {
      return openAiJson({
        object: "list",
        data: (await catalogue(locale)).map((tool) => ({
          name: tool.name,
          description: tool.description ?? "",
          input_schema: WidgetDataSchema.parse(tool.inputSchema),
        })),
      });
    } catch (error) {
      logger.error("[v1/tools] Could not list the tools", parseError(error));
      return openAiErrorResponse(
        v1Error(500, t("tools.errors.listFailed"), "server_error", null),
      );
    }
  }

  static async call(params: {
    data: V1ToolCallRequestOutput;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    request: Request | undefined;
    t: V1T;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<StreamingResponse> {
    const { data, user, locale, logger, request, t } = params;
    const gate = await gateApiKeyRequest(user, request, locale, t, logger);
    if (!gate.ok) {
      return openAiErrorResponse(gate.error);
    }
    const tool = (await catalogue(locale)).find(
      (entry) => entry.name === data.tool,
    );
    if (!tool) {
      return openAiErrorResponse(
        v1Error(
          404,
          t("tools.errors.unknownTool", { tool: data.tool }),
          "not_found_error",
          "tool_not_found",
          "tool",
        ),
      );
    }
    const fields = Object.keys(tool.inputSchema.properties ?? {});
    const unknown = Object.keys(data.input).find(
      (field) => !fields.includes(field),
    );
    if (unknown) {
      return openAiErrorResponse(
        v1Error(
          400,
          t("tools.errors.unknownField", {
            field: unknown,
            tool: tool.name,
            fields: fields.join(", "),
          }),
          "invalid_request_error",
          "unknown_parameter",
          `input.${unknown}`,
        ),
      );
    }
    const input = Object.fromEntries(
      Object.entries(data.input).map(([field, value]) => [
        field,
        mapTexts(value, withStoredFiles),
      ]),
    );
    const budget: CallBudget = {
      maxCredits: data.max_credits ?? Number.POSITIVE_INFINITY,
      chargedCredits: 0,
    };
    const run = async (): Promise<StreamingResponse> => {
      const result = await runWithApiKeyUsageChannel(gate.key.id, () =>
        runWithCallBudget(budget, () =>
          runEndpointByName({
            toolName: tool.name,
            input: tool.name === AI_RUN_ALIAS ? aiRunInput(input) : input,
            user: gate.user,
            locale,
            logger,
            toolExecutionContext: mediaToolContext(
              params.toolExecutionContext,
              params.toolExecutionContext.abortSignal,
              tool.name === AI_RUN_ALIAS ? undefined : crypto.randomUUID(),
            ),
            platform: platformOf(tool.name),
          }),
        ),
      );
      const charged = toLedgerCredits(budget.chargedCredits);
      await recordKeySpend(gate.key.id, charged, logger);
      if (!result.success) {
        return openAiErrorResponse(
          budget.refusedCredits === undefined
            ? v1ErrorFromToolFailure(result)
            : {
                ...v1Error(
                  402,
                  result.message,
                  "invalid_request_error",
                  PRICE_CONFIRMATION_REQUIRED,
                  "max_credits",
                ),
                credits: toLedgerCredits(budget.refusedCredits),
              },
        );
      }
      return openAiJson({
        object: "tool.result",
        tool: tool.name,
        result: await withSignedLinks(
          result.data,
          gate.user,
          locale,
          logger,
          request,
        ),
        credits_charged: charged,
      });
    };
    return keptAlive(run());
  }
}
