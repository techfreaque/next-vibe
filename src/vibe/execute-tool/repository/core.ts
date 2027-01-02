/**
 * Execute-tool CORE — the low-level route executor every platform converges on.
 *
 * LEAN BY CONTRACT: this module's import graph must stay minimal (platform
 * enum, i18n, response schema, generated-endpoint lookup). It pulls in NONE of
 * execute-tool's orchestration (guards / local / remote / completion) — the
 * next-route hot path, where the handler and definition are already loaded,
 * uses it (via `preloadedHandler`) without dragging the executor graph into the
 * route bundle. Orchestration (callback modes, transports, task lifecycle)
 * layers on top in ./index.ts.
 *
 * Called only from inside execute-tool (index + handlers) — external code
 * goes through RouteExecuteRepository.execute / runInProcessTyped.
 */

import "server-only";

import { createHash } from "node:crypto";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { scopedTranslation as systemScopedTranslation } from "next-vibe/core/i18n/shared";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import {
  getCanonicalMethodRouteHint,
  getFullPath,
  getGluedSuffixAliasHint,
  getPreferredName,
  getReadAliasHint,
} from "../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { TranslatedKeyType } from "../../core/i18n/core/scoped-translation";
import type { GenericHandlerBase } from "../../core/route/handler";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  isContentResponse,
  isFileResponse,
  isStreamingResponse,
  success,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { parseError } from "../../core/utils/parse-error";
import type { JwtPayloadType } from "../../identity/auth/types";
import { foreignScriptRejectionOutcome } from "../../logger/http-refusal";
import {
  copyHttpFailureSource,
  httpCallerForLogger,
  httpFailureSource,
  httpRefusalOccurrenceForLogger,
  httpValidationEvidence,
  logRejectedAuthorityKeys,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import { isCliPlatform, Platform } from "../../platforms/platforms";
import { scopedTranslation as executeToolScopedTranslation } from "../i18n";
import {
  auditInputKeys,
  isEveryKeyUnknown,
  splitUrlPathArgs,
} from "./input-keys";
import {
  createPaidCallDedupe,
  paidCallKey,
  withZeroCreditCost,
} from "./paid-call-dedupe";
import { toAiToolResult } from "./result-ai-parts";

/** Identical paid calls in one thread/turn run once (see ./paid-call-dedupe). */
const paidCalls =
  createPaidCallDedupe<Awaited<ReturnType<GenericHandlerBase>>>();

/** Registered names a refused tool name holds, for the log; never run. */
function registeredNamesInside(toolName: string): string[] {
  return [
    ...new Set(
      toolName
        .split(/[^a-z0-9_-]+/i)
        .filter((segment) => typeof getFullPath(segment) === "string"),
    ),
  ].slice(0, 4);
}

/** Registered tool names that stand alone between markup in a tool name. */
function markupAliases(toolName: string): string[] {
  if (!/[<>]/.test(toolName)) {
    return [];
  }
  return [
    ...new Set(
      toolName
        .split(/[<>]/)
        .filter(
          (segment) =>
            /^[a-z][a-z0-9_-]*$/i.test(segment) &&
            typeof getFullPath(segment) === "string",
        ),
    ),
  ];
}

export class RouteExecutionExecutor {
  /** Show callers registered alternatives allowed in their execution context. */
  private static async catalogMiss(params: {
    toolName: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    platform: Platform;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<{ message: TranslatedKeyType; closestTools: string[] }> {
    const { ExecuteToolGuards } = await import("./guards");
    const { toolExecutionContext: context, ...call } = params;
    return ExecuteToolGuards.unknownToolMessage({
      ...call,
      rootFolderId: context.rootFolderId,
      permissions: await ExecuteToolGuards.resolveToolPermissions({
        favoriteId: context.favoriteId,
        memoryDisabled: context.memoryDisabled,
        skillId: context.skillId,
        availableToolsOverride: context.availableToolsOverride,
        pinnedToolsOverride: context.pinnedToolsOverride,
        user: params.user,
        rootFolderId: context.rootFolderId,
        logger: params.logger,
        applyAiPreferences: params.platform === Platform.AI,
      }),
    });
  }

  /**
   * Execute generic handler - THE method ALL platforms use
   * toolName is the full path with method or alias - no parsing needed
   *
   * Standard handler signature: { data, urlPathParams, user, locale, logger, platform }
   *
   * urlPathParams is optional. When omitted (AI / MCP / run paths), args are
   * automatically split from `data` using the endpoint's requestUrlPathParamsSchema.
   * Callers that already have pre-split params (CLI) can pass urlPathParams directly.
   */
  public static async executeGenericHandler<TResult = never>(params: {
    toolName: string;
    data: Record<string, WidgetData>;
    /** Pre-split URL path params. If omitted, auto-split from data. */
    urlPathParams?: Record<string, WidgetData>;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    platform: Platform;
    /** Stream context - rootFolderId, threadId, aiMessageId, etc. */
    toolExecutionContext: ToolExecutionContext;
    /** Pre-loaded route handler - avoids a second dynamic import when caller already loaded it */
    preloadedHandler?: GenericHandlerBase | null;
    /** Task row ID when the handler runs as a tracked async task (goroutine) */
    cronTaskId?: string;
  }): Promise<ResponseType<Record<string, WidgetData> | TResult>> {
    const { t } = systemScopedTranslation.scopedT(params.locale);
    // Some AI providers mangle tool names: underscores instead of hyphens, or
    // leading/trailing whitespace (e.g. " execute-tool", "execute_tool").
    // Normalize before lookup so the model variant doesn't matter — but only
    // as a fallback: canonical ids (`user_public_signup_POST`) ARE underscored.
    const trimmedToolName = getPreferredName(params.toolName.trim());
    const hyphenatedToolName = trimmedToolName.replaceAll("_", "-");
    const underscoredToolName = trimmedToolName.replaceAll("-", "_");
    let effectiveToolName = trimmedToolName;
    try {
      let handlerResult = params.preloadedHandler ?? null;
      if (params.preloadedHandler === undefined) {
        // Retry with a short backoff: concurrent dynamic imports of a large
        // cyclic route graph can observe a PARTIAL module namespace (`.tools`
        // still undefined → TypeError) while another import of the same graph
        // is mid-evaluation. A beat later the fully-evaluated module is cached
        // and the same import succeeds.
        const { getRouteHandler, isRouteExcludedFromBuild } =
          await import("@/generated/routes/handlers");
        // Bundle-ignored routes (WEB_OFF, fs-scanning tools) are not part of
        // the Next.js server build: importing them can only fail with a
        // module-resolution error. Answer as the platform gate would.
        if (
          isRouteExcludedFromBuild(trimmedToolName) ||
          isRouteExcludedFromBuild(hyphenatedToolName) ||
          isRouteExcludedFromBuild(underscoredToolName) ||
          isRouteExcludedFromBuild(`vibe_${trimmedToolName}`)
        ) {
          params.logger.warn(
            "[Route Execution Executor] Tool not part of this server build",
            { toolName: params.toolName, platform: params.platform },
          );
          return withRouteFailureSource(
            fail({
              message: t("cli.vibe.errors.routeUnavailableOnServer", {
                toolName: params.toolName,
              }),
              errorType: ErrorResponseTypes.FORBIDDEN,
            }),
            "endpoint-access",
            "tool-route-unavailable-on-server",
            {
              toolName: params.toolName,
              platform: params.platform,
            },
          );
        }
        // 8 attempts x 100ms backoff (2800ms total window). More, shorter
        // retries beat fewer, longer ones here: the partial-namespace window is
        // brief, so retrying sooner usually succeeds on attempt 2-3, while the
        // wider total window still covers a slow cold evaluation.
        for (let attempt = 0; attempt < 8; attempt++) {
          if (attempt > 0) {
            await new Promise((resolve) => {
              setTimeout(resolve, 100 * attempt);
            });
          }
          try {
            handlerResult = await getRouteHandler(trimmedToolName);
            if (!handlerResult && hyphenatedToolName !== trimmedToolName) {
              handlerResult = await getRouteHandler(hyphenatedToolName);
              if (handlerResult) {
                effectiveToolName = hyphenatedToolName;
              }
            }
            if (!handlerResult && underscoredToolName !== trimmedToolName) {
              handlerResult = await getRouteHandler(underscoredToolName);
              if (handlerResult) {
                effectiveToolName = underscoredToolName;
              }
            }
            // Canonical ids stored before the framework moved under src/vibe/
            // (graph nodes, skill tool lists) lack the "vibe_" segment, e.g.
            // "agent_chat_data-sources_chat-downvotes-total_POST". Resolve
            // them to the moved endpoint instead of failing the call.
            const legacyVibeToolName = `vibe_${trimmedToolName}`;
            if (!handlerResult && !trimmedToolName.startsWith("vibe_")) {
              handlerResult = await getRouteHandler(legacyVibeToolName);
              if (handlerResult) {
                effectiveToolName = legacyVibeToolName;
              }
            }
            // "<tool>-get" for a read tool registered as plain "<tool>" whose
            // siblings carry suffixes ("support-ticket-admin" beside
            // "-update" and "-reply"). The name is a guess the family's own
            // naming invites: naming the tool in the refusal (826bfea4b0)
            // did not stop new callers from making it (prod z1UjNyRkv3rR9BGD
            // recurred 12-19 11:18). getReadAliasHint only answers when the
            // base alias is the GET route of that same endpoint, so this
            // reaches the one read the caller meant, never another tool or
            // a write.
            const readAlias = handlerResult
              ? null
              : getReadAliasHint(trimmedToolName);
            if (readAlias) {
              handlerResult = await getRouteHandler(readAlias);
              if (handlerResult) {
                effectiveToolName = readAlias;
              }
            }
            // The name inside leftovers of the model's own call markup
            // ("<tag>rename-thread", prod VCl3oMioZeQV-hOx 2026-12-27). With
            // exactly one registered name and nothing but markup around it,
            // that is the tool it named; its arguments came separately and
            // are validated as always.
            const markedUpAlias =
              handlerResult || /[\s{}]/.test(trimmedToolName)
                ? []
                : markupAliases(trimmedToolName);
            if (markedUpAlias.length === 1 && markedUpAlias[0]) {
              handlerResult = await getRouteHandler(markedUpAlias[0]);
              if (handlerResult) {
                effectiveToolName = markedUpAlias[0];
              }
            }
            break;
          } catch (importError) {
            if (attempt === 7) {
              // oxlint-disable-next-line restricted-syntax -- re-throw into the existing catch
              throw importError;
            }
          }
        }
      }

      if (!handlerResult) {
        const { t: tCatalog } = executeToolScopedTranslation.scopedT(
          params.locale,
        );
        // "<tool>-get" for a tool whose read alias is plain "<tool>": name it,
        // so the caller's next call lands (prod: support-ticket-admin-get).
        const readAliasHint = getReadAliasHint(trimmedToolName);
        // "<alias>asconst": text glued onto a registered alias (a name copied
        // out of source). Name the alias it starts with.
        const gluedAliasHint = readAliasHint
          ? null
          : getGluedSuffixAliasHint(trimmedToolName);
        const hasAngleBracket = /[<>]/.test(trimmedToolName);
        const hasBrace = /[{}]/.test(trimmedToolName);
        const hasWhitespace = /\s/.test(trimmedToolName);
        const nameWithArguments =
          hasBrace && hasWhitespace
            ? /^[a-z][a-z0-9_-]*(?=\s+\{)/i.exec(trimmedToolName)?.[0]
            : undefined;
        const registeredNameBeforeArguments =
          nameWithArguments &&
          typeof getFullPath(nameWithArguments) === "string"
            ? nameWithArguments
            : undefined;
        // Retain catalog names only. A model may put its markup, a
        // placeholder or user text in the name, so the raw segments stay out.
        const angleBracketAliases = hasAngleBracket
          ? markupAliases(trimmedToolName).slice(0, 4)
          : undefined;
        const unknown =
          readAliasHint || gluedAliasHint || (hasBrace && hasWhitespace)
            ? null
            : await RouteExecutionExecutor.catalogMiss(params);
        return withRouteFailureSource(
          fail({
            message: readAliasHint
              ? tCatalog("errors.toolCatalogMissReadAlias", {
                  toolName: params.toolName,
                  suggestedTool: readAliasHint,
                })
              : gluedAliasHint
                ? tCatalog("errors.toolCatalogMissGluedAlias", {
                    toolName: params.toolName,
                    suggestedTool: gluedAliasHint,
                  })
                : (unknown?.message ??
                  tCatalog("errors.toolCatalogMissWithArguments", {
                    toolHelp: TOOL_HELP_ALIAS,
                  })),
            errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
          }),
          "handler-result",
          "tool-route-not-in-local-catalog",
          {
            lookupSource:
              params.preloadedHandler === null
                ? "preloaded-miss"
                : "generated-registry",
            hasExplicitPathParams: params.urlPathParams !== undefined,
            lookupPlatform: params.platform,
            requestedToolTag: createHash("sha256")
              .update(trimmedToolName)
              .digest("hex")
              .slice(0, 16),
            requestedToolLength: trimmedToolName.length,
            requestedToolHadOuterSpace: trimmedToolName !== params.toolName,
            requestedToolHasWhitespace: hasWhitespace,
            requestedToolHasNewline: /[\r\n]/.test(trimmedToolName),
            requestedToolStartsWithBrace: trimmedToolName.startsWith("{"),
            requestedToolHasBrace: hasBrace,
            ...(registeredNameBeforeArguments && {
              registeredNameBeforeArguments,
            }),
            requestedToolHasAngleBracket: hasAngleBracket,
            ...((hasBrace || hasAngleBracket) && {
              registeredNamesInName:
                registeredNamesInside(trimmedToolName).join(", "),
            }),
            ...(angleBracketAliases && {
              angleBracketAliasCandidates: angleBracketAliases,
              angleBracketAtStart: /^[<>]/.test(trimmedToolName),
              angleBracketAtEnd: /[<>]$/.test(trimmedToolName),
            }),
            requestedToolHasThinkClose: trimmedToolName.includes("</think>"),
            requestedToolHasToolCallTag:
              /<\/?(?:tool_calls?|function_calls?)\b/i.test(trimmedToolName),
            requestedToolHasArgKeyTag: /<arg_key\b/i.test(trimmedToolName),
            requestedToolHasSlash: trimmedToolName.includes("/"),
            canonicalMethodRouteHint:
              getCanonicalMethodRouteHint(trimmedToolName),
            registeredReadAliasHint: readAliasHint,
            // Which tools the guess was near: names what the model was after
            // without keeping the invented name.
            ...(unknown && { closestTools: unknown.closestTools }),
            gluedSuffixAliasHint: gluedAliasHint,
            catalogLookupAlias: TOOL_HELP_ALIAS,
          },
        );
      }

      // Split args: if urlPathParams was not provided by the caller, derive it
      // automatically from data using the endpoint schema.
      let resolvedData: Record<string, WidgetData> = params.data;
      let resolvedUrlPathParams: Record<string, WidgetData> =
        params.urlPathParams ?? {};

      const definition =
        await RouteExecutionExecutor.resolveDefinition(effectiveToolName);
      if (params.urlPathParams === undefined) {
        const split = RouteExecutionExecutor.splitArgs(definition, params.data);
        resolvedData = split.data;
        resolvedUrlPathParams = split.urlPathParams;
      }

      // Undeclared argument names are stripped by the target's schema before
      // validation, so a misnamed argument surfaces only as "field: received
      // undefined" (prod 2026-11-26: credits/admin-add got receivedKeys "").
      // Name them, never their values.
      const keyAudit = definition
        ? auditInputKeys({
            definition,
            data: resolvedData,
            urlPathParams: resolvedUrlPathParams,
          })
        : null;
      const { t: tExecuteTool } = executeToolScopedTranslation.scopedT(
        params.locale,
      );
      if (keyAudit) {
        const unknownKeys = keyAudit.unknownKeys.join(", ");
        const expectedKeys = keyAudit.expectedKeys.join(", ");
        const rejected =
          isEveryKeyUnknown(keyAudit) && params.platform !== Platform.CRON
            ? withRouteFailureSource(
                fail({
                  message: tExecuteTool("errors.unknownInputKeys.noneReached", {
                    toolName: effectiveToolName,
                    unknownKeys,
                    expectedKeys,
                  }),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                }),
                "request-validation",
                "tool-input-all-keys-unrecognized",
              )
            : null;
        if (
          rejected &&
          params.platform === Platform.NEXT_API &&
          logRejectedAuthorityKeys(
            params.logger,
            effectiveToolName,
            keyAudit.unknownKeys,
            rejected,
          )
        ) {
          return rejected;
        }
        const caller =
          params.platform === Platform.NEXT_API
            ? httpCallerForLogger(params.logger)
            : undefined;
        const disposition = rejected ? "rejected" : "forwarded";
        const pathParamCount = Object.keys(resolvedUrlPathParams).length;
        const bodyKeyCount = Object.keys(resolvedData).length;
        const evidence = {
          toolName: effectiveToolName,
          platform: params.platform,
          unknownKeys,
          expectedKeys,
          refusalDetail: {
            knownKeyCount: keyAudit.knownKeyCount,
            explicitPathParams: params.urlPathParams !== undefined,
            pathParamCount,
            bodyKeyCount,
          },
          ...httpValidationEvidence(params.logger, disposition),
          occurrenceEvidence: {
            ...(caller !== undefined &&
              httpRefusalOccurrenceForLogger(params.logger, caller, {
                stage: "request-validation",
                endpointPath: definition?.path.join("/"),
                source: rejected ? httpFailureSource(rejected) : undefined,
              })),
            inputKeyDisposition: disposition,
            knownInputKeyCount: keyAudit.knownKeyCount,
            unknownInputKeyCount: keyAudit.unknownKeys.length,
            pathParamCount,
            bodyKeyCount,
          },
        };
        const scriptedOutcome = rejected
          ? foreignScriptRejectionOutcome(caller)
          : null;
        if (rejected && scriptedOutcome !== null) {
          params.logger.info(scriptedOutcome, evidence);
          markHttpRefusalReported(rejected);
          return rejected;
        }
        // The CLI user and the AI model read the returned error inline.
        const readInline =
          isCliPlatform(params.platform) || params.platform === Platform.AI;
        const logUnknown = readInline
          ? params.logger.debug.bind(params.logger)
          : params.logger.warn.bind(params.logger);
        logUnknown("[Route Execution Executor] Unknown input keys", evidence);
        // Not one argument reaches the target: running it would use defaults
        // only. Stored cron inputs keep running (their target validates).
        if (rejected) {
          if (!readInline) {
            markHttpRefusalReported(rejected);
          }
          return rejected;
        }
      }

      // Execute handler - once per identical paid call in this thread/turn.
      // The handler owns billing, so a joined/reused duplicate is free.
      const handler = handlerResult;
      const { result, duplicate } = await paidCalls.run({
        key: await paidCallKey({
          toolName: effectiveToolName,
          data: resolvedData,
          urlPathParams: resolvedUrlPathParams,
          user: params.user,
          toolExecutionContext: params.toolExecutionContext,
        }),
        runId: params.toolExecutionContext.streamRunId,
        execute: () =>
          handler({
            data: resolvedData,
            urlPathParams: resolvedUrlPathParams,
            user: params.user,
            locale: params.locale,
            logger: params.logger,
            platform: params.platform,
            cronTaskId: params.cronTaskId,
            toolExecutionContext: params.toolExecutionContext,
          }),
        isReusable: (r) =>
          !isStreamingResponse(r) &&
          !isFileResponse(r) &&
          (isContentResponse(r) || r.success),
        logger: params.logger,
        toolName: effectiveToolName,
      });

      // Streaming responses are not supported in CLI/AI/MCP platforms
      if (isStreamingResponse(result)) {
        return fail({
          message: t("cli.vibe.errors.executionFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      // File responses are not supported in CLI/AI/MCP platforms
      if (isFileResponse(result)) {
        return fail({
          message: t("cli.vibe.errors.executionFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      // Content responses carry mixed content blocks (text + images). Every
      // surface but AI takes them as-is; AI needs the SDK's structured part
      // shape (see ./result-ai-parts for why).
      if (isContentResponse(result)) {
        if (params.platform === Platform.AI) {
          return success(toAiToolResult(result.content));
        }
        return success({
          isContentResponse: result.isContentResponse,
          content: result.content,
        });
      }

      if (result.success) {
        return success(
          duplicate ? withZeroCreditCost(result.data) : result.data,
          {
            ...(result.isErrorResponse && { isErrorResponse: true }),
            ...(result.performance && { performance: result.performance }),
          },
        );
      }

      // A validation failure next to dropped argument names: say which names
      // were dropped and which ones the target takes.
      if (
        keyAudit &&
        result.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey
      ) {
        const refusal = fail({
          message: tExecuteTool("errors.unknownInputKeys.dropped", {
            error: result.message,
            unknownKeys: keyAudit.unknownKeys.join(", "),
            expectedKeys: keyAudit.expectedKeys.join(", "),
          }),
          errorType: result.errorType,
          cause: result,
        });
        copyHttpFailureSource(result, refusal);
        return refusal;
      }

      // Return the original error from the handler
      return result;
    } catch (error) {
      const parsedError = parseError(error);
      params.logger.error(
        "[Route Execution Executor] Handler execution failed",
        parsedError,
        {
          toolName: params.toolName,
          error: parsedError.message,
        },
      );
      // `cli.vibe.errors.unknownError` is rendered bare as the CLI error
      // formatter's fallback label, so the cause goes in its own key.
      return fail({
        message: t("cli.vibe.errors.unknownErrorDetail", {
          error: parsedError.message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Resolve toolName / alias to its endpoint definition (null when unknown).
   */
  private static async resolveDefinition(
    toolName: string,
  ): Promise<CreateApiEndpointAny | null> {
    const path = getFullPath(toolName);
    return path === null ? null : await getEndpoint(path);
  }

  /**
   * Split a flat merged-args object into urlPathParams + data using the
   * endpoint's requestUrlPathParamsSchema.
   *
   * When an AI model or MCP client calls a tool, all arguments arrive as a
   * single flat object (the intersection of requestSchema +
   * requestUrlPathParamsSchema). This splits them back into the two buckets
   * the handler expects:
   *  1. Resolve toolName / alias → canonical path via getFullPath
   *  2. Load the endpoint definition via getEndpoint
   *  3. safeParse mergedArgs through requestUrlPathParamsSchema - matching keys go to urlPathParams
   *  4. Everything else goes to data
   *
   * If the endpoint cannot be resolved the entire object is passed as data
   * (safe fallback).
   */
  private static splitArgs(
    definition: CreateApiEndpointAny | null,
    mergedArgs: Record<string, WidgetData>,
  ): {
    urlPathParams: Record<string, WidgetData>;
    data: Record<string, WidgetData>;
  } {
    if (!definition) {
      return { urlPathParams: {}, data: mergedArgs ?? {} };
    }
    return splitUrlPathArgs(definition, mergedArgs ?? {});
  }
}
