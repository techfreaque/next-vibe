/**
 * Route Execute Endpoint Definition
 * POST /api/[locale]/system/unified-interface/execute-tool
 *
 * Universal route executor - call any registered endpoint by toolName + input.
 * Auth is enforced by the target route; this endpoint is intentionally public
 * so MCP, AI tools, and external callers can delegate execution.
 *
 * Usage (CLI):
 *   vibe execute-tool \
 *     --toolName=vibe_agent_skills_GET \
 *     --input='{}'
 */

import { z } from "zod";

import { createEndpoint } from "../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../core/definition/enums";
import { WidgetDataSchema } from "../core/utils/json";
import { UserRole } from "../identity/roles/enum";
import { scopedTranslation } from "../platforms/ai/i18n";
import { Platform } from "../platforms/platforms";
import { lazyWidget } from "../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../unified-ui/_shared/utils";
import { requestField, responseField } from "../unified-ui/_shared/utils-i18n";
import { EXECUTE_TOOL_ALIAS } from "./constants";
// THE DEFINITION SEAM: the request fields that describe the tool call's DISPATCH
// (instanceId → another instance; callbackMode → another time) rather than the
// call itself. A local-only deployment (CLI + MCP, no task system, no remote
// instances) points this ONE import at ./definition-dispatch-fields-local, and
// both fields leave the contract — nothing is advertised that cannot be honoured.
import {
  dispatchRequestExamples,
  dispatchRequestFields,
  dispatchResponseExamples,
  dispatchResponseFields,
} from "./definition-dispatch-fields";

const ExecuteToolWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ExecuteToolWidget,
  })),
);

/** A peer's answer to a call that asked to hear about its start. */
export const callAcceptedPayloadSchema = z.object({
  /** The id the requester sent along and listens for. */
  signalId: z.uuid(),
  /** The message the accepted run writes first. */
  messageId: z.string(),
  mediaCallId: z.string().optional(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "execute-tool"],
  aliases: [EXECUTE_TOOL_ALIAS],
  title: "executeTool.post.title" as const,
  titleShort: "executeTool.post.titleShort" as const,
  description: "executeTool.post.description" as const,
  dynamicTitle: ({ request }) => {
    if (request?.toolName) {
      return {
        message: "executeTool.post.dynamicTitle" as const,
        messageParams: { toolName: request.toolName },
      };
    }
    return undefined;
  },
  timeoutMs: 0,
  icon: "zap",
  category: "ai",
  subCategory: "Tools",
  tags: ["tools.get.tags.tools" as const],
  cli: {
    firstCliArgKey: "toolName",
  },

  // Public - the target route enforces its own auth
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
    UserRole.MCP_VISIBLE,
  ] as const,
  defaultAiPinned: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
  ] as const,
  fields: customWidgetObject({
    render: ExecuteToolWidget,
    noFormElement: true,
    usage: { request: "data", response: true } as const,
    children: {
      // ── Request fields ────────────────────────────────────────────────────
      toolName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "executeTool.post.fields.toolName.label",
        description: "executeTool.post.fields.toolName.description",
        placeholder: "executeTool.post.fields.toolName.placeholder",
        columns: 12,
        schema: z.string().min(1),
      }),

      input: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "executeTool.post.fields.input.label",
        description: "executeTool.post.fields.input.description",
        columns: 12,
        // A tool's input is a plain record of WidgetData. This used to borrow
        // `taskInputSchema` from tasks/cron/db — an identical shape, but importing
        // it dragged the whole task system into execute-tool's definition graph for
        // no reason. execute-tool's input is not a task input; the match was
        // incidental.
        schema: z.record(z.string(), WidgetDataSchema).default({}),
      }),

      // Dispatch fields (instanceId / callbackMode) — see the seam import above.
      ...dispatchRequestFields,

      // ── Response fields ───────────────────────────────────────────────────

      result: responseField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "executeTool.post.response.result" as const,
        columns: 12,
        schema: WidgetDataSchema.optional(),
      }),

      // Dispatch outputs (taskId / hint / status) — see the seam import above.
      ...dispatchResponseFields,
    },
  }),

  // === ERROR HANDLING ===
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "executeTool.post.errors.validation.title",
      description: "executeTool.post.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "executeTool.post.errors.unauthorized.title",
      description: "executeTool.post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "executeTool.post.errors.forbidden.title",
      description: "executeTool.post.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "executeTool.post.errors.notFound.title",
      description: "executeTool.post.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "executeTool.post.errors.server.title",
      description: "executeTool.post.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "executeTool.post.errors.network.title",
      description: "executeTool.post.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "executeTool.post.errors.unknown.title",
      description: "executeTool.post.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "executeTool.post.errors.server.title",
      description: "executeTool.post.errors.server.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "executeTool.post.errors.server.title",
      description: "executeTool.post.errors.server.description",
    },
  },

  // === SUCCESS HANDLING ===
  successTypes: {
    title: "executeTool.post.success.title",
    description: "executeTool.post.success.description",
  },

  // === EVENTS (server-side wire protocol) ===
  // Tool dispatch wire events — server-only, never delivered to client.
  events: {
    "tool-execute-request": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      requestFields: [
        "callbackMode",
        "input",
        "instanceId",
        "toolName",
      ] as const,
      // Roundtrip context: the receiver echoes callId in tool-execute-result so
      // the requester's pending-call registry resolves. Carried in the envelope
      // `payload` side-channel, separate from the execution args (requestFields).
      payloadType: z.object({
        callId: z.string(),
        userId: z.string(),
        locale: z.string(),
        // Wire-internal caller context — NEVER public request fields (those
        // leak into every UI/CLI/MCP/AI schema). The receiver's fieldDefaults
        // resolve against the CALLER's skill/favorite, and the tool is gated
        // and rendered under the CALLER's surface. AI dispatch always rides
        // this event envelope, on both reverse-ws and direct-http legs.
        callerSkillId: z.string().optional(),
        callerFavoriteId: z.string().optional(),
        callerPlatform: z.enum(Platform).optional(),
        // What the user in the caller's chat said about the files of this call
        // (ToolExecutionContext.callerFileWord). The answer, never the chat.
        callerFileWord: z
          .object({ named: z.boolean(), room: z.boolean() })
          .optional(),
        // The user approved exactly this call in the caller's chat. The HTTP
        // leg says the same with its confirmed header.
        confirmed: z.boolean().optional(),
        // Tests only: the caller's fixture-scope thread id. The receiver reads
        // that thread's fixture prefix + ordinal counter from its OWN synced
        // copy (the thread syncs cross-instance), so its external calls
        // record/replay in the caller's folder and continue the same ordinal
        // sequence. A plain thread id — absence is the switch (no env flag).
        toolExecutionContext: z.string().optional(),
        relayHeartbeat: z.literal(true).optional(),
        mediaReceiptSignalId: z.uuid().optional(),
      }),
    },
    "relay-heartbeat": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      payloadType: z.object({ callId: z.string() }),
    },
    "tool-execute-result": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      responseFields: ["hint", "result", "status", "taskId"] as const,
    },
    "tool-media-delivered": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      payloadType: z.object({
        callId: z.string(),
        receiptId: z.uuid(),
        accepted: z.boolean(),
      }),
    },
    // Mid-execution control for a single in-flight tool call. A running WAIT
    // execution subscribes to this event on the pub/sub bus keyed by its callId;
    // the call-control tools (cancel / detach / resume-when-done) emit it. The
    // action mirrors a callback mode — the running call converts itself (cancel →
    // interrupt+error result, detach → DETACH, wakeUp → WAKE_UP). Cross-instance:
    // a requester whose caller stopped sends `cancel` to the peer running the
    // call (remote.ts); the peer's onRemoteEvent re-publishes it on its own bus.
    // Server-only signal, never client-delivered.
    "tool-control": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      payloadType: z.object({
        callId: z.string(),
        action: z.enum(["cancel", "detach", "wakeUp"]),
        /** On a cancel: a retry or an edit took the call's place. */
        answerReplaced: z.boolean().optional(),
      }),
    },
    // The peer runs a long call and will not refuse it any more
    // (repository/accept-signals.ts). Server-only, like "tool-control".
    "call-accepted": {
      remoteEvent: true as const,
      clientDelivery: false as const,
      payloadType: callAcceptedPayloadSchema,
    },
  },

  // === EXAMPLES ===
  examples: {
    requests: {
      default: {
        toolName: "vibe_agent_skills_GET",
        input: {},
      },
      ...dispatchRequestExamples,
    },
    responses: {
      // Response is the target route's .data passed through in `result`
      default: { result: {} },
      ...dispatchResponseExamples,
    },
  },
});

const executeDefinition = { POST } as const;

export default executeDefinition;

// Export types
export type RouteExecuteRequestInput = typeof POST.types.RequestInput;
export type RouteExecuteRequestOutput = typeof POST.types.RequestOutput;
export type RouteExecuteResponseOutput = typeof POST.types.ResponseOutput;
