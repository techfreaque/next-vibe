/**
 * Generic Handler Utilities
 * Functions for creating generic handlers from endpoint configurations using unified core logic
 * Handles validation, handler execution, email handling for ALL platforms
 */

import "server-only";

import { runWithCurrentChatThread } from "next-vibe/agent/media/shared/current-chat-thread";
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { runWithTurnCreditHolds } from "@/credits/turn-holds-context";
import {
  endpointCreditUsageChannel,
  runWithCreditUsageChannel,
} from "@/credits/usage-channel-context";

import { runOnLongRunningPool } from "../../database";
import { runWithPgCaller } from "../../database/query-context";
import { REMOTE_ORIGIN_INSTANCE_HEADER } from "../../execute-tool/constants";
import { parseTrustedJwtPayload } from "../../identity/auth/trusted-payload";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { UserRoleValue } from "../../identity/roles/enum";
import {
  filterUserPermissionRoles,
  UserPermissionRole,
} from "../../identity/roles/enum";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  setHttpRefusalIdentity,
  withRouteFailureSource,
} from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import { isCliPlatform, Platform } from "../../platforms/platforms";
import {
  collectServerDefaults,
  generateRoleFilteredRequestSchema,
} from "../../unified-ui/_shared/utils";
import { getPreferredToolName } from "../core-utils/path";
import { copyValidationEvidence } from "../core-utils/validation";
import { DEFAULT_ENDPOINT_TIMEOUT_MS } from "../definition/create";
import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import { Methods } from "../definition/enums";
import type { CountryLanguage } from "../i18n/core/config";
import type { TranslatedKeyType } from "../i18n/core/scoped-translation";
import type { TParams } from "../i18n/core/static-types";
import { scopedTranslation as sharedScopedTranslation } from "../i18n/shared";
import { getEndpointModule } from "../installation-modules/catalog";
import {
  endpointAccessDenialCode,
  resolveEndpointAccessDenial,
} from "../permissions/denial-message";
import {
  type EndpointAccessOptions,
  permissionsRegistry,
} from "../permissions/registry";
import type { EndpointAccessResult } from "../permissions/types";
import { withProjectFolder } from "../project-scope";
import type { WidgetData } from "../utils/json";
import { parseError } from "../utils/parse-error";
import { checkPrototypeIntegrity } from "../utils/prototype-guard";
import {
  type MessagingHandlerOptions,
  type MessagingMethodConfig,
  runAfterHandlerMessaging,
} from "./handler-messaging";
import type {
  ChannelResolverField,
  OnRemoteEventField,
  RealtimeHandlerFields,
} from "./handler-realtime";
import type { InferJwtPayloadTypeFromRoles } from "./handler-roles";
import {
  IDEMPOTENT_MAX_STORED_ANSWER_CHARS,
  usesIdempotencyKey,
} from "./idempotency/constants";
import {
  IdempotentRequestRepository,
  readIdempotencyKey,
  replayIdempotentAnswer,
  serializeIdempotentAnswer,
} from "./idempotency/repository";
import {
  validateHandlerRequestData,
  validateResponseData,
} from "./request-validator";
import {
  ErrorResponseTypes,
  fail,
  type HandlerResponse,
  isContentResponse,
  isFileResponse,
  isStreamingResponse,
  type ResponseType,
  success,
} from "./response.schema";
import type { ServerDefaultContext } from "./server-default";

/**
 * API handler props - handlers receive OUTPUT types (validated data)
 */
interface ApiHandlerProps<
  TRequestOutput,
  TUrlVariablesOutput,
  TUserRoleValue extends readonly UserRoleValue[],
  TPlatform extends Platform,
  TScopedTranslationKey extends string,
> {
  /** Request data (validated by Zod schema) */
  data: TRequestOutput;

  /** URL variables (validated by Zod schema) */
  urlPathParams: TUrlVariablesOutput;

  /** Authenticated user - type inferred from endpoint roles */
  user: InferJwtPayloadTypeFromRoles<TUserRoleValue>;

  /** Scoped translation function - keys inferred from endpoint's scopedTranslation */
  t: (key: TScopedTranslationKey, params?: TParams) => TranslatedKeyType;

  /** Locale */
  locale: CountryLanguage;

  /** Platform where the request originated */
  platform: TPlatform;

  /** Logger instance */
  logger: EndpointLogger;

  /** Original request (optional, platform-specific) */
  request?: NextRequest;

  /** Cron task DB ID when executed by the task runner (for lifecycle tracking) */
  cronTaskId?: string;

  /** Stream context - rich metadata about the AI streaming session.
   *  Contains rootFolderId, threadId, aiMessageId, etc.
   *  Populated at every entry point (web, CLI, MCP, cron, AI tool). */
  toolExecutionContext: ToolExecutionContext;
}

/**
 * API handler function type - receives validated data and returns validated response
 * Note: In our schema system, TRequestInput is the validated data (what handlers should receive)
 * but the current interface uses TRequestOutput for backward compatibility
 *
 * Can return either:
 * - ResponseType<TResponseOutput> for standard JSON responses
 * - StreamingResponse for streaming endpoints (e.g., AI chat)
 * - FileResponse for binary file responses (e.g., file downloads)
 * - ContentResponse for mixed content blocks (text + images)
 */
type ApiHandlerFunction<TEndpoint extends CreateApiEndpointAny> = (
  props: ApiHandlerProps<
    TEndpoint["types"]["RequestOutput"],
    TEndpoint["types"]["UrlVariablesOutput"],
    TEndpoint["allowedRoles"],
    Platform,
    TEndpoint["types"]["ScopedTranslationKey"]
  >,
) =>
  | Promise<HandlerResponse<TEndpoint["types"]["ResponseOutput"]>>
  | HandlerResponse<TEndpoint["types"]["ResponseOutput"]>;

/**
 * Context passed to `requestDefaults` callbacks.
 * Same shape as ServerDefaultContext — reused for consistency.
 */
export type RequestDefaultsContext = ServerDefaultContext;

/**
 * Pre-parse request defaults callback.
 * Receives raw (pre-validation) request and url params, returns a patch
 * merged into the request data BEFORE Zod validation. The patch wins over
 * whatever the caller provided — use for server-authoritative values (e.g.
 * resolving the active favorite's model for AI-hidden fields where the AI
 * may pass a stale example value).
 */
export type RequestDefaultsFn<TEndpoint extends CreateApiEndpointAny> = (
  ctx: RequestDefaultsContext,
  raw: {
    requestData: Partial<TEndpoint["types"]["RequestInput"]>;
    urlPathParams: Partial<TEndpoint["types"]["UrlVariablesInput"]>;
  },
) =>
  | Promise<Partial<TEndpoint["types"]["RequestInput"]>>
  | Partial<TEndpoint["types"]["RequestInput"]>;

/**
 * Handler configuration for a single method.
 */
export type MethodHandlerConfig<TEndpoint extends CreateApiEndpointAny> = {
  handler: ApiHandlerFunction<TEndpoint>;
  /**
   * "long-running": a heavy read (admin dashboard, report, analytics). Its
   * queries run on the long-running pool, so a slow load queues there and
   * never holds the request pool's connections (see runOnLongRunningPool).
   */
  dbPool?: "long-running";
  /**
   * True when a request without an account proves its own right, for example
   * with a signed file link. Such a request stays open while the website is off.
   */
  guestCredential?: (request: NextRequest) => boolean;
  /**
   * Pre-parse defaults. Runs BEFORE Zod validation. The returned patch is
   * merged over the raw request so missing required fields can be filled in
   * (validation catches anything still absent). The patch always wins — use
   * for server-authoritative values like resolving the active favorite's model.
   */
  requestDefaults?: RequestDefaultsFn<TEndpoint>;
  fieldDefaults?: Partial<
    Record<
      keyof TEndpoint["types"]["RequestOutput"] & string,
      (ctx: ServerDefaultContext) => Promise<WidgetData | undefined>
    >
  >;
} & MessagingMethodConfig<TEndpoint> &
  ChannelResolverField<TEndpoint> &
  OnRemoteEventField<TEndpoint>;

export interface ApiHandlerOptions<
  TEndpoint extends CreateApiEndpointAny,
> extends MessagingHandlerOptions<TEndpoint> {
  endpoint: TEndpoint;
  handler: ApiHandlerFunction<TEndpoint>;
  /**
   * "long-running": a heavy read (admin dashboard, report, analytics). Its
   * queries run on the long-running pool, so a slow load queues there and
   * never holds the request pool's connections (see runOnLongRunningPool).
   */
  dbPool?: "long-running";
  /**
   * True when a request without an account proves its own right, for example
   * with a signed file link. Such a request stays open while the website is off.
   */
  guestCredential?: (request: NextRequest) => boolean;
  /**
   * Pre-parse defaults. Runs BEFORE Zod validation. The returned patch is
   * merged over the raw request so missing required fields can be filled in
   * (validation catches anything still absent). The patch always wins — use
   * for server-authoritative values like resolving the active favorite's model.
   */
  requestDefaults?: RequestDefaultsFn<TEndpoint>;
  /**
   * Server-side field defaults for fields hidden from this platform.
   * Runs after validation, before the handler. Values from here take precedence
   * over any `serverDefault` declared on the definition field.
   * Keyed by request field name. Only fires if the field is absent in the validated data.
   */
  fieldDefaults?: Partial<
    Record<
      keyof TEndpoint["types"]["RequestOutput"] & string,
      (ctx: ServerDefaultContext) => Promise<WidgetData | undefined>
    >
  >;
}

export type GenericHandlerReturnType<TEndpoint extends CreateApiEndpointAny> =
  ((props: {
    data: TEndpoint["types"]["RequestOutput"];
    urlPathParams: TEndpoint["types"]["UrlVariablesOutput"];
    user?: InferJwtPayloadTypeFromRoles<TEndpoint["types"]["UserRoleValue"]>; // Optional: if provided, skip auth; if not, do auth
    locale: CountryLanguage;
    logger: EndpointLogger;
    platform: Platform;
    request?: NextRequest; // Optional NextRequest for Next.js platform
    cronTaskId?: string; // Cron task DB ID when executed by the task runner
    toolExecutionContext: ToolExecutionContext;
  }) => Promise<HandlerResponse<TEndpoint["types"]["ResponseOutput"]>>) & {
    /** Pre-parse defaults exposed so dispatchers (e.g. execute-tool remote dispatch)
     *  can apply them at the caller before shipping the call to a peer. */
    requestDefaults?: RequestDefaultsFn<CreateApiEndpointAny>;
    /** Server-side field-default resolvers, exposed so dispatchers (execute-tool
     *  remote dispatch) can pre-resolve caller-context defaults before sending
     *  the call to a peer that lacks the caller's skill/favorite context. The
     *  local execution path resolves these inside createGenericHandler; remote
     *  dispatch resolves them at the caller — same resolvers, same context,
     *  either way ("transport is invisible"). */
    fieldDefaults?: ApiHandlerOptions<TEndpoint>["fieldDefaults"];
  } & RealtimeHandlerFields<TEndpoint>;

/**
 * Base type for generic handlers when exact types are not known
 * Used for dynamic handler loading where specific types cannot be inferred
 *
 * This type represents the structural shape of a handler function without
 * constraining the specific types, allowing handlers with different specific
 * types to be stored together while maintaining type safety at the call site.
 */
export type GenericHandlerBase = GenericHandlerReturnType<CreateApiEndpointAny>;

class HandlerTimeoutError extends Error {}
class HandlerInterruptedError extends Error {}

/**
 * Handler deadline in ms, null for none. It protects callers that wait behind
 * a connection or a turn (web, AI, MCP). A command line waits until the work
 * is done or Ctrl+C, and the task runners bound a job by the task's own
 * timeout and abort it: a second limit here would report a failure while the
 * work goes on.
 */
export function handlerDeadlineMs(
  endpointTimeoutMs: number | undefined,
  platform: Platform,
): number | null {
  if (
    isCliPlatform(platform) ||
    platform === Platform.CRON ||
    endpointTimeoutMs === 0
  ) {
    return null;
  }
  return endpointTimeoutMs ?? DEFAULT_ENDPOINT_TIMEOUT_MS;
}

function makeTimeoutRace<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        reject(
          new HandlerTimeoutError(`Handler timeout after ${String(ms)}ms`),
        ),
      ms,
    );
    void promise.then(
      (v) => {
        clearTimeout(timer);
        return resolve(v);
      },
      (e: Error) => {
        clearTimeout(timer);
        return reject(e);
      },
    );
  });
}

/** Ctrl+C ends the wait also for a handler that does not watch the signal. */
function untilInterrupted<T>(
  promise: Promise<T>,
  signal: AbortSignal,
): Promise<T> {
  const interrupted = Promise.withResolvers<never>();
  const interrupt = (): void =>
    interrupted.reject(new HandlerInterruptedError("Interrupted"));
  if (signal.aborted) {
    interrupt();
  }
  signal.addEventListener("abort", interrupt, { once: true });
  return Promise.race([promise, interrupted.promise]).finally(() =>
    signal.removeEventListener("abort", interrupt),
  );
}

/** Observe both signals without treating a disconnect as proof of the failure. */
export function trackHandlerAbort(
  signal: AbortSignal | undefined,
  startedAt: number,
  now: () => number = () => performance.now(),
): { elapsedMs: () => number | null; stop: () => void } {
  let elapsedMs: number | null = signal?.aborted ? 0 : null;
  const onAbort = (): void => {
    elapsedMs = Math.round(now() - startedAt);
  };
  if (elapsedMs === null) {
    signal?.addEventListener("abort", onAbort, { once: true });
  }
  return {
    elapsedMs: () => elapsedMs,
    stop: () => signal?.removeEventListener("abort", onAbort),
  };
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives regardless of which setInterval overload the active lib picked.
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

async function noopReleaseHold(): Promise<void> {
  // No credit hold was acquired for this endpoint invocation.
}

type HandlerAccess<TUser extends JwtPayloadType> =
  | { allowed: true; user: TUser }
  | Extract<EndpointAccessResult, { allowed: false }>;

// The handler's role-specific user contract starts after the permission check.
// Pass the original identity through for public routes and CLI auth bypass.
function authorizeHandlerUser<TEndpoint extends CreateApiEndpointAny>(
  endpoint: TEndpoint,
  user: JwtPayloadType,
  platform: Platform,
  accessOptions: EndpointAccessOptions,
): HandlerAccess<InferJwtPayloadTypeFromRoles<TEndpoint["allowedRoles"]>>;
function authorizeHandlerUser(
  endpoint: CreateApiEndpointAny,
  user: JwtPayloadType,
  platform: Platform,
  accessOptions: EndpointAccessOptions,
): HandlerAccess<JwtPayloadType> {
  const access = permissionsRegistry.validateEndpointAccess(
    endpoint,
    user,
    platform,
    accessOptions,
  );
  return access.allowed ? { allowed: true, user } : access;
}

export function createGenericHandler<T extends CreateApiEndpointAny>(
  options: ApiHandlerOptions<T>,
): GenericHandlerReturnType<T> {
  const {
    endpoint,
    handler,
    requestDefaults,
    fieldDefaults,
    dbPool,
    guestCredential,
  } = options;

  const genericHandler: GenericHandlerReturnType<T> = async (
    params,
  ): Promise<HandlerResponse<T["types"]["ResponseOutput"]>> => {
    const {
      data,
      urlPathParams,
      locale,
      logger,
      platform,
      request,
      cronTaskId,
      toolExecutionContext,
    } = params;
    // A provided user skips authentication, so it must be an OWN property:
    // destructuring a missing `user` reads Object.prototype.user, and one
    // polluting request would run every later request as that identity
    // (prod outage 2026-11-29).
    const providedUser = Object.hasOwn(params, "user")
      ? params.user
      : undefined;

    // For inline endpoints (`createEndpoint` from create.ts) this resolves to a
    // pass-through that returns the key unchanged - their copy IS the key.
    const translation = endpoint.scopedTranslation.scopedT(locale);
    const t = translation.t.bind(translation);
    const { t: tCredits } = creditsScopedTranslation.scopedT(locale);

    // 0. A polluted Object.prototype can fill any optional field on any object
    // (identity, roles, request data). Fail closed until the renderer restarts.
    if (!checkPrototypeIntegrity(logger)) {
      return fail({
        message: sharedScopedTranslation
          .scopedT(locale)
          .t("errors.authenticationFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    // 1. Authenticate user - call authRepository directly if user not provided
    let requestUser: JwtPayloadType;
    if (providedUser !== undefined) {
      const trusted = parseTrustedJwtPayload(providedUser);
      if (!trusted.ok) {
        logger.error("[Generic Handler] Refused malformed provided user", {
          routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
          platform,
          reason: trusted.reason,
        });
        return withRouteFailureSource(
          fail({
            message: sharedScopedTranslation
              .scopedT(locale)
              .t("errors.authenticationFailed"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          }),
          "authentication",
        );
      }
      requestUser = trusted.payload;
    } else {
      const { AuthRepository } = await import("../../identity/auth/repository");
      const authUser = await AuthRepository.getAuthMinimalUser<
        T["allowedRoles"]
      >(
        endpoint.allowedRoles,
        {
          platform,
          locale,
          request,
          jwtPayload: undefined,
          identitylessPublicRead:
            endpoint.http?.mount === "root" &&
            endpoint.method === Methods.GET &&
            (request?.method === "GET" || request?.method === "HEAD"),
        },
        logger,
      );

      if (!authUser) {
        // `errorTypes.unauthorized` is the generic ErrorResponseTypes label and
        // renders param-free, so the specific cause gets its own key.
        return withRouteFailureSource(
          fail({
            message: sharedScopedTranslation
              .scopedT(locale)
              .t("errors.authenticationFailed"),
            errorType: ErrorResponseTypes.UNAUTHORIZED,
          }),
          "authentication",
        );
      }

      requestUser = authUser;
    }

    if (platform === Platform.NEXT_API && request) {
      setHttpRefusalIdentity(logger, {
        userId: requestUser.isPublic ? null : requestUser.id,
        leadId: requestUser.leadId ?? null,
      });
      if (requestUser.leadId) {
        const { appCalledEndpoint } =
          await import("../../identity/lead/app-seen");
        appCalledEndpoint(requestUser.leadId, endpoint.path, logger);
      }
    }

    // 2. Validate endpoint access before defaults, billing and repository calls.
    const moduleId = getEndpointModule(endpoint.path);
    const needsWebsite =
      requestUser.isPublic &&
      !permissionsRegistry.runsWithoutAccount(endpoint.allowedRoles, platform);
    const modulePolicy =
      needsWebsite || (moduleId && moduleId !== "core")
        ? await import("../installation-modules/store.server").then(
            ({ readInstallationModulePolicy }) =>
              readInstallationModulePolicy(),
          )
        : undefined;
    const accessValidation = authorizeHandlerUser<T>(
      endpoint,
      requestUser,
      platform,
      {
        remoteInbound: toolExecutionContext.remoteInbound === true,
        disabledModules: modulePolicy?.disabled,
        moduleBackgroundJob: cronTaskId !== undefined,
        guestCredential:
          request !== undefined && guestCredential?.(request) === true,
      },
    );

    if (!accessValidation.allowed) {
      const denialCode = endpointAccessDenialCode(accessValidation.denial);
      logger.debug(`[Generic Handler] Endpoint access denied`, {
        routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
        userId: requestUser.isPublic ? "public" : requestUser.id,
        reason: denialCode,
      });
      return withRouteFailureSource(
        resolveEndpointAccessDenial(accessValidation.denial, locale),
        "endpoint-access",
        denialCode,
        // A switched-off tool is in no catalog, so its name alone reads as
        // "[unrecognized]" in the log of the model's call (PT15fcu-GnrMcecZ).
        { routePath: `${endpoint.path.join("/")}/${endpoint.method}` },
      );
    }

    const { user } = accessValidation;
    // Audit trail for admin HTTP requests: admin GETs leave no DB row, so
    // without this an admin read (or a hijacked admin identity) is invisible.
    if (
      request &&
      !user.isPublic &&
      filterUserPermissionRoles(user.roles).includes(UserPermissionRole.ADMIN)
    ) {
      logger.info("[Audit] Admin request", {
        routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
        userId: user.isPublic ? null : user.id,
        platform,
        ip:
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request.headers.get("x-real-ip")?.trim() ||
          null,
      });
    }

    // 3. Validate request data using request validator
    // Build a role- and platform-filtered schema so fields gated by `visibleFor`
    // or `hiddenForPlatforms` are stripped - schema-level security guarantee.
    const permissionRoles = filterUserPermissionRoles(user.roles);
    const roleFilteredRequestSchema = generateRoleFilteredRequestSchema(
      endpoint.fields,
      permissionRoles,
      platform,
      endpoint.requestSchema,
    );

    // 3a. Apply pre-parse requestDefaults — runs BEFORE validation so the patch
    // can fill in fields that would otherwise fail required-field checks. The patch
    // wins over whatever the caller provided (e.g. stale AI example values for
    // platform-hidden fields get replaced with server-resolved favorites/skill values).
    let resolvedData = data;
    if (requestDefaults) {
      const defaultsCtx: RequestDefaultsContext = {
        user,
        locale,
        platform,
        toolExecutionContext,
      };
      const patch = await requestDefaults(defaultsCtx, {
        requestData: data,
        urlPathParams: urlPathParams,
      });
      if (patch && Object.keys(patch).length > 0) {
        resolvedData = { ...data, ...patch };
        // Keep the parser's null prototype (see next-request-parser
        // detachPrototypes): Zod must never read a missing field from
        // Object.prototype.
        if (
          typeof data === "object" &&
          data !== null &&
          Object.getPrototypeOf(data) === null
        ) {
          Object.setPrototypeOf(resolvedData, null);
        }
      }
    }

    const validationResult = validateHandlerRequestData(
      {
        requestSchema: roleFilteredRequestSchema,
        requestUrlPathParamsSchema: endpoint.requestUrlPathParamsSchema,
      },
      {
        method: endpoint.method,
        requestData: resolvedData,
        urlParameters: urlPathParams,
        locale,
        endpointPath: `${endpoint.path.join("/")}/${endpoint.method}`,
      },
      logger,
      platform,
      endpoint,
    );

    if (!validationResult.success) {
      if (
        platform === Platform.AI &&
        validationResult.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey
      ) {
        const [
          { toolSchemaSummary },
          { toolInputToJsonSchema },
          { generateInputSchema },
        ] = await Promise.all([
          import("../../platforms/ai/tool-arguments"),
          import("../../platforms/ai/tool-json-schema"),
          import("../../platforms/ai/tool-input-schema"),
        ]);
        const modelSchema = generateInputSchema(endpoint, permissionRoles);
        const refusal = fail({
          message: sharedScopedTranslation
            .scopedT(locale)
            .t("errors.invalidRequestDataDetail", {
              error: `${validationResult.message}. Expected input ${toolSchemaSummary(toolInputToJsonSchema(modelSchema), { showTextBounds: true })}`,
            }),
          errorType: validationResult.errorType,
        });
        copyValidationEvidence(validationResult, refusal);
        return refusal;
      }
      return validationResult;
    }

    // 3b. Apply field-level server defaults for hidden fields.
    // Route-provided fieldDefaults take precedence over definition-level serverDefault.
    const definitionDefaults = collectServerDefaults(
      endpoint.fields,
      permissionRoles,
      platform,
    );
    const mergedDefaults = { ...definitionDefaults, ...fieldDefaults };
    const reqData = validationResult.data.requestData;
    if (
      typeof reqData === "object" &&
      reqData !== null &&
      Object.keys(mergedDefaults).length > 0
    ) {
      const defaultCtx: ServerDefaultContext = {
        user,
        locale,
        platform,
        toolExecutionContext,
      };
      for (const [key, resolver] of Object.entries(mergedDefaults)) {
        if (Reflect.get(reqData, key) === undefined && resolver) {
          const resolved = await resolver(defaultCtx);
          if (resolved !== undefined) {
            Object.assign(reqData, { [key]: resolved });
          }
        }
      }
    }

    const executeValidated = async (): Promise<
      HandlerResponse<T["types"]["ResponseOutput"]>
    > => {
      // 4. Credit-priced endpoints: reserve the endpoint price under the pool's
      // credit-hold lock up front so concurrent tool calls (e.g. parallel
      // web-search invocations) cannot race past the balance or eat into an
      // active turn's hold, and bill only after the handler succeeded. A failed
      // search or fetch (every provider down, timeout, thrown handler) releases
      // the hold in finally and never costs the caller credits.
      const endpointCredits =
        endpoint.credits && endpoint.credits > 0 ? endpoint.credits : 0;
      const tool = getPreferredToolName(endpoint);
      const feature = endpointCredits > 0 ? tool : "";
      const creditHeaders = request?.headers;
      const creditContext = creditHeaders?.has(REMOTE_ORIGIN_INSTANCE_HEADER)
        ? await (
            await import("../../execute-tool/repository/transport/direct-context")
          ).withDirectDispatchContext(
            toolExecutionContext,
            creditHeaders,
            user,
            logger,
          )
        : toolExecutionContext;
      const usageChannel = endpointCreditUsageChannel({
        platform,
        tool,
        headers: creditHeaders,
        context: creditContext,
        taskId: cronTaskId ?? toolExecutionContext.cronTaskId,
        isPublic: user.isPublic,
        leadId: user.leadId,
      });
      const ownerMeter =
        endpointCredits > 0 && toolExecutionContext.ownerUsageRun
          ? (
              await import("next-vibe/agent/usage-meter/nested")
            ).getOwnerNestedMeter(user, toolExecutionContext)
          : null;
      let endpointHoldId: string | undefined;
      let endpointCapReservationId: string | undefined;
      let releaseEndpointHold: (settled?: boolean) => Promise<void> =
        noopReleaseHold;
      const ownerUsage = runWithCreditUsageChannel(usageChannel, () =>
        isOwnerMetered(user),
      );
      if (endpointCredits > 0 && !ownerUsage) {
        const { CREDIT_HOLD_KEEPALIVE_MS, CreditRepository } =
          await import("@/credits/repository");
        const { PublicCapRepository } =
          await import("@/credits/public-cap/repository");
        const { resolveToolChargeAttribution, toolChargeRequestSchema } =
          await import("@/credits/tool-charge-attribution");
        const chargeRequest = toolChargeRequestSchema.safeParse(
          validationResult.data.requestData,
        );
        const attribution = resolveToolChargeAttribution(
          feature,
          chargeRequest.data,
        );
        const reservation = await runWithCreditUsageChannel(usageChannel, () =>
          CreditRepository.reserveModelRequest(
            {
              user,
              model: attribution?.modelId,
              apiProvider: attribution?.apiProvider,
              desired: endpointCredits,
              minimum: endpointCredits,
            },
            logger,
            tCredits,
            locale,
          ),
        );
        if (!reservation.success) {
          return withRouteFailureSource(reservation, "credit-precheck");
        }

        if (!reservation.data.holdId) {
          const refusalMeta = {
            routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
            userId: user.isPublic ? "public" : user.id,
            cost: endpointCredits,
            walletKind: user.isPublic ? "lead" : "account",
            checkStage: "credit-hold-precheck",
            spendableCredits: reservation.data.spendable,
            reservedCredits: reservation.data.reserved,
            availableCredits: reservation.data.available,
            activeHolderCount: reservation.data.activeHolderCount ?? 0,
            refusalDetail: {
              platform,
              hasCronTask: cronTaskId !== undefined,
              hasParentToolCall:
                toolExecutionContext?.callerToolCallId !== undefined,
              transport: request ? "http" : "in-process",
            },
          };
          const refusal = withRouteFailureSource(
            fail({
              message: tCredits("errors.insufficientCredits", {
                cost: endpointCredits,
              }),
              errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
            }),
            "credit-precheck",
          );
          if (cronTaskId !== undefined) {
            logger.warn("Insufficient credits for endpoint", refusalMeta);
          } else {
            logger.info(
              OperationalOutcome.ENDPOINT_CREDIT_REFUSED,
              refusalMeta,
            );
            if (
              httpCallerForLogger(logger)?.requestContext?.fetchSite ===
              "same-origin"
            ) {
              markHttpRefusalReported(refusal);
            }
          }
          return refusal;
        }

        const holdId = reservation.data.holdId;
        endpointHoldId = holdId;
        const keepAliveTimer = setInterval(() => {
          void CreditRepository.extendCreditHolds([holdId], logger);
          if (endpointCapReservationId) {
            void PublicCapRepository.extendReservation(
              endpointCapReservationId,
              logger,
            );
          }
        }, CREDIT_HOLD_KEEPALIVE_MS);
        unrefTimer(keepAliveTimer);
        let holdReleased = false;
        releaseEndpointHold = async (settled = false): Promise<void> => {
          if (holdReleased) {
            return;
          }
          holdReleased = true;
          clearInterval(keepAliveTimer);
          if (!settled) {
            await CreditRepository.releaseCreditHolds([holdId], logger);
            if (endpointCapReservationId) {
              await PublicCapRepository.releaseUnusedReservation(
                endpointCapReservationId,
                logger,
              );
            }
          }
        };

        const cap = await CreditRepository.gateFreeTierCap(
          user,
          undefined,
          endpointCredits,
          feature,
          logger,
          tCredits,
          locale,
          reservation.data.spendable,
          true,
          attribution?.apiProvider,
        ).catch((error: Error) => {
          logger.error("Failed to reserve free-tier allowance for endpoint", {
            feature,
            error: error.message,
          });
          return fail({
            message: tCredits("errors.getBalanceFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        });
        if (!cap.success) {
          await releaseEndpointHold();
          const refusal = withRouteFailureSource(cap, "credit-precheck");
          const { isPlannedAllowanceRefusal } =
            await import("@/credits/anti-farming/reason");
          // PublicCapRepository.recordEvent logged the planned refusal with its
          // math; the caller shows the reason (OutOfCreditsCard, tool result).
          if (
            isPlannedAllowanceRefusal(cap.allowance, !user.isPublic) &&
            httpCallerForLogger(logger)?.requestContext?.fetchSite ===
              "same-origin"
          ) {
            markHttpRefusalReported(refusal);
          }
          return refusal;
        }
        endpointCapReservationId = cap.data?.reservationId;
      }

      /** Bills the endpoint's credit price; called only on a successful result. */
      const chargeEndpointCredits = async (): Promise<
        ResponseType<{
          messageId: string | undefined;
          feature: string;
          charged: number;
        }>
      > => {
        const { creditPolicyReason } =
          await import("@/credits/anti-farming/reason");
        const { CreditRepository } = await import("@/credits/repository");
        // Ledger stores the endpoint's stable tool name; reports translate it
        // into the viewer's locale when shown (credits/feature-label.ts).
        const {
          resolveToolChargeAttribution,
          resolveToolChargeCost,
          toolChargeRequestSchema,
        } = await import("@/credits/tool-charge-attribution");
        const chargeRequest = toolChargeRequestSchema.safeParse(
          validationResult.data.requestData,
        );
        const attribution = resolveToolChargeAttribution(
          feature,
          chargeRequest.data,
        );
        if (ownerMeter) {
          const { settleOwnerNestedUsage } =
            await import("next-vibe/agent/usage-meter/nested");
          const metered = await settleOwnerNestedUsage({
            meter: ownerMeter,
            feature,
            amount: endpointCredits,
            modelId: attribution?.modelId,
            provider: attribution?.apiProvider,
            upstreamCost: resolveToolChargeCost(attribution, endpointCredits),
            logger,
            failureMessage: tCredits("errors.deductCreditsFailed"),
          });
          return metered.success
            ? success({ messageId: undefined, feature, charged: 0 })
            : withRouteFailureSource(metered, "credit-settlement");
        }
        const deductResult = await runWithCreditUsageChannel(usageChannel, () =>
          CreditRepository.deductCreditsForFeature(
            user,
            endpointCredits,
            feature,
            logger,
            tCredits,
            locale,
            attribution,
            resolveToolChargeCost(attribution, endpointCredits),
            endpointHoldId ? [endpointHoldId] : undefined,
            endpointCapReservationId,
          ),
        );
        if (!deductResult.success) {
          const failureMeta = {
            routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
            userId: user.isPublic ? "public" : user.id,
            cost: endpointCredits,
            walletKind: user.isPublic ? "lead" : "account",
            chargeFeature: feature,
            chargeErrorKey: deductResult.errorType.errorKey,
            reason: deductResult.message,
          };
          if (deductResult.errorType.errorCode >= 500) {
            logger.error("Failed to deduct credits for endpoint", failureMeta);
          } else if (creditPolicyReason(deductResult.errorType.errorKey)) {
            logger.debug(
              "Credit deduction refused by policy for endpoint",
              failureMeta,
            );
          } else {
            logger.warn("Credit deduction refused for endpoint", failureMeta);
          }
          return withRouteFailureSource(deductResult, "credit-settlement");
        }
        await releaseEndpointHold(true);
        return success({
          messageId: deductResult.data.messageId,
          feature,
          charged: deductResult.data.charged,
        });
      };

      // Paid upstream work outlives an HTTP caller that hangs up: the run
      // finishes, keeps its result and bills (a client gone before this point
      // already aborted the signal, so no paid work starts for it).
      if (endpoint.outlivesClient) {
        toolExecutionContext.detachFromClient?.();
      }

      const effectiveTimeoutMs = handlerDeadlineMs(
        endpoint.timeoutMs,
        platform,
      );

      const handlerStartedAt = performance.now();
      const requestAbort = trackHandlerAbort(request?.signal, handlerStartedAt);
      const toolAbort = trackHandlerAbort(
        toolExecutionContext.abortSignal,
        handlerStartedAt,
      );
      try {
        const runHandler = (): ReturnType<typeof handler> =>
          handler({
            data: validationResult.data.requestData,
            urlPathParams: validationResult.data.urlPathParams,
            user,
            t,
            locale: validationResult.data.locale,
            logger,
            request,
            platform,
            cronTaskId,
            toolExecutionContext,
          });
        const handlerPromise: Promise<
          HandlerResponse<T["types"]["ResponseOutput"]>
        > = Promise.resolve().then(() =>
          // Pool checkout diagnostics name this endpoint as the connection holder.
          runWithPgCaller(`${endpoint.path.join("/")}/${endpoint.method}`, () =>
            runWithTurnCreditHolds(toolExecutionContext.turnCreditHoldIds, () =>
              runWithCurrentChatThread(toolExecutionContext.threadId, () =>
                runWithCreditUsageChannel(usageChannel, () =>
                  withProjectFolder(toolExecutionContext.projectFolder, () =>
                    dbPool === "long-running"
                      ? runOnLongRunningPool(async () => await runHandler())
                      : runHandler(),
                  ),
                ),
              ),
            ),
          ),
        );

        // An endpoint without any limit (0) stops its own work on Ctrl+C.
        const raced =
          effectiveTimeoutMs !== null
            ? makeTimeoutRace(handlerPromise, effectiveTimeoutMs)
            : isCliPlatform(platform) && endpoint.timeoutMs !== 0
              ? untilInterrupted(
                  handlerPromise,
                  toolExecutionContext.abortSignal,
                )
              : handlerPromise;

        const result = await raced.catch((err: Error) => {
          const error = parseError(err);
          const timedOut = err instanceof HandlerTimeoutError;
          const { t: sharedT } = sharedScopedTranslation.scopedT(
            validationResult.data.locale,
          );
          if (err instanceof HandlerInterruptedError) {
            return fail({
              message: sharedT("errorTypes.internal_error"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          logger.error("[Generic Handler] Handler timed out or threw", {
            routePath: `${endpoint.path.join("/")}/${endpoint.method}`,
            timeoutMs: effectiveTimeoutMs,
            elapsedMs: Math.round(performance.now() - handlerStartedAt),
            failureStage: timedOut ? "deadline" : "handler",
            errorName: error.name,
            platform,
            error: error.message,
            refusalDetail: {
              timeoutSource:
                endpoint.timeoutMs === undefined ? "default" : "endpoint",
              requestAborted: request?.signal.aborted ?? null,
              toolAborted: toolExecutionContext?.abortSignal.aborted ?? null,
              requestAbortElapsedMs: requestAbort.elapsedMs(),
              toolAbortElapsedMs: toolAbort.elapsedMs(),
              hasCronTask: cronTaskId !== undefined,
              streamRunId: toolExecutionContext?.streamRunId ?? null,
            },
          });
          const failure = withRouteFailureSource(
            fail({
              message:
                timedOut && effectiveTimeoutMs !== null
                  ? sharedT("errors.handlerDeadlineDetail", {
                      seconds: Math.round(effectiveTimeoutMs / 1000),
                    })
                  : sharedT("errorTypes.internal_error"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            }),
            timedOut ? "handler-deadline" : "handler-exception",
          );
          markHttpRefusalReported(failure);
          return failure;
        });

        // 5. File, streaming and content responses are delivered results: bill
        // them before handing them out.
        if (
          endpointCredits > 0 &&
          (isFileResponse(result) ||
            isStreamingResponse(result) ||
            isContentResponse(result))
        ) {
          const charge = await chargeEndpointCredits();
          if (!charge.success) {
            return charge;
          }
        }

        // 5a. Handle file responses - return immediately without email/SMS processing
        if (isFileResponse(result)) {
          logger.debug("File response detected - returning immediately");
          return result;
        }

        // 6. Handle streaming responses - return immediately without email/SMS processing
        if (isStreamingResponse(result)) {
          logger.debug("Streaming response detected - returning immediately");
          return result;
        }

        // 6b. Handle content responses - return immediately without email/SMS processing
        if (isContentResponse(result)) {
          logger.debug("Content response detected - returning immediately");
          return result;
        }

        // 7. Return errors without validation (errors are already validated)
        if (!result.success) {
          return withRouteFailureSource(result, "handler-result");
        }

        // 7. Validate response data using request validator
        const responseValidation = validateResponseData<
          T["types"]["ResponseOutput"]
        >(
          result.data,
          endpoint.responseSchema,
          logger,
          locale,
          platform,
          `${endpoint.path.join("/")}/${endpoint.method}`,
        );

        if (!responseValidation.success) {
          return withRouteFailureSource(
            responseValidation,
            "response-validation",
          );
        }

        let chargedCredits: number | undefined;
        // 7b. Bill a validated success (an error-shaped success is not billed).
        if (endpointCredits > 0 && !result.isErrorResponse) {
          const charge = await chargeEndpointCredits();
          if (!charge.success) {
            return charge;
          }
          chargedCredits = charge.data.charged;
          if (charge.data.messageId) {
            const { reattributeSearchChargeFromResponse } =
              await import("@/credits/tool-charge-attribution");
            await reattributeSearchChargeFromResponse(
              charge.data.feature,
              charge.data.messageId,
              responseValidation.data,
              logger,
            );
          }
        }

        await runAfterHandlerMessaging<T>(
          options,
          {
            responseData: responseValidation.data,
            urlPathParams: validationResult.data.urlPathParams,
            requestData: validationResult.data.requestData,
            t,
            locale: validationResult.data.locale,
            user,
          },
          logger,
        );

        // Carry the settled price with the AI tool result, including when
        // the result is stored for a later await-task or wakeUp.
        const responseData = responseValidation.data;
        const toolData =
          platform === Platform.AI &&
          chargedCredits !== undefined &&
          responseData !== null &&
          typeof responseData === "object" &&
          !Array.isArray(responseData)
            ? { ...responseData, creditCost: chargedCredits }
            : responseData;

        // Preserve response metadata from the handler result
        return {
          success: true,
          data: toolData,
          ...(result.isErrorResponse && { isErrorResponse: true as const }),
          ...(result.performance && { performance: result.performance }),
          ...(result.headers && { headers: result.headers }),
        };
      } finally {
        requestAbort.stop();
        toolAbort.stop();
        await releaseEndpointHold();
      }
    };

    // 3b. A keyed write runs one user action once per owner + key: a browser
    // or native resend of a lost send gets the first attempt's answer instead
    // of a second run (prod a_YdKZQAtIFQSIjI). Claimed only when the caller
    // sent a key: CLI, MCP, /v1 and server-to-server calls run as before.
    const idempotencyKey = usesIdempotencyKey(endpoint)
      ? readIdempotencyKey(request?.headers)
      : null;
    if (idempotencyKey === null) {
      return await executeValidated();
    }
    const routePath = `${endpoint.path.join("/")}/${endpoint.method}`;
    const claim = await IdempotentRequestRepository.claim({
      user,
      endpoint: routePath,
      key: idempotencyKey,
      logger,
      // The repeat waits as long as the first attempt may run: this
      // endpoint's own deadline (null: none, until the claim is abandoned).
      runBoundMs: handlerDeadlineMs(endpoint.timeoutMs, platform),
      signal: request?.signal,
    });
    if (claim.kind === "unavailable") {
      // Never run unclaimed: the action could run twice. The client resends
      // with the same key (idempotentRetry), so the action still runs once.
      logger.error("Idempotent request claim failed", {
        routePath,
        error: claim.error,
      });
      return fail({
        message: sharedScopedTranslation
          .scopedT(locale)
          .t("errors.idempotentClaimUnavailable"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
        idempotentRetry: true,
      });
    }
    if (claim.kind === "already-ran") {
      return fail({
        message: sharedScopedTranslation
          .scopedT(locale)
          .t("errors.idempotentRequestAlreadyRan"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (claim.kind === "caller-left") {
      // The repeat's HTTP caller hung up while the first attempt ran: this
      // answer reaches nobody. The first attempt still finishes and stores
      // its answer, which the caller's next repeat replays.
      logger.info("Idempotent request repeat's caller left during the wait", {
        routePath,
        waitedMs: claim.waitedMs,
      });
      return fail({
        message: sharedScopedTranslation
          .scopedT(locale)
          .t("errors.idempotentRequestStillRunning"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (claim.kind === "replay") {
      return replayIdempotentAnswer({
        raw: claim.response,
        responseSchema: endpoint.responseSchema,
        logger,
        locale,
        platform,
        endpoint: routePath,
      });
    }
    const result = await executeValidated();
    const answer =
      isFileResponse(result) ||
      isStreamingResponse(result) ||
      isContentResponse(result)
        ? null
        : serializeIdempotentAnswer(result);
    if (endpoint.idempotencyKey === true) {
      // A paid write: its answer is replayed whatever its size; one without a
      // wire form frees the key, as before.
      if (answer === null) {
        await IdempotentRequestRepository.release(claim.id, logger);
      } else {
        await IdempotentRequestRepository.settle(claim.id, answer, logger);
      }
    } else if (
      answer !== null &&
      answer.length <= IDEMPOTENT_MAX_STORED_ANSWER_CHARS
    ) {
      await IdempotentRequestRepository.settle(claim.id, answer, logger);
    } else {
      // A file, stream or large answer: a repeat gets "already ran", never a
      // second run, and the table keeps no big bodies.
      await IdempotentRequestRepository.settleWithoutAnswer(claim.id, logger);
    }
    return result;
  };

  if (requestDefaults) {
    genericHandler.requestDefaults =
      requestDefaults as RequestDefaultsFn<CreateApiEndpointAny>;
  }
  if (fieldDefaults) {
    genericHandler.fieldDefaults = fieldDefaults;
  }

  return genericHandler;
}
