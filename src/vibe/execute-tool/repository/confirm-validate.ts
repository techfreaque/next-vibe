/**
 * Validate a gated call's input BEFORE it is parked for confirmation.
 *
 * The requiresConfirmation gate used to park any call, valid or not: the user
 * approved a contact-form call whose input could never run (name missing,
 * subject not an option), and only then did the target reject it (prod
 * 2026-11-27, "[ConfirmedExecution] Tool execution failed"). A call that
 * cannot run must not reach the confirmation dialog; the model gets the
 * validation error now and can correct the call.
 *
 * Same steps the route handler runs before its own validation, so a call that
 * passes here passes there: requestDefaults patch, URL-param split, the role-
 * and platform-filtered request schema, and the lenient-caller repairs inside
 * validateHandlerRequestData.
 */

import "server-only";

import type { z } from "zod";

import { scopedTranslation as agentScopedTranslation } from "../../agent/i18n";
import { getFullPath } from "../../core/core-utils/path";
import { validateHandlerRequestData } from "../../core/route/request-validator";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import { filterUserPermissionRoles } from "../../identity/roles/enum";
import { generateRoleFilteredRequestSchema } from "../../unified-ui/_shared/utils";
import { resolveCallerRequestDefaults } from "./transport/wire";
import type { RouteExecuteContext } from "./types";

export async function validateBeforeConfirmation(params: {
  ctx: Pick<
    RouteExecuteContext,
    | "toolName"
    | "user"
    | "locale"
    | "logger"
    | "toolExecutionContext"
    | "platform"
    | "urlPathParams"
  >;
  input: Record<string, WidgetData>;
}): Promise<ErrorResponseType | null> {
  const { ctx } = params;
  const path = getFullPath(ctx.toolName);
  if (path === null) {
    return null;
  }
  const { getEndpoint } = await import("@/generated/endpoints/endpoint");
  const endpoint = await getEndpoint(path);
  if (!endpoint) {
    return null;
  }

  const input =
    (await resolveCallerRequestDefaults({
      ctx,
      toolName: ctx.toolName,
      input: params.input,
    })) ?? {};

  const urlSchema: z.ZodType = endpoint.requestUrlPathParamsSchema;
  let urlPathParams: Record<string, WidgetData> = ctx.urlPathParams ?? {};
  let requestData: Record<string, WidgetData> = input;
  if (ctx.urlPathParams === undefined) {
    const parsed = urlSchema.safeParse(input);
    const urlKeys = new Set(
      parsed.success &&
        typeof parsed.data === "object" &&
        parsed.data !== null &&
        !Array.isArray(parsed.data)
        ? Object.keys(parsed.data)
        : [],
    );
    urlPathParams = Object.fromEntries(
      Object.entries(input).filter(([key]) => urlKeys.has(key)),
    );
    requestData = Object.fromEntries(
      Object.entries(input).filter(([key]) => !urlKeys.has(key)),
    );
  }

  const requestSchema: z.ZodType = generateRoleFilteredRequestSchema(
    endpoint.fields,
    filterUserPermissionRoles(ctx.user.roles),
    ctx.platform,
    endpoint.requestSchema,
  );
  const result = validateHandlerRequestData(
    { requestSchema, requestUrlPathParamsSchema: urlSchema },
    {
      method: endpoint.method,
      requestData,
      urlParameters: urlPathParams,
      locale: ctx.locale,
      endpointPath: `${endpoint.path.join("/")}/${endpoint.method}`,
    },
    ctx.logger,
    ctx.platform,
    endpoint,
  );
  return result.success ? unreadableMediaFile(ctx, input) : result;
}

/** Links in a media field: one link, a list of links, or frames with a `url`. */
function mediaLinks(value: WidgetData): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(mediaLinks);
  }
  return value && typeof value === "object" && "url" in value
    ? mediaLinks(value.url)
    : [];
}

/**
 * An own file the call names must be readable before anyone is asked. A link
 * to a file that was never stored passed the schema, the person approved the
 * clip, and only then did the tool find nothing to work on (prod
 * 65rbHChps1IX3Mt5 2026-12-27: generate_video in approve mode). Read with the
 * tool's own resolver, so what passes here passes there. A public link is not
 * fetched, and a name the resolver cannot place ("latest", a file name) is
 * left to the tool, which looks names up itself.
 */
async function unreadableMediaFile(
  ctx: Parameters<typeof validateBeforeConfirmation>[0]["ctx"],
  input: Record<string, WidgetData>,
): Promise<ErrorResponseType | null> {
  const { chatMediaFields } = await import("../../platforms/ai/chat-arguments");
  const links = new Set(
    chatMediaFields(ctx.toolName).flatMap((field) =>
      Object.hasOwn(input, field) ? mediaLinks(input[field]) : [],
    ),
  );
  if (links.size === 0) {
    return null;
  }
  const { collectMediaFailure, resolveMediaSource } =
    await import("../../agent/media/shared/media-generation");
  for (const link of links) {
    const missing = collectMediaFailure();
    const source = await resolveMediaSource(
      link,
      ctx.user,
      ctx.logger,
      ctx.locale,
      { caller: ctx.toolName, onFailure: missing.onFailure },
    );
    if (source || missing.reason() === "unsupported-reference") {
      continue;
    }
    const { t } = agentScopedTranslation.scopedT(ctx.locale);
    return missing.refusal(
      fail({
        message: missing.withHint(t("media.fileUnavailable"), ctx.locale),
        errorType: ErrorResponseTypes.NOT_FOUND,
      }),
      "approval-media-file-unavailable",
    );
  }
  return null;
}
