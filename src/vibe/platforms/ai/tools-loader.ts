/**
 * AI Tools Loader
 * Creates AI SDK tools from endpoint definitions and builds the model tool catalog.
 */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { asSchema, jsonSchema, type JSONSchema7, tool, type ToolSet } from "ai";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { z } from "zod";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";
import { CREDITS_HISTORY_ALIAS } from "@/credits/history/constants";
import { getEndpoint } from "@/generated/endpoints/endpoint";
import { DEFAULT_AI_PINNED_IDS } from "@/generated/endpoints/meta/default-pins";

import { endLoopNeedsAnswerStep } from "../../agent/ai-stream/repository/loop/helpers";
import { claimExecuteToolCallId } from "../../agent/ai-stream/repository/run-state/stream";
import {
  nestedTargetName,
  normalizeExecuteToolArgs,
  renameToolFieldAliases,
  unwrapSelfToolEnvelope,
} from "../../agent/ai-stream/repository/tools/execute-tool-args";
import { markToolFailureLogged } from "../../agent/ai-stream/repository/tools/tool-failure-log";
import {
  AI_RUN_ALIAS,
  hasAiRunModelSource,
  mayUseNamedAiRunSession,
} from "../../agent/ai-stream/run/constants";
import { getEnvAvailability } from "../../agent/availability/env-availability";
import {
  chatHasCortex,
  chatReachesInstances,
  FOLDER_BLOCKED_CALLBACK_MODES,
} from "../../agent/chat/config";
import {
  chatMediaNames,
  DIRECT_CHAT_MEDIA_GUIDANCE,
  inheritChatMediaNames,
  LATEST_CHAT_MEDIA,
} from "../../agent/chat/storage/chat-media-names";
import { withMediaMarkdownLink } from "../../agent/chat/storage/storage-url";
import { THREAD_EXPORT_ALIAS } from "../../agent/chat/threads/[threadId]/export/constants";
import { THREAD_MESSAGES_ALIAS } from "../../agent/chat/threads/[threadId]/messages/constants";
import { scopedTranslation as threadMessagesTranslation } from "../../agent/chat/threads/[threadId]/messages/i18n";
import { THREAD_MEDIA_LIST_ALIAS } from "../../agent/chat/threads/media/constants";
import { THREAD_RENAME_ALIAS } from "../../agent/chat/threads/rename/constants";
import {
  CORTEX_EDIT_ALIAS,
  CORTEX_LIST_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SAVE_MEDIA_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../agent/cortex/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../agent/media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../agent/media/describe-video/constants";
import { IMAGE_CROP_ALIAS } from "../../agent/media/image-crop/constants";
import {
  IMAGE_EDIT_MODEL_CHOICE_GUIDANCE,
  IMAGE_GEN_ALIAS,
  IMAGE_TOOL_ARGUMENT_GUIDANCE,
} from "../../agent/media/image-generation/constants";
import {
  getBestImageGenModel,
  type ImageGenModelId,
} from "../../agent/media/image-generation/models";
import {
  formatShortImagePromptLimits,
  getImagePromptLimit,
} from "../../agent/media/image-generation/prompt-limits";
import {
  STUDIO_DEFAULTS_ALIAS,
  STUDIO_DEFAULTS_SAVE_ALIAS,
} from "../../agent/media/media-studio/defaults/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../agent/media/text-to-speech/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../agent/media/video-audio-mux/constants";
import { VIDEO_FRAME_ALIAS } from "../../agent/media/video-frame/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import {
  getBestVideoGenModel,
  getVideoGenModelById,
  isRetiredVideoModel,
  VideoGenModelId,
  type VideoGenModelOption,
  videoGenModelRequiresImage,
} from "../../agent/media/video-generation/models";
import { AGENT_VIEW_IMAGE_ALIAS } from "../../agent/media/view-image/constants";
import { viewImageToolReferenceSchema } from "../../agent/media/view-image/reference";
import { getUnavailableModelIds } from "../../agent/models/all-models";
import { promptLimitInWords } from "../../agent/models/limits/prompt-limits";
import {
  SKILL_CREATE_ALIAS,
  SKILL_UPDATE_ALIAS,
  SKILLS_LIST_ALIAS,
} from "../../agent/skills/constants";
import { ModelSelectionType } from "../../agent/skills/enum";
import { rememberCallMessages } from "../../agent/tools/fetch-url-content/address-origin";
import {
  FETCH_URL_ALIAS,
  FETCH_URL_SHORT_ALIAS,
} from "../../agent/tools/fetch-url-content/constants";
import { publicFetchUrlSchema } from "../../agent/tools/fetch-url-content/public-url";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "../../agent/tools/run-code/constants";
import { WEB_SEARCH_ALIAS } from "../../agent/tools/web-search/constants";
import {
  endpointToToolName,
  getPreferredName,
  getPreferredToolName,
} from "../../core/core-utils/path";
import { aiDescriptionOf } from "../../core/definition/ai-description";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import { addFieldDescriptions } from "../../core/definition/field-descriptions";
import {
  type CountryLanguage,
  defaultLocale,
} from "../../core/i18n/core/config";
import { permissionsRegistry } from "../../core/permissions/registry";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import type { ServerDefaultContext } from "../../core/route/server-default";
import { normalizeToolRequestData } from "../../core/route/tool-request-normalization";
import { type WidgetData, WidgetDataSchema } from "../../core/utils/json";
import { parseError } from "../../core/utils/parse-error";
import { asksFirst } from "../../execute-tool/approval-rules/asks-first";
import { AWAIT_TASK_ALIAS } from "../../execute-tool/await-task/constants";
import {
  CallbackMode,
  CallbackModeDB,
  type CallbackModeValue,
  describeCallbackModes,
  EXECUTE_TOOL_ALIAS,
} from "../../execute-tool/constants";
import { TOOL_HELP_ALIAS } from "../../help-tool/constants";
import type { JwtPayloadType } from "../../identity/auth/types";
import { filterUserPermissionRoles, UserRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { RunningTaskRegistry } from "../../tasks/watchdog/registry";
import { collectServerDefaults } from "../../unified-ui/_shared/utils";
import { Platform } from "../platforms";
import {
  chatMediaFields,
  chatMediaFieldTexts,
  chatMediaLister,
  resolveChatMedia,
  withChatFolder,
  withCurrentChat,
  withoutAbsentFiles,
  withoutBlankFieldAnnotations,
  withoutUnsetUnknownFields,
} from "./chat-arguments";
import { namedToolLine, toolsNamedInPrompt } from "./prompt-named-tools";
import {
  CORTEX_EDIT_FIND_HINT,
  cortexEditInputExample,
  cortexWriteInputExample,
  EXECUTE_TOOL_ENVELOPE_HINT,
  loggedToolName,
  matchEnumKeyValues,
  rawToolArgumentSchema,
  runCodeInputExample,
  toolCallbackModes,
  toolFieldEvidence,
  toolSchemaSummary,
  unknownToolFields,
  withPaginationLimit,
} from "./tool-arguments";
import { generateInputSchema } from "./tool-input-schema";
import { dropEnumValues, toolInputToJsonSchema } from "./tool-json-schema";
import {
  describeMediaModelArgument,
  explicitImageModelId,
  explicitVideoModelId,
  imageModelIssues,
  imageOnlyVideoModelIds,
  textOnlyImageModel,
  textOnlyImageModelIds,
  VIDEO_MODEL_CHOICE_HINT,
  videoModelIssues,
  withMediaModelId,
} from "./tools-loader/media-model-arguments";

export { generateInputSchema } from "./tool-input-schema";
export {
  imageOnlyVideoModelIds,
  textOnlyImageModelIds,
} from "./tools-loader/media-model-arguments";

/**
 * CoreTool type from AI SDK
 * This is the ONLY tool type we use - no custom wrappers or conversions
 * The actual types are inferred by the tool() function at creation time
 * We don't specify generic parameters - they're inferred from the tool() call
 */
export type CoreTool = ToolSet[string];

type RouteModelArgs = (
  args: Record<string, WidgetData>,
) => Record<string, WidgetData>;

const LOCAL_CATALOG_SLICE_MS = 8;

/**
 * What a model is shown of a tool's fields. While the set image model takes text
 * only, generate_image lists no reference field: uncensored-lm filled it all the
 * same and every such call was refused (prod 6Ct885w1). The field stays
 * accepted, for an edit on a model the user picked.
 */
function advertisedFields(
  toolName: string,
  schema: JSONSchema7,
  textOnlyImage: boolean,
): JSONSchema7 {
  if (!textOnlyImage || toolName !== IMAGE_GEN_ALIAS) {
    return schema;
  }
  return {
    ...schema,
    properties: Object.fromEntries(
      Object.entries(schema.properties ?? {}).filter(
        ([field]) => field !== "inputMediaUrl",
      ),
    ),
  };
}
/** Tool imports at least this slow stay in the finished-phase ring. */
const SLOW_TOOL_IMPORT_MS = 20;
const LOCAL_EXECUTE_TOOL_HINT =
  "Use the local tool name exactly as listed, without an instance prefix. Omit instanceId.";
/** Help the model identify the target when only its arguments were supplied. */
function selfTargetDetail(input: WidgetData | undefined): string {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date ||
    Object.hasOwn(input, "toolName")
  ) {
    return "";
  }
  const fields = Object.keys(input)
    .filter((key) => /^[a-z][a-z0-9_-]{0,47}$/i.test(key))
    .slice(0, 8);
  if (
    ["favoriteId", "prompt", "taskTitle"].every((field) =>
      fields.includes(field),
    )
  ) {
    return `For a delegation using these fields, use ${AI_RUN_ALIAS} as the outer toolName if it is in the tool catalog. Keep the arguments inside input. `;
  }
  if (
    typeof input["model"] === "string" &&
    typeof input["prompt"] === "string" &&
    typeof input["inputMediaUrl"] === "string"
  ) {
    return `Use ${IMAGE_GEN_ALIAS} as the outer toolName for an image edit, or ${MUSIC_GEN_ALIAS} for a music request, when that target is available. Keep model, prompt, and the media reference inside input. `;
  }
  // {"toolName":"execute-tool","input":{"input":...}} names no tool anywhere.
  if (Object.keys(input).every((key) => key === "input")) {
    return `This call names no tool: ${EXECUTE_TOOL_ALIAS} only passes a call on. Set toolName to the tool you want from the catalog. `;
  }
  return fields.length
    ? `input holds ${fields.join(", ")}. Set toolName to the tool that accepts those fields. `
    : "";
}

/** Every tool of this turn whose schema takes exactly these fields. */
function toolsTakingFields(
  offered: readonly CreateApiEndpointAny[],
  input: Record<string, WidgetData>,
  user: JwtPayloadType,
): string[] {
  const keys = Object.keys(input);
  // prompt alone fits every generator, also those the catalog only names in
  // prose, so it never points at one tool.
  if (keys.length === 0 || (keys.length === 1 && keys[0] === "prompt")) {
    return [];
  }
  const userRoles = filterUserPermissionRoles(user.roles);
  return offered.flatMap((endpoint) => {
    const name = getPreferredToolName(endpoint);
    // Removing something must be named, never derived from an id alone.
    if (name === EXECUTE_TOOL_ALIAS || endpoint.method === Methods.DELETE) {
      return [];
    }
    const schema = generateInputSchema(endpoint, userRoles);
    const declared = toolInputToJsonSchema(schema);
    const [field] = keys;
    const selector =
      field === undefined ? undefined : declared.properties?.[field];
    // A single optional argument identifies a read only when the schema lists its values.
    const isReadSelector =
      endpoint.method === Methods.GET &&
      typeof selector === "object" &&
      selector.enum !== undefined;
    return keys.every((key) => Object.hasOwn(schema.shape, key)) &&
      ((declared.required?.length ?? 0) > 0 ||
        keys.length > 1 ||
        isReadSelector) &&
      schema.safeParse(input).success
      ? [name]
      : [];
  });
}

/**
 * Tools that take most of these fields when none takes all of them (deepseek
 * sent execute-tool { input: { name, title, description } } with no target,
 * prod rNimmhmG): the names to choose from, best match first.
 */
function toolsPartlyTakingFields(
  offered: readonly CreateApiEndpointAny[],
  input: Record<string, WidgetData>,
  user: JwtPayloadType,
): string[] {
  const keys = Object.keys(input);
  if (keys.length < 2) {
    return [];
  }
  const userRoles = filterUserPermissionRoles(user.roles);
  return offered
    .flatMap((endpoint) => {
      const name = getPreferredToolName(endpoint);
      if (name === EXECUTE_TOOL_ALIAS || endpoint.method === Methods.DELETE) {
        return [];
      }
      const { shape } = generateInputSchema(endpoint, userRoles);
      const shared = keys.filter((key) => Object.hasOwn(shape, key)).length;
      return shared >= 2 && shared * 2 >= keys.length ? [{ name, shared }] : [];
    })
    .toSorted((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map(({ name }) => name);
}

function mixedToolInputIssue(
  offered: readonly CreateApiEndpointAny[],
  targetName: string,
  input: Record<string, WidgetData>,
  user: JwtPayloadType,
): string | undefined {
  const name = getPreferredName(targetName);
  const endpoint = offered.find(
    (candidate) => getPreferredToolName(candidate) === name,
  );
  if (!endpoint) {
    return undefined;
  }
  const schema = generateInputSchema(
    endpoint,
    filterUserPermissionRoles(user.roles),
  );
  const fields = Object.entries(input);
  const ownFields = fields.filter(([key]) => Object.hasOwn(schema.shape, key));
  const otherFields = fields.filter(
    ([key]) => !Object.hasOwn(schema.shape, key),
  );
  if (
    ownFields.length === 0 ||
    otherFields.length === 0 ||
    !schema.safeParse(Object.fromEntries(ownFields)).success
  ) {
    return undefined;
  }
  const [other, ...alternatives] = toolsTakingFields(
    offered,
    Object.fromEntries(otherFields),
    user,
  );
  if (!other || alternatives.length > 0) {
    return undefined;
  }
  return `This input combines fields for ${name} and ${other}. If both actions are intended, send separate calls. Use ${ownFields.map(([key]) => key).join(", ")} for ${name} and ${otherFields.map(([key]) => key).join(", ")} for ${other}.`;
}

/**
 * The offered tool a dispatch names in `input.name` or `input.tool`, the keys
 * other call formats use for it: { toolName: "execute-tool", input: { name: "rename-thread",
 * title, description } } (deepseek, prod rNimmhmG, 54 calls). Only an exact
 * tool name counts, and only for a tool without a field of that name itself.
 */
function targetInNameField(
  offered: readonly CreateApiEndpointAny[],
  input: Record<string, WidgetData>,
  user: JwtPayloadType,
): { toolName: string; input: Record<string, WidgetData> } | undefined {
  const key = ["name", "tool"].find(
    (field) => typeof input[field] === "string",
  );
  const name = key === undefined ? undefined : input[key];
  if (key === undefined || typeof name !== "string") {
    return undefined;
  }
  const fields = Object.fromEntries(
    Object.entries(input).filter(([field]) => field !== key),
  );
  const wanted = getPreferredName(name.trim());
  const target = offered.find(
    (endpoint) => getPreferredToolName(endpoint) === wanted,
  );
  if (!target || wanted === EXECUTE_TOOL_ALIAS) {
    return undefined;
  }
  const { shape } = generateInputSchema(
    target,
    filterUserPermissionRoles(user.roles),
  );
  return Object.hasOwn(shape, key)
    ? undefined
    : { toolName: wanted, input: fields };
}

/** The cortex-search fields of a cortex-list call that holds search words. */
function fileSearchByList(
  toolName: WidgetData | undefined,
  input: WidgetData | undefined,
): Record<string, WidgetData> | undefined {
  if (
    typeof toolName !== "string" ||
    getPreferredName(toolName) !== CORTEX_LIST_ALIAS ||
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date
  ) {
    return undefined;
  }
  const { q, query = q, path, ...rest } = input;
  return typeof query === "string" &&
    query.trim() !== "" &&
    (q === undefined || q === query) &&
    Object.keys(rest).every((key) => key === "maxResults")
    ? { query, ...(path !== undefined && path !== "" && { path }), ...rest }
    : undefined;
}

/**
 * A dispatch that names no tool, or the dispatcher itself, while its input
 * holds a tool's fields. When exactly one tool offered in this turn takes
 * those fields, that is the call; otherwise the candidates go into the
 * refusal. Replaces one hand-written shape per incident: 60 calls in six days
 * on prod had fields only one offered tool takes ({ title, description },
 * { text, voiceId }, { url }), or fields the model had to choose for
 * ({ query, maxResults }).
 *
 * Two named tools are rerouted, all read only: fetch-url with search words and
 * no address can only be a web search, and models kept sending it after the
 * description and the refusal said so (prod Zlvoe8ma). cortex-list with search
 * words can only be a file search (prod hJAGGkdq).
 */
function resolveOfferedTarget(
  args: Record<string, WidgetData>,
  offered: readonly CreateApiEndpointAny[],
  user: JwtPayloadType,
): { args: Record<string, WidgetData>; candidates: readonly string[] } {
  const normalized = normalizeExecuteToolArgs(args);
  const { toolName, input, instanceId, callbackMode, ...outerFields } =
    normalized;
  const searchByFetch =
    typeof toolName === "string" &&
    getPreferredName(toolName) === FETCH_URL_ALIAS &&
    input &&
    typeof input === "object" &&
    Object.hasOwn(input, "query") &&
    !Object.hasOwn(input, "url");
  if (
    searchByFetch &&
    instanceId === undefined &&
    Object.keys(outerFields).length === 0 &&
    !Array.isArray(input) &&
    !(input instanceof Date) &&
    toolsTakingFields(offered, input, user).includes(WEB_SEARCH_ALIAS)
  ) {
    return {
      args: { ...normalized, toolName: WEB_SEARCH_ALIAS },
      candidates: [],
    };
  }
  const fileSearch =
    instanceId === undefined && Object.keys(outerFields).length === 0
      ? fileSearchByList(toolName, input)
      : undefined;
  if (
    fileSearch &&
    toolsTakingFields(offered, fileSearch, user).includes(CORTEX_SEARCH_ALIAS)
  ) {
    return {
      args: {
        ...normalized,
        toolName: CORTEX_SEARCH_ALIAS,
        input: fileSearch,
      },
      candidates: [],
    };
  }
  if (
    instanceId !== undefined ||
    (typeof toolName === "string" &&
      toolName.trim() !== "" &&
      toolName !== EXECUTE_TOOL_ALIAS) ||
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date ||
    Object.hasOwn(input, "toolName") ||
    Object.entries(outerFields).some(
      ([key, value]) =>
        Object.hasOwn(input, key) && !Object.is(input[key], value),
    )
  ) {
    return { args, candidates: [] };
  }
  const named =
    Object.keys(outerFields).length === 0
      ? targetInNameField(offered, input, user)
      : undefined;
  if (named) {
    return { args: { ...normalized, ...named }, candidates: [named.toolName] };
  }
  // The model can split a target's arguments across the dispatcher and input.
  // Preserve every field and lift them only when exactly one offered schema accepts them.
  const targetInput = { ...input, ...outerFields };
  const candidates = toolsTakingFields(offered, targetInput, user);
  const [only] = candidates;
  return candidates.length === 1 && only !== undefined
    ? {
        args: {
          toolName: only,
          input: targetInput,
          ...(callbackMode !== undefined && { callbackMode }),
        },
        candidates,
      }
    : { args, candidates };
}

const schemaLookups = new WeakMap<ToolExecutionContext, Map<string, number>>();
/** A model that keeps sending the same empty call gets the refusal again. */
const LOOKUPS_PER_TARGET = 2;

/**
 * A call that names a tool and nothing else, for a tool that needs fields,
 * asks what the tool takes: glm-5.3 opens a job with such calls to several
 * tools within milliseconds (prod lx3yVHS6 and 66Xrw0M_, 330 calls to
 * 2026-12-27). It is answered with the tool's schema instead of a refusal the
 * next call had to guess from. Nothing of the named tool runs. It holds for
 * every tool the caller may use: thread-messages and newsletter-subscribe were
 * called this way without standing in the prompt.
 */
function asSchemaLookup(
  target: CreateApiEndpointAny,
  offered: readonly CreateApiEndpointAny[],
  context: ToolExecutionContext,
  mayCall: (preferredName: string) => boolean,
): Record<string, WidgetData> | undefined {
  const name = getPreferredToolName(target);
  if (
    name === TOOL_HELP_ALIAS ||
    name === EXECUTE_TOOL_ALIAS ||
    !mayCall(name) ||
    !offered.some((item) => getPreferredToolName(item) === TOOL_HELP_ALIAS)
  ) {
    return undefined;
  }
  const lookups = schemaLookups.get(context) ?? new Map<string, number>();
  const asked = lookups.get(name) ?? 0;
  if (asked >= LOOKUPS_PER_TARGET) {
    return undefined;
  }
  lookups.set(name, asked + 1);
  schemaLookups.set(context, lookups);
  return { toolName: TOOL_HELP_ALIAS, input: { toolName: name } };
}

function yieldEventLoopTurn(): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

const SAVE_CHAT_MEDIA_DESCRIPTION =
  "Keep an independent copy of a picture, video or audio file in Cortex. For a chat attachment or tool output, pass its exact media name as source. Use the returned mediaUrl with media tools and the returned link in Cortex notes.";

/**
 * Create AI SDK CoreTool from endpoint
 * This is the ONLY AI-specific logic - converting to AI SDK format
 */
export function createToolFromEndpoint(
  endpoint: CreateApiEndpointAny,
  context: {
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
    requiresConfirmation: boolean;
    routeModelArgs?: RouteModelArgs;
    /** The image model set for this turn takes no reference picture. */
    textOnlyImage?: boolean;
    /**
     * Local tools of this turn that execute-tool can run and the model knows
     * by name: those in the catalog and those the prompt names. An empty call
     * to generate_image is a question about its fields either way.
     */
    offeredTargets?: readonly CreateApiEndpointAny[];
    /** Whether this turn may run a tool; offered targets alone if left out. */
    mayCallTool?: (preferredName: string) => boolean;
  },
): CoreTool {
  const translation = endpoint.scopedTranslation.scopedT(context.locale);
  const toolName = getPreferredToolName(endpoint);
  const description =
    toolName === CORTEX_SAVE_MEDIA_ALIAS
      ? SAVE_CHAT_MEDIA_DESCRIPTION
      : translation.t(aiDescriptionOf(endpoint));

  // Generate Zod schema from fields (with transforms)
  // Pass caller roles so `visibleFor`-gated fields are excluded from the AI tool schema
  const permissionRoles = filterUserPermissionRoles(context.user.roles);
  const zodSchemaWithTransforms = generateInputSchema(
    endpoint,
    permissionRoles,
  );

  // Provider-safe draft-7 JSON Schema (recursive refs inlined, see tool-json-schema.ts)
  // with the field descriptions in the tool description's locale. The
  // system-prompt catalog summary stays compact (buildSchemaSummary).
  const jsonSchemaObject = addFieldDescriptions(
    toolInputToJsonSchema(zodSchemaWithTransforms),
    endpoint.fields,
    (key) => translation.t(key),
  );

  const allowsRemoteDispatch =
    !context.user.isPublic &&
    chatReachesInstances(context.toolExecutionContext);
  const dispatchHint = allowsRemoteDispatch
    ? EXECUTE_TOOL_ENVELOPE_HINT
    : `${EXECUTE_TOOL_ENVELOPE_HINT} ${LOCAL_EXECUTE_TOOL_HINT}`;

  // Inject optional control parameters into the JSON schema so the AI knows
  // it can pass them alongside regular tool args. These are stripped during
  // validation and handled separately by tool-call-handler and the execute handler.
  //
  // Skip injection for:
  // - await-task: has its own stream-pause mechanism, callbackMode would interfere
  // - execute-tool: has callbackMode as a native field in its definition schema
  const schemaObj = jsonSchemaObject as JSONSchema7 & {
    properties?: Record<string, JSONSchema7>;
  };
  for (const [field, text] of chatMediaFieldTexts(toolName)) {
    const schema = schemaObj.properties?.[field];
    if (schema) {
      schema.description = text;
    }
  }
  const savedSource = schemaObj.properties?.["source"];
  if (toolName === CORTEX_SAVE_MEDIA_ALIAS && savedSource) {
    savedSource.description =
      "For a chat attachment or tool output, copy its exact media name here. An existing Cortex path or stored URL also works.";
  }
  if (toolName === VIDEO_GEN_ALIAS) {
    dropEnumValues(
      schemaObj,
      new Set(Object.values(VideoGenModelId).filter(isRetiredVideoModel)),
    );
  }
  if (toolName === EXECUTE_TOOL_ALIAS) {
    // The shared endpoint defaults omitted input for zero-argument calls.
    // Advertising that default invites models to use it for every target.
    schemaObj.required = [...new Set([...(schemaObj.required ?? []), "input"])];
    const inputField = schemaObj.properties?.input;
    if (inputField) {
      delete inputField.default;
    }
    // Keep dispatch validation intact if a provider sends an unadvertised
    // remote target. Local-only folders should never offer that field.
    if (!allowsRemoteDispatch && schemaObj.properties) {
      delete schemaObj.properties.instanceId;
      schemaObj.required = schemaObj.required.filter(
        (key) => key !== "instanceId",
      );
    }
  }
  const blockedModes = new Set(
    FOLDER_BLOCKED_CALLBACK_MODES[context.toolExecutionContext.rootFolderId] ??
      [],
  );
  // Only modes this turn can use are offered. A turn that must end on an answer
  // gets no endLoop: ending on a tool call leaves the reader with nothing. The
  // loop asks the same function, and a call that still sends it is accepted.
  const offersMode = (mode: CallbackModeValue): boolean =>
    !blockedModes.has(mode) &&
    (mode !== CallbackMode.END_LOOP ||
      !endLoopNeedsAnswerStep(context.toolExecutionContext));
  // Guests have no callbackMode on execute-tool, and await-task pauses by itself.
  const takesCallbackMode =
    toolName === EXECUTE_TOOL_ALIAS
      ? schemaObj.properties?.callbackMode !== undefined
      : toolName !== AWAIT_TASK_ALIAS;
  if (takesCallbackMode) {
    const offeredModes = (
      toolName === EXECUTE_TOOL_ALIAS ? CallbackModeDB : allCallbackModes
    ).filter(offersMode);
    schemaObj.properties ??= {};
    schemaObj.properties.callbackMode = {
      type: "string",
      enum: offeredModes,
      description: describeCallbackModes(offeredModes),
    };
  }

  // Wrap JSON Schema in AI SDK's jsonSchema() function
  // This creates a FlexibleSchema that the AI SDK can use
  const ownFields = Object.keys(schemaObj.properties ?? {});
  const offersNativeCallbackMode =
    toolName !== EXECUTE_TOOL_ALIAS &&
    schemaObj.properties?.callbackMode !== undefined;
  const normalizeArgs = (
    args: Record<string, WidgetData>,
  ): Record<string, WidgetData> => {
    if (toolName === EXECUTE_TOOL_ALIAS) {
      return normalizeExecuteToolArgs(args);
    }
    const unwrapped = normalizeToolRequestData(
      matchEnumKeyValues(
        schemaObj.properties,
        renameToolFieldAliases(
          toolName,
          ownFields,
          unwrapSelfToolEnvelope(toolName, ownFields, args),
        ),
      ),
      zodSchemaWithTransforms,
    );
    // Native local tools run synchronously when callbackMode is omitted;
    // accept explicit callbackMode="wait" as the same synchronous default.
    if (
      offersNativeCallbackMode &&
      unwrapped["callbackMode"] === CallbackMode.WAIT
    ) {
      return Object.fromEntries(
        Object.entries(unwrapped).filter(([key]) => key !== "callbackMode"),
      );
    }
    return unwrapped;
  };
  // A relayed call names tools of the caller's catalog, not of this one.
  const offeredTargets =
    toolName === EXECUTE_TOOL_ALIAS && !context.routeModelArgs
      ? (context.offeredTargets ?? [])
      : [];
  const mayCallTool =
    context.mayCallTool ??
    ((name: string): boolean =>
      offeredTargets.some((item) => getPreferredToolName(item) === name));
  /** The local tool a call reaches, with its fields; null when relayed. */
  const localCall = async (
    args: Record<string, WidgetData>,
  ): Promise<{
    target: CreateApiEndpointAny;
    input: WidgetData;
    withInput: (input: WidgetData) => Record<string, WidgetData>;
  } | null> => {
    if (context.routeModelArgs) {
      return null;
    }
    const normalized = normalizeArgs(args);
    if (toolName !== EXECUTE_TOOL_ALIAS) {
      return {
        target: endpoint,
        input: normalized,
        withInput: (input) =>
          input && typeof input === "object" && !Array.isArray(input)
            ? Object.fromEntries(Object.entries(input))
            : normalized,
      };
    }
    const { toolName: targetName, instanceId, input } = normalized;
    if (
      typeof targetName !== "string" ||
      instanceId ||
      targetName.includes("__") ||
      targetName === EXECUTE_TOOL_ALIAS
    ) {
      return null;
    }
    const target = await getAccessibleModelTarget(targetName, context.user);
    return target
      ? {
          target,
          input: input ?? {},
          withInput: (next) => ({ ...normalized, input: next }),
        }
      : null;
  };
  const remoteMediaInput = (
    args: Record<string, WidgetData>,
  ): ReturnType<typeof resolveChatMedia> | undefined => {
    if (toolName !== EXECUTE_TOOL_ALIAS) {
      return undefined;
    }
    const { toolName: targetName, instanceId, input } = normalizeArgs(args);
    if (
      typeof targetName !== "string" ||
      (!instanceId && !targetName.includes("__"))
    ) {
      return undefined;
    }
    return resolveChatMedia(
      targetName.split("__").at(-1) ?? targetName,
      input,
      chatMediaLister(context),
      chatHasCortex(context.toolExecutionContext),
    );
  };

  /** An instance named among the fields of a tool that has no such field is where the call goes. */
  const withOuterInstance = async (
    args: Record<string, WidgetData>,
  ): Promise<Record<string, WidgetData>> => {
    const call = toolName === EXECUTE_TOOL_ALIAS ? await localCall(args) : null;
    const input = call?.input;
    if (
      !call ||
      !input ||
      typeof input !== "object" ||
      Array.isArray(input) ||
      input instanceof Date ||
      !Object.hasOwn(input, "instanceId")
    ) {
      return args;
    }
    const { instanceId, ...fields } = input;
    const { properties } = toolInputToJsonSchema(
      generateInputSchema(call.target, permissionRoles),
    );
    return typeof instanceId !== "string" ||
      instanceId.trim() === "" ||
      (properties && Object.hasOwn(properties, "instanceId"))
      ? args
      : { ...call.withInput(fields), instanceId };
  };

  /**
   * A call wrapped a second time under a name that is no tool: its fields are a
   * complete call of the tool named outside (deepseek-1214, prod 2027-01-01
   * 4dKmVvs5). The name of a real tool stays, also one this caller may not use.
   */
  const withoutInventedEnvelope = async (
    args: Record<string, WidgetData>,
  ): Promise<Record<string, WidgetData>> => {
    const call = toolName === EXECUTE_TOOL_ALIAS ? await localCall(args) : null;
    const envelope = z
      .strictObject({
        toolName: z.string(),
        input: z.record(z.string(), WidgetDataSchema),
      })
      .safeParse(call?.input).data;
    if (
      !call ||
      !envelope ||
      envelope.toolName.includes("__") ||
      (await registeredModelTarget(envelope.toolName))
    ) {
      return args;
    }
    const fields = toolInputToJsonSchema(
      generateInputSchema(call.target, permissionRoles),
    );
    const known = fields.properties ?? {};
    return !Object.hasOwn(known, "toolName") &&
      !Object.hasOwn(known, "input") &&
      Object.keys(envelope.input).every((key) => Object.hasOwn(known, key)) &&
      (fields.required ?? []).every((key) => Object.hasOwn(envelope.input, key))
      ? call.withInput(envelope.input)
      : args;
  };

  /** Fill in what the turn and its chat leave only one reading for. */
  const completeArgs = async (
    args: Record<string, WidgetData>,
  ): Promise<Record<string, WidgetData>> => {
    const targeted = await withOuterInstance(
      await withoutInventedEnvelope(
        offeredTargets.length > 0
          ? resolveOfferedTarget(args, offeredTargets, context.user).args
          : args,
      ),
    );
    const call = await localCall(targeted);
    if (!call) {
      const normalized = normalizeArgs(targeted);
      const nested =
        toolName === EXECUTE_TOOL_ALIAS && normalized["toolName"] === undefined
          ? nestedTargetName(normalized)
          : undefined;
      const probed =
        nested !== undefined &&
        offeredTargets.length > 0 &&
        normalized["input"] &&
        Object.keys(normalized["input"]).length === 1
          ? await getAccessibleModelTarget(nested.trim(), context.user)
          : null;
      const lookup = probed
        ? asSchemaLookup(
            probed,
            offeredTargets,
            context.toolExecutionContext,
            mayCallTool,
          )
        : undefined;
      if (lookup) {
        return lookup;
      }
      const remote = await remoteMediaInput(targeted);
      return remote && remote.input !== normalizeArgs(targeted).input
        ? { ...normalizeArgs(targeted), input: remote.input }
        : targeted;
    }
    const { input } = await completeTargetInput(
      call.target,
      call.input,
      context,
    );
    if (
      toolName === EXECUTE_TOOL_ALIAS &&
      input &&
      typeof input === "object" &&
      Object.keys(input).length === 0 &&
      (toolInputToJsonSchema(generateInputSchema(call.target, permissionRoles))
        .required?.length ?? 0) > 0
    ) {
      const lookup = asSchemaLookup(
        call.target,
        offeredTargets,
        context.toolExecutionContext,
        mayCallTool,
      );
      if (lookup) {
        return lookup;
      }
    }
    return input === call.input ? targeted : call.withInput(input);
  };
  const argumentSchema = rawToolArgumentSchema(
    schemaObj,
    zodSchemaWithTransforms,
    normalizeArgs,
  ).superRefine(async (raw, ctx) => {
    const call = await localCall(raw);
    const media = call
      ? await resolveChatMedia(
          getPreferredToolName(call.target),
          call.input,
          chatMediaLister(context),
          chatHasCortex(context.toolExecutionContext),
        )
      : await remoteMediaInput(raw);
    for (const { field, message } of media?.issues ?? []) {
      ctx.addIssue(
        toolName === EXECUTE_TOOL_ALIAS
          ? {
              code: "custom",
              path: ["input"],
              message: `input.${field}: ${message}`,
            }
          : { code: "custom", path: [field], message },
      );
    }
    if (toolName !== EXECUTE_TOOL_ALIAS) {
      if (endpoint.aliases?.includes(IMAGE_GEN_ALIAS)) {
        // "Choose a model that takes your image" misleads when there is none.
        for (const { field, message } of await imageModelIssues(
          withoutAbsentFiles(normalizeArgs(raw), media?.issues ?? []),
          context,
        )) {
          ctx.addIssue({ code: "custom", path: [field], message });
        }
      }
      if (endpoint.aliases?.includes(VIDEO_GEN_ALIAS)) {
        for (const { field, message } of videoModelIssues(
          normalizeArgs(raw),
          context,
        )) {
          ctx.addIssue({ code: "custom", path: [field], message });
        }
      }
      if (endpoint.aliases?.includes(TEXT_TO_SPEECH_ALIAS)) {
        const message = speechTextLengthIssue(raw, schemaObj);
        if (message) {
          ctx.addIssue({ code: "custom", path: ["text"], message });
        }
      }
      const historyTool = endpoint.aliases?.find(
        (alias) =>
          alias === THREAD_MESSAGES_ALIAS ||
          alias === THREAD_EXPORT_ALIAS ||
          alias === THREAD_MEDIA_LIST_ALIAS,
      );
      if (historyTool) {
        const message = incognitoThreadHistoryIssue(historyTool, raw, context);
        if (message) {
          ctx.addIssue({
            code: "custom",
            path: [
              historyTool === THREAD_EXPORT_ALIAS ||
              historyTool === THREAD_MEDIA_LIST_ALIAS
                ? "threadId"
                : "rootFolderId",
            ],
            message,
          });
        }
      }
      if (historyTool === THREAD_MEDIA_LIST_ALIAS) {
        const message = threadMediaListArgumentIssue(raw);
        if (message) {
          ctx.addIssue({ code: "custom", path: ["fileUrl"], message });
        }
      }
      if (endpoint.aliases?.includes(CONTACT_FORM_ALIAS)) {
        const message = incognitoSupportAttachmentIssue(
          normalizeArgs(raw),
          context,
        );
        if (message) {
          ctx.addIssue({ code: "custom", path: ["shareThread"], message });
        }
      }
      if (endpoint.aliases?.includes(THREAD_RENAME_ALIAS)) {
        const message = threadRenamePreviewIssue(normalizeArgs(raw), schemaObj);
        if (message) {
          ctx.addIssue({ code: "custom", path: ["description"], message });
        }
      }
      if (endpoint.aliases?.includes(AI_RUN_ALIAS)) {
        const args = normalizeArgs(raw);
        for (const message of aiRunModelSourceIssues(
          args,
          endpoint,
          context.user,
        )) {
          ctx.addIssue({ code: "custom", path: ["skill"], message });
        }
        const sessionIssue = aiRunSessionIssue(
          args,
          context.user,
          context.toolExecutionContext,
        );
        if (sessionIssue) {
          ctx.addIssue({
            code: "custom",
            path: ["name"],
            message: sessionIssue,
          });
        }
      }
      return;
    }
    const normalized = normalizeExecuteToolArgs(raw);
    const {
      toolName: targetName,
      input,
      instanceId,
    } = context.routeModelArgs?.(normalized) ?? normalized;
    const { candidates } = resolveOfferedTarget(
      raw,
      offeredTargets,
      context.user,
    );
    const chooseTarget =
      candidates.length > 1
        ? `These fields fit ${candidates.join(", ")}. Set the outer toolName to the one you mean and send the same input. `
        : "";
    if (typeof targetName !== "string") {
      if (chooseTarget) {
        ctx.addIssue({
          code: "custom",
          path: ["toolName"],
          message: chooseTarget.trim(),
        });
      }
      const nested = nestedTargetName(normalized);
      if (nested !== undefined) {
        const name = JSON.stringify(nested);
        const inner = normalized["input"];
        const argumentArray =
          inner &&
          typeof inner === "object" &&
          "input" in inner &&
          Object.hasOwn(inner, "input") &&
          Array.isArray(inner.input);
        const inputHint = argumentArray
          ? " Replace the nested input array with one JSON object. Put each argument in its named field, including any fields sent beside the array."
          : "";
        ctx.addIssue({
          code: "custom",
          path: ["toolName"],
          message: `The tool name belongs at the top level, not inside input. No tool ran. To run it, send {"toolName":${name},"input":{...}} with its fields, or "input":{} if it takes none.${inputHint} To read what it takes, send {"toolName":"${TOOL_HELP_ALIAS}","input":{"toolName":${name}}}.`,
        });
      }
      return;
    }
    if (targetName === EXECUTE_TOOL_ALIAS && !instanceId) {
      const partly =
        !chooseTarget &&
        input &&
        typeof input === "object" &&
        !Array.isArray(input) &&
        !(input instanceof Date)
          ? toolsPartlyTakingFields(offeredTargets, input, context.user)
          : [];
      const partlyHint =
        partly.length > 0
          ? `These fields partly fit ${partly.join(", ")}. Set the outer toolName to the one you mean and send only the fields it takes; read them with {"toolName":"${TOOL_HELP_ALIAS}","input":{"toolName":"${partly[0]}"}}. `
          : "";
      ctx.addIssue({
        code: "custom",
        path: ["toolName"],
        message: `Nested execute-tool envelope is ambiguous. ${chooseTarget || partlyHint || selfTargetDetail(input)}${EXECUTE_TOOL_ENVELOPE_HINT}`,
      });
      return;
    }
    if (targetName.includes("__") || instanceId) {
      // The receiving instance validates against its own deployed target.
      return;
    }
    const targetIssues = await modelTargetIssues(
      targetName,
      withoutAbsentFiles(input, media?.issues ?? []),
      context.user,
      "model",
      {
        user: context.user,
        locale: context.locale,
        platform: Platform.AI,
        toolExecutionContext: context.toolExecutionContext,
      },
    );
    for (const message of targetIssues) {
      ctx.addIssue({ code: "custom", path: ["input"], message });
    }
    // The fields of another tool under this name (glm-5.3 sent { path, find,
    // replace } to rename-thread and { url } to web-search, prod 2026-12-26).
    if (
      targetIssues.length > 0 &&
      input &&
      typeof input === "object" &&
      !Array.isArray(input) &&
      !(input instanceof Date)
    ) {
      const fitting = toolsTakingFields(offeredTargets, input, context.user);
      // Search words beside saveTo or an invented field fit no schema, so no
      // field check names the search tool (prod Zlvoe8ma, uAqet5Hk).
      const searchByFetch =
        (targetName === FETCH_URL_ALIAS ||
          targetName === FETCH_URL_SHORT_ALIAS) &&
        "query" in input &&
        !("url" in input) &&
        offeredTargets.some(
          (offered) => getPreferredToolName(offered) === WEB_SEARCH_ALIAS,
        );
      const message =
        fitting.length > 0 && !fitting.includes(getPreferredName(targetName))
          ? `These fields fit ${fitting.join(", ")}. To call one of those tools, keep the same input and put its name in the outer toolName of execute-tool.`
          : searchByFetch
            ? `To search the web, set the outer toolName to ${WEB_SEARCH_ALIAS} and send {"query":...} in input.`
            : mixedToolInputIssue(
                offeredTargets,
                targetName,
                input,
                context.user,
              );
      if (message) {
        ctx.addIssue({ code: "custom", path: ["input"], message });
      }
    }
  });
  // Some provider adapters invoke execute directly. Validate those calls too,
  // while avoiding a second target-schema lookup for the SDK's validated input.
  const validatedCalls = new WeakSet<Record<string, WidgetData>>();
  // The endpoint's widget needs a flat object with optional fields. The model
  // must choose a complete form before it runs. Keep the existing validator
  // underneath so partial calls get field-specific recovery.
  const advertisedSchema: JSONSchema7 =
    toolName === AI_RUN_ALIAS
      ? {
          ...jsonSchemaObject,
          required: [
            ...new Set([...(jsonSchemaObject.required ?? []), "prompt"]),
          ],
          anyOf: ["skill", "favoriteId", "provider"]
            // Only an admin sees the own subscriptions.
            .filter((name) => name in (jsonSchemaObject.properties ?? {}))
            .map((name) => ({ type: "object" as const, required: [name] })),
        }
      : advertisedFields(
          toolName,
          jsonSchemaObject,
          context.textOnlyImage === true,
        );
  const inputSchema = jsonSchema<Record<string, WidgetData>>(advertisedSchema, {
    validate: async (value) => {
      const record = z.record(z.string(), WidgetDataSchema).safeParse(value);
      // The returned value is what the loop stores and the model reads back,
      // so a call whose target was derived is recorded with its tool name.
      const result = await argumentSchema.safeParseAsync(
        record.success ? await completeArgs(record.data) : value,
      );
      if (!result.success) {
        return { success: false, error: result.error };
      }
      validatedCalls.add(result.data);
      return { success: true, value: result.data };
    },
  });

  return tool({
    description:
      toolName === EXECUTE_TOOL_ALIAS
        ? `${description} ${dispatchHint}`
        : toolName === IMAGE_GEN_ALIAS
          ? `${description} ${IMAGE_TOOL_ARGUMENT_GUIDANCE}`
          : description,
    inputSchema,
    execute: async (sentParams, options) => {
      const validated = validatedCalls.delete(sentParams);
      const params = validated ? sentParams : await completeArgs(sentParams);
      if (!validated) {
        const checked = await argumentSchema.safeParseAsync(params);
        if (!checked.success) {
          const { scopedTranslation } = await import("./i18n");
          return fail({
            message: scopedTranslation
              .scopedT(context.locale)
              .t("executor.errors.parameterValidationFailed", {
                errors: checked.error.message,
              }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }
      // Extract callbackMode from params - async modes (detach, wakeUp) route through
      // RouteExecuteRepository which handles task creation, backfill, and resume-stream.
      // For execute-tool itself, callbackMode must stay in restParams so the route
      // handler receives it (execute-tool handles all callbackModes natively).
      const normalized = normalizeArgs(params);
      if (normalized !== params) {
        context.logger.info("[ToolsLoader] Normalized model tool arguments", {
          toolName,
          callbackMode: CallbackModeDB.find(
            (mode) => mode === normalized["callbackMode"],
          ),
        });
      }
      const dispatchArgs = context.routeModelArgs?.(normalized) ?? normalized;
      const { callbackMode: callbackModeParam, ...strippedParams } =
        dispatchArgs;
      const baseParams =
        toolName === EXECUTE_TOOL_ALIAS && callbackModeParam !== undefined
          ? { ...strippedParams, callbackMode: callbackModeParam }
          : strippedParams;

      // Apply field-level serverDefault callbacks for hidden fields.
      // Fields with hiddenForPlatforms are stripped from the AI tool schema,
      // but serverDefault resolves trusted values from request context.
      const serverDefaults = collectServerDefaults(
        endpoint.fields,
        permissionRoles,
        Platform.AI,
      );
      const serverDefaultPatch: Record<string, WidgetData> = {};
      if (Object.keys(serverDefaults).length > 0) {
        const ctx = {
          user: context.user,
          locale: context.locale,
          platform: Platform.AI as Platform,
          toolExecutionContext: context.toolExecutionContext,
        };
        for (const [key, resolver] of Object.entries(serverDefaults)) {
          const resolved = await resolver(ctx);
          if (resolved !== undefined) {
            serverDefaultPatch[key] = resolved;
          }
        }
      }

      const restParams: Record<string, WidgetData> = {
        ...baseParams,
        ...serverDefaultPatch,
      };

      // CallbackMode is imported at the top of the file - use it directly (no async import needed)
      const callbackMode = CallbackModeDB.find(
        (mode) => mode === callbackModeParam,
      );

      context.logger.debug("[ToolsLoader] CoreTool execute called", {
        toolName,
        callbackMode,
        threadId: context.toolExecutionContext.threadId,
        aiMessageId: context.toolExecutionContext.aiMessageId,
        toolExecutionContextRef: !!context.toolExecutionContext,
      });
      // Defense in depth: reject callback modes blocked for this folder type
      // even if the AI bypassed the schema enum restriction.
      const folderBlockedModes =
        FOLDER_BLOCKED_CALLBACK_MODES[
          context.toolExecutionContext.rootFolderId
        ] ?? [];
      if (callbackMode && folderBlockedModes.includes(callbackMode)) {
        context.logger.warn(
          "[ToolsLoader] Blocked callbackMode for restricted folder",
          {
            toolName,
            callbackMode,
            rootFolderId: context.toolExecutionContext.rootFolderId,
          },
        );
        const { scopedTranslation } = await import("./i18n");
        return fail({
          message: scopedTranslation
            .scopedT(context.locale)
            .t("executor.errors.parameterValidationFailed", {
              errors:
                "callbackMode: not available in this conversation type. Omit callbackMode to run the tool now.",
            }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Race tool execution against the abort signal so cancellation
      // kills even long-running tool calls immediately.
      const streamSignal = context.toolExecutionContext.abortSignal;
      const callSignal = options?.abortSignal;
      const abortSignal =
        streamSignal && callSignal
          ? combineAbortSignals([streamSignal, callSignal])
          : (streamSignal ?? callSignal);
      const executeToolInline = async (): Promise<WidgetData> => {
        // Detach and wakeUp need task creation + backfill + resume-stream scheduling.
        // Route through RouteExecuteRepository which handles both modes.
        // execute-tool always routes through RouteExecuteRepository directly
        // so callerToolCallId (options.toolCallId) is available for deduplication.
        // If this tool requires confirmation, do NOT execute it.
        // The stream layer sets stepHasToolsAwaitingConfirmation=true and aborts at finish-step.
        // Confirmation UI shows, user confirms, then tool-confirmation-handler executes.
        // Return a placeholder so the AI SDK has a result and the stream ends cleanly.
        if (context.requiresConfirmation) {
          context.logger.info(
            "[ToolsLoader] tool requires confirmation - returning placeholder without executing",
            { toolName, callbackMode },
          );
          return {
            status: "waiting_for_confirmation",
            hint: "Waiting for user confirmation before executing.",
          };
        }

        // All tools route through RouteExecuteRepository so execute-tool is the single
        // execution path. This covers WAIT, END_LOOP, DETACH, WAKE_UP, APPROVE, and
        // plain synchronous tools with no callbackMode.
        //
        // For WAIT/END_LOOP modes: eagerly mark waitingForRemoteResult on the SHARED
        // toolExecutionContext SYNCHRONOUSLY (before any await). The AI SDK can emit finish-step
        // concurrently with async tool execution. If we wait until after DB operations in
        // RouteExecuteRepository.execute(), FinishStep fires while waitingForRemoteResult
        // is still undefined and skips the REMOTE_TOOL_WAIT abort, leaving thread "idle".
        // We eagerly set it now, then reset it after execute() if no WAIT task was created.
        // For execute-tool: effective callbackMode is in restParams.callbackMode.
        const earlyCallbackMode =
          toolName === EXECUTE_TOOL_ALIAS
            ? (restParams.callbackMode ?? CallbackMode.WAIT)
            : callbackMode;
        // For execute-tool: only eagerly set waitingForRemoteResult when there IS a remote
        // instanceId (remote WAIT creates a task that blocks the stream). For local inline
        // execution (no instanceId), execute-tool runs generate_image etc. synchronously and
        // the result is returned inline — setting waitingForRemoteResult=true here would cause
        // processToolResult to skip writing the result to DB (it checks the flag before execute()
        // returns and resets it), leaving the thread with a tool-call but no tool-result →
        // AI_MissingToolResultsError on the next step.
        const isRemoteExecuteToolWait =
          toolName === EXECUTE_TOOL_ALIAS &&
          restParams.instanceId !== undefined &&
          restParams.instanceId !== null;
        const didEagerlySetWaiting =
          (earlyCallbackMode === CallbackMode.WAIT ||
            earlyCallbackMode === CallbackMode.END_LOOP) &&
          !!context.toolExecutionContext &&
          (toolName !== EXECUTE_TOOL_ALIAS || isRemoteExecuteToolWait);
        if (didEagerlySetWaiting) {
          context.toolExecutionContext.waitingForRemoteResult = true;
        }

        // Inject the correct toolMessageId for this specific parallel tool call.
        // pendingToolMessages is keyed by an EFFECTIVE toolCallId - populated
        // by the loop's tool-call handler under the raw id normally, or under
        // a de-duplicated key when the provider reused the raw id for two
        // calls in one step (see duplicateToolCallKeys on toolExecutionContext).
        // claimExecuteToolCallId resolves which one THIS execute()
        // invocation corresponds to (executeClaimCount tracks how many times
        // we've claimed for this raw id so far - shared with no one else).
        // The AI SDK may call execute() before stream-part-handler processes the tool-call event,
        // so spin-wait up to 200ms (20 × 10ms) for the entry to appear.
        // Resolve per-call toolMessageId BEFORE touching shared toolExecutionContext.
        // Two parallel tools each have a distinct options.toolCallId.
        // We must NOT write to context.toolExecutionContext.callerToolCallId (shared) here —
        // that would race with the sibling call and both would end up with the same ID.
        // Instead, resolve the values locally and pass a per-call context snapshot.
        let perCallToolMessageId: string | undefined;
        let perCallLeafMessageId: string | null = null;
        let effectiveToolCallId = options?.toolCallId;
        let perCallPending: PendingToolEntry | undefined;

        if (options?.toolCallId && context.toolExecutionContext) {
          effectiveToolCallId = claimExecuteToolCallId(
            context.toolExecutionContext,
            options.toolCallId,
          );
          let pending =
            context.toolExecutionContext.pendingToolMessages?.get(
              effectiveToolCallId,
            );
          if (!pending) {
            // Brief spin-wait: stream-part-handler is processing the tool-call event concurrently.
            // In practice this resolves within 1-2 ticks; 200ms cap is a generous safety bound.
            for (let i = 0; i < 20 && !pending; i++) {
              await new Promise<void>((resolve) => {
                setTimeout(resolve, 10);
              });
              pending =
                context.toolExecutionContext.pendingToolMessages?.get(
                  effectiveToolCallId,
                );
            }
          }
          if (pending) {
            perCallPending = pending;
            perCallToolMessageId = pending.messageId;
            perCallLeafMessageId =
              pending.toolCallData?.parentId ??
              context.toolExecutionContext.leafMessageId ??
              null;
          }
        }

        const { RouteExecuteRepository } =
          await import("../../execute-tool/repository");
        const { scopedTranslation: executeScopedT } = await import("./i18n");
        const { t: execT } = executeScopedT.scopedT(context.locale);

        // execute-tool: restParams already has the correct shape ({ toolName, input, callbackMode, instanceId? })
        // Other tools: wrap in { toolName, input: restParams, callbackMode }
        const { default: dispatchDefinition } =
          await import("../../execute-tool/definition");
        // Apply the schema's execution defaults only here. The SDK call and
        // history keep the original model arguments, including an omitted mode.
        const executeData = dispatchDefinition.POST.requestSchema.safeParse(
          toolName === EXECUTE_TOOL_ALIAS
            ? restParams
            : { toolName, input: restParams, callbackMode },
        );
        if (!executeData.success) {
          return fail({
            message: execT("executor.errors.parameterValidationFailed", {
              errors: executeData.error.message,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        // A tool the credits layer already refused in this reply is not run
        // again: the balance has not changed, and the model must stop and
        // tell the user instead of retrying with other arguments.
        const paidToolName = executeData.data.toolName;
        if (
          context.toolExecutionContext.paymentRefusedTools?.has(paidToolName)
        ) {
          context.logger.info(
            "[ToolsLoader] Skipped a tool refused for credits earlier in this reply",
            { toolName: paidToolName },
          );
          // The first refusal in this reply has its error row; a skipped
          // repeat ran nothing and is this info line, not a second row.
          if (options?.toolCallId) {
            markToolFailureLogged(options.toolCallId);
          }
          return fail({
            message: execT("executor.errors.paymentRefusedSkip", {
              toolName: paidToolName,
            }),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          });
        }

        // Ensure all calls in this turn share one executedToolsInTurn Set so
        // skill requiredOrder guardrails observe earlier completed calls.
        if (
          context.toolExecutionContext &&
          !context.toolExecutionContext.executedToolsInTurn
        ) {
          context.toolExecutionContext.executedToolsInTurn = new Set<string>();
        }

        // Build a per-call context snapshot with the resolved IDs.
        // Reset waitingForRemoteResult to false in the copy so we can detect whether
        // RouteExecuteRepository.execute() actually created a WAIT task (sets it to true).
        // This avoids mutating the shared toolExecutionContext which would race with sibling parallel calls.
        const perCalltoolExecutionContext = context.toolExecutionContext
          ? {
              ...context.toolExecutionContext,
              abortSignal,
              waitingForRemoteResult: false as boolean | undefined,
              // Effective (possibly de-duplicated) id, not the raw SDK id -
              // nested lookups (local.ts, remote.ts, guards.ts) read this
              // field back out of pendingToolMessages, so it must match
              // whatever key the entry actually lives under.
              callerToolCallId: effectiveToolCallId,
              currentToolMessageId:
                perCallToolMessageId ??
                context.toolExecutionContext.currentToolMessageId,
              leafMessageId:
                perCallLeafMessageId ??
                context.toolExecutionContext.leafMessageId,
              // Pass the tool's configured stream timeout so execute-tool/escalateToTask
              // can use it instead of the hardcoded 90s default.
              // undefined = not set on definition → callers use default 90_000.
              callerTimeoutMs: endpoint.streamTimeoutMs,
            }
          : context.toolExecutionContext;

        context.logger.debug(
          "[ToolsLoader] executing via RouteExecuteRepository",
          {
            toolName,
            callbackMode,
            callerToolCallId: options?.toolCallId,
            currentToolMessageId:
              perCalltoolExecutionContext?.currentToolMessageId,
            aiMessageId: context.toolExecutionContext.aiMessageId,
          },
        );

        inheritChatMediaNames(
          context.toolExecutionContext,
          perCalltoolExecutionContext,
        );
        rememberCallMessages(perCalltoolExecutionContext, options?.messages);
        const result = await RouteExecuteRepository.execute(
          executeData.data,
          context.user,
          context.locale,
          context.logger,
          execT,
          perCalltoolExecutionContext ?? context.toolExecutionContext,
          Platform.AI,
        );

        // Propagate waitingForRemoteResult back to the shared toolExecutionContext.
        // perCalltoolExecutionContext started with waitingForRemoteResult=false; execute() sets it
        // to true only when a real remote WAIT/END_LOOP task was created.
        // If execute() did NOT create a WAIT task, reset the eager flag we set above.
        // Propagate the confirmation gate back to the shared toolExecutionContext.
        // execute-tool's gate sets the flag on the per-call snapshot; stopWhen
        // and finish-step read the shared context - without this the stream
        // would start the AI-response turn despite the pending confirmation.
        if (
          perCalltoolExecutionContext?.stepHasToolsAwaitingConfirmation &&
          context.toolExecutionContext
        ) {
          context.toolExecutionContext.stepHasToolsAwaitingConfirmation = true;
        }

        // Record THIS call's own outcome on its pending entry: the result
        // handler must not read a parallel sibling's remote wait as its own
        // (a rename-thread next to a remote endLoop call lost its result and
        // stayed pending forever).
        if (perCallPending) {
          perCallPending.remoteWait =
            perCalltoolExecutionContext?.waitingForRemoteResult === true;
        }
        if (perCalltoolExecutionContext?.waitingForRemoteResult) {
          // Confirm: a real WAIT task was created - keep the shared flag true
          if (context.toolExecutionContext) {
            context.toolExecutionContext.waitingForRemoteResult = true;
          }
        } else if (didEagerlySetWaiting && context.toolExecutionContext) {
          // No WAIT task created (e.g. local execution, direct HTTP, dedup) - reset
          context.toolExecutionContext.waitingForRemoteResult = false;
        }

        if (!result.success) {
          if (
            result.errorType.errorKey ===
            ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
          ) {
            const refused =
              context.toolExecutionContext.paymentRefusedTools ??
              new Set<string>();
            refused.add(paidToolName);
            context.toolExecutionContext.paymentRefusedTools = refused;
            return {
              ...result,
              message: execT("executor.errors.paymentRefusedStop", {
                refusal: result.message,
                toolName: paidToolName,
              }),
            };
          }
          return result;
        }

        // Media results get a ready-to-paste markdown link: models rebuilding
        // the link from the bare URL drop the /files segment.
        return withMediaMarkdownLink(result.data as WidgetData);
      };

      // If no abort signal, just run inline
      if (!abortSignal) {
        return executeToolInline();
      }

      // Already aborted - bail immediately
      if (abortSignal.aborted) {
        context.logger.info(
          "[ToolsLoader] Stream already cancelled - skipping tool",
          { toolName },
        );
        return { error: "Stream cancelled" };
      }

      // Race: tool execution vs abort signal
      // When abort fires, the promise rejects immediately with AbortError.
      // The tool may keep running in the background but the stream moves on.
      return Promise.race([
        executeToolInline(),
        new Promise<never>((...[, reject]) => {
          const onAbort = (): void => {
            reject(new Error("User cancelled stream"));
          };
          abortSignal.addEventListener("abort", onAbort, { once: true });
        }),
      ]);
    },
  });
}

/** One entry of the stream's pendingToolMessages map. */
type PendingToolEntry =
  NonNullable<ToolExecutionContext["pendingToolMessages"]> extends Map<
    string,
    infer Entry
  >
    ? Entry
    : never;

/** Modes a native tool takes; it runs synchronously without one. */
const allCallbackModes: readonly CallbackModeValue[] = [
  CallbackMode.DETACH,
  CallbackMode.WAKE_UP,
  CallbackMode.END_LOOP,
  CallbackMode.APPROVE,
];
const AI_RUN_MODEL_SOURCE_HINT =
  "Include an existing skill or favoriteId inside input to select the model for ai-run. Use a favorite ID returned by favorites.";
const AI_RUN_SKILL_REFERENCE_HINT =
  "Use the exact skill ID returned by skills, such as 'thea' or 'thea__uncensored'.";
const AI_RUN_SESSION_NAME_HINT =
  "Use taskTitle for a readable label. Reusable sessions use the background folder and require a signed-in local conversation outside incognito. Omit name when you do not need a reusable session. With name, send no rootFolderId, subFolderId or appendThreadId: to place a run in another folder, omit name. Start a session name with a letter or digit and use letters, digits, hyphens and underscores.";
const AI_RUN_FRESH_SESSION_HINT =
  "fresh restarts a named session. A run without name always starts new.";
const aiRunModelSourceSchema = z
  .object({
    skill: z.string().optional(),
    favoriteId: z.string().optional(),
    provider: z.string().optional(),
    model: z.string().optional(),
  })
  .refine(hasAiRunModelSource);
const aiRunSessionFields = z.object({
  fresh: z.boolean().optional(),
  name: z.string().trim().optional(),
  rootFolderId: z.enum(DefaultFolderId).optional(),
  appendThreadId: z.string().optional(),
  subFolderId: z.string().optional(),
});

function aiRunSessionIssue(
  input: WidgetData,
  user: JwtPayloadType,
  context?: ToolExecutionContext,
): string | undefined {
  const session = aiRunSessionFields.safeParse(input).data;
  if (!session?.name) {
    return undefined;
  }
  if (!mayUseNamedAiRunSession(user.isPublic, context)) {
    return "Named ai-run sessions are unavailable in this conversation. Omit name and fresh for an unnamed run. Use taskTitle to label it.";
  }
  if (
    (session.rootFolderId !== undefined &&
      session.rootFolderId !== DefaultFolderId.BACKGROUND) ||
    session.appendThreadId ||
    session.subFolderId
  ) {
    return "A named ai-run session uses the background folder without appendThreadId or subFolderId. To keep the requested placement, omit name and fresh. Use taskTitle to label the run.";
  }
  return undefined;
}

function aiRunModelSourceIssues(
  input: WidgetData,
  endpoint: CreateApiEndpointAny,
  user: JwtPayloadType,
): string[] {
  const { shape } = generateInputSchema(
    endpoint,
    filterUserPermissionRoles(user.roles),
  );
  // A model counts only for a caller who is offered the field.
  const result = (
    "model" in shape
      ? aiRunModelSourceSchema
      : aiRunModelSourceSchema.safeExtend({
          model: z.undefined().catch(undefined),
        })
  ).safeParse(input);
  if (!result.success) {
    return [AI_RUN_MODEL_SOURCE_HINT];
  }
  const { favoriteId, skill } = result.data;
  // A favorite supplies its own skill. Leave identifiers without separators
  // to the resolver, which supports UUIDs, legacy aliases and model IDs.
  if (!favoriteId?.trim() && skill && /[\s/\\]/.test(skill)) {
    return [AI_RUN_SKILL_REFERENCE_HINT];
  }
  return [];
}

/** The model named the target but sent none of its fields. */
function emptyModelInput(
  inputShape: string,
  missingRequiredFields: readonly string[],
  suppliedFields: Record<string, string>,
): boolean {
  return (
    missingRequiredFields.length > 0 &&
    (inputShape === "missing" ||
      (inputShape === "object" && Object.keys(suppliedFields).length === 0))
  );
}

/** The exact envelope the model must send for a call with an empty input. */
function emptyInputIssue(
  toolName: string,
  missingRequiredFields: readonly string[],
): string {
  const name = loggedToolName(toolName);
  if (
    (name === FETCH_URL_ALIAS || name === FETCH_URL_SHORT_ALIAS) &&
    missingRequiredFields.includes("url")
  ) {
    return `input is empty. ${name} needs url. Copy the full HTTP or HTTPS address into input.url. Send {"toolName":"${name}","input":{"url":"<exact page URL>"}}. If the page address is unavailable, ask the user for it before calling ${name}.`;
  }
  if (name === TEXT_TO_SPEECH_ALIAS && missingRequiredFields.includes("text")) {
    return `No audio was generated. Put the complete text to speak in input.text in one call: ${JSON.stringify({ toolName: name, input: { text: "<text to speak>" } })}. Replace the example text with the requested narration. If you do not have the text, ask the user for it before calling the tool.`;
  }
  return `input is empty. ${name} needs ${missingRequiredFields.join(", ")}. Send {"toolName":"${name}","input":{${missingRequiredFields.map((field) => `"${field}":...`).join(",")}}}`;
}

/**
 * A call that sent some fields but not every required one: name each missing
 * field and the whole envelope to send (prod 2026-12-19 0sd41vxC: qwen4 sent
 * cortex-write with only path and read back just "input.content: required").
 */
function partialInputIssue(
  toolName: string,
  suppliedFields: readonly string[],
  missingRequiredFields: readonly string[],
): string {
  const name = loggedToolName(toolName);
  const fields = [...suppliedFields, ...missingRequiredFields]
    .map((field) => `"${field}":...`)
    .join(",");
  const fileHint = missingRequiredFields.includes("fileUrl")
    ? " Copy the exact URL of a supplied file or a successful tool result into input.fileUrl. If the file is unavailable, ask the user to share it."
    : "";
  return `${missingRequiredFields.map((field) => `input.${field}: required`).join("; ")}. Send every field in one call: {"toolName":"${name}","input":{${fields}}}${fileHint}`;
}

/** The tool a model means by this name, whoever may use it. */
async function registeredModelTarget(
  toolName: string,
): Promise<CreateApiEndpointAny | null> {
  // Match the executor's supported aliases, including older prefixed route IDs.
  const name = toolName.trim();
  return (
    (await getEndpoint(name)) ??
    (name.includes("_")
      ? await getEndpoint(name.replaceAll("_", "-"))
      : null) ??
    (!name.startsWith("vibe_") ? await getEndpoint(`vibe_${name}`) : null)
  );
}

async function getAccessibleModelTarget(
  toolName: string,
  user: JwtPayloadType,
): Promise<CreateApiEndpointAny | null> {
  const endpoint = await registeredModelTarget(toolName);
  return endpoint &&
    permissionsRegistry.validateEndpointAccess(endpoint, user, Platform.AI)
      .allowed
    ? endpoint
    : null;
}

/** Source fields of a failed local model call, before dispatch defaults. */
export async function modelTargetFieldEvidence(
  toolName: string,
  input: WidgetData,
  user: JwtPayloadType,
): Promise<
  | (ReturnType<typeof toolFieldEvidence> & { mediaModelArgument?: string })
  | undefined
> {
  const endpoint = await getAccessibleModelTarget(toolName, user);
  if (!endpoint) {
    return undefined;
  }
  const schema = generateInputSchema(
    endpoint,
    filterUserPermissionRoles(user.roles),
  );
  return {
    ...toolFieldEvidence(toolInputToJsonSchema(schema), input),
    mediaModelArgument: endpoint.aliases
      ?.map((alias) => describeMediaModelArgument(alias, input))
      .find((kind) => kind !== undefined),
  };
}

/**
 * A sub-run that names no assistant runs on the one that starts it: its
 * favorite, else its skill (prod 8RB0OdA0: 14 calls with a name, a prompt and
 * a title but neither field). Same model, same price as the chat itself.
 */
function ownModelSource(
  input: Record<string, WidgetData>,
  context: ToolExecutionContext,
): { favoriteId?: string; skill?: string } {
  if (
    ["skill", "favoriteId", "model"].some(
      (field) => (input[field] ?? null) !== null && input[field] !== "",
    )
  ) {
    return {};
  }
  return context.favoriteId
    ? { favoriteId: context.favoriteId }
    : context.skillId
      ? { skill: context.skillId }
      : {};
}

/**
 * Text that is read outside this chat. A short file name means nothing there,
 * so it goes out as the file's link (prod XfHSECQkybbI262a: names saved in a
 * note were refused in the next chat).
 */
const TEXT_LEAVING_CHAT: Readonly<Record<string, readonly string[]>> = {
  [AI_RUN_ALIAS]: ["prompt", "instructions"],
  [CORTEX_WRITE_ALIAS]: ["content"],
  [CORTEX_EDIT_ALIAS]: ["replace"],
};

/**
 * Fill in what the turn and its chat leave only one reading for (the folder
 * of a named chat, the chat's only image). `issues` name what stays open.
 */
/** Short enum names, for a target reached through execute-tool as well. */
function withEnumKeyValues(
  properties: () => JSONSchema7["properties"],
  input: WidgetData,
): WidgetData {
  return input !== null &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    !(input instanceof Date)
    ? matchEnumKeyValues(properties(), input)
    : input;
}

async function completeTargetInput(
  target: CreateApiEndpointAny,
  input: WidgetData,
  context: Parameters<typeof chatMediaLister>[0],
  direct = false,
): ReturnType<typeof resolveChatMedia> {
  const schema = (): ReturnType<typeof toolInputToJsonSchema> =>
    toolInputToJsonSchema(
      generateInputSchema(
        target,
        filterUserPermissionRoles(context.user.roles),
      ),
    );
  const name = getPreferredToolName(target);
  const directFields =
    input !== null &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    !(input instanceof Date)
      ? input
      : undefined;
  const fields =
    direct && directFields ? Object.keys(schema().properties ?? {}) : null;
  const normalizedDirect =
    fields && directFields
      ? renameToolFieldAliases(
          name,
          fields,
          unwrapSelfToolEnvelope(name, fields, directFields),
        )
      : input;
  // Some providers put the selected tool's whole input under an extra
  // arguments key. Lift it only when the target schema accounts for every
  // field, so this cannot move a target name or execution control.
  const envelope =
    normalizedDirect &&
    typeof normalizedDirect === "object" &&
    !Array.isArray(normalizedDirect) &&
    !(normalizedDirect instanceof Date) &&
    Object.keys(normalizedDirect).length === 1 &&
    Object.hasOwn(normalizedDirect, "arguments")
      ? normalizedDirect["arguments"]
      : undefined;
  const declaredFields = envelope ? schema().properties : undefined;
  const normalized =
    envelope &&
    typeof envelope === "object" &&
    !Array.isArray(envelope) &&
    !(envelope instanceof Date) &&
    declaredFields &&
    !Object.hasOwn(declaredFields, "arguments") &&
    Object.keys(envelope).length > 0 &&
    Object.keys(envelope).every((key) => Object.hasOwn(declaredFields, key))
      ? envelope
      : normalizedDirect;
  const names = chatMediaNames(context.toolExecutionContext);
  const leaving = Object.hasOwn(TEXT_LEAVING_CHAT, name)
    ? TEXT_LEAVING_CHAT[name]
    : undefined;
  const childInput =
    leaving &&
    normalized !== null &&
    typeof normalized === "object" &&
    !Array.isArray(normalized) &&
    !(normalized instanceof Date)
      ? {
          ...normalized,
          ...(name === AI_RUN_ALIAS &&
            ownModelSource(normalized, context.toolExecutionContext)),
          ...Object.fromEntries(
            leaving.flatMap((field) => {
              const text = normalized[field];
              return typeof text === "string"
                ? [[field, names?.handoffText(text) ?? text]]
                : [];
            }),
          ),
        }
      : normalized;
  const knownFields = (): string[] => Object.keys(schema().properties ?? {});
  return resolveChatMedia(
    name,
    await withChatFolder(
      () => schema().required ?? [],
      withoutUnsetUnknownFields(
        () => {
          const { properties } = schema();
          return properties && Object.keys(properties);
        },
        withoutBlankFieldAnnotations(
          knownFields,
          withPaginationLimit(
            withEnumKeyValues(
              () => schema().properties,
              withCurrentChat(
                name,
                withMediaModelId(name, childInput),
                context.toolExecutionContext.threadId,
              ),
            ),
            () => schema().properties,
          ),
        ),
      ),
    ),
    chatMediaLister(context),
    chatHasCortex(context.toolExecutionContext),
  );
}

/** The same for a tool the model called by a name it was not offered. */
export async function completeNamedTargetInput(
  toolName: string,
  input: Record<string, WidgetData>,
  context: Parameters<typeof chatMediaLister>[0],
): Promise<{ input: Record<string, WidgetData>; issues: string[] }> {
  const target = await getAccessibleModelTarget(toolName, context.user);
  if (!target) {
    return { input, issues: [] };
  }
  const completed = await completeTargetInput(target, input, context, true);
  return {
    input:
      completed.input !== null &&
      typeof completed.input === "object" &&
      !Array.isArray(completed.input) &&
      !(completed.input instanceof Date)
        ? completed.input
        : input,
    issues: completed.issues.map(
      ({ field, message }) => `input.${field}: ${message}`,
    ),
  };
}

/** Validate the model's own target fields before confirmation, dispatch or caller defaults. */
/**
 * Hidden AI fields the model sent with exactly the value the server fills in
 * from trusted context (glm-5.3 sent rename-thread { threadId, title } with
 * the current thread's id, prod zijjnLxH): the value changes nothing, so it
 * is not an unknown field. Any other value stays and is refused, because the
 * route would act on it (handler.ts fills serverDefault only when absent).
 */
async function withoutTrustedHiddenFields(
  endpoint: CreateApiEndpointAny,
  offeredFields: readonly string[],
  input: WidgetData,
  trusted: ServerDefaultContext,
): Promise<WidgetData> {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date
  ) {
    return input;
  }
  const defaults = collectServerDefaults(
    endpoint.fields,
    filterUserPermissionRoles(trusted.user.roles),
    Platform.AI,
  );
  const redundant = new Set<string>();
  for (const [key, resolver] of Object.entries(defaults)) {
    if (!Object.hasOwn(input, key) || offeredFields.includes(key)) {
      continue;
    }
    const resolved = await resolver(trusted);
    if (resolved !== undefined && resolved === input[key]) {
      redundant.add(key);
    }
  }
  return redundant.size === 0
    ? input
    : Object.fromEntries(
        Object.entries(input).filter(([key]) => !redundant.has(key)),
      );
}

const INCOGNITO_HISTORY_HINT =
  "The messages of this chat are already in this conversation: answer from them without this tool. For a saved chat, send its threadId and rootFolderId.";

function incognitoThreadHistoryIssue(
  toolName:
    | typeof THREAD_MESSAGES_ALIAS
    | typeof THREAD_EXPORT_ALIAS
    | typeof THREAD_MEDIA_LIST_ALIAS,
  input: WidgetData,
  context?: Pick<ServerDefaultContext, "locale" | "toolExecutionContext">,
): string | undefined {
  const target = z
    .object({
      rootFolderId: z.string().optional(),
      threadId: z.string().optional(),
    })
    .safeParse(input).data;
  const activeThread = context?.toolExecutionContext;
  const targetsCurrentHistory =
    toolName === THREAD_MEDIA_LIST_ALIAS ||
    !target?.threadId ||
    (toolName === THREAD_MESSAGES_ALIAS
      ? !target.rootFolderId
      : target.threadId === activeThread?.threadId);
  if (
    target?.rootFolderId === DefaultFolderId.INCOGNITO ||
    (activeThread?.rootFolderId === DefaultFolderId.INCOGNITO &&
      targetsCurrentHistory)
  ) {
    const refusal = threadMessagesTranslation
      .scopedT(context?.locale ?? defaultLocale)
      .t("get.errors.forbidden.incognitoNotAllowed");
    // The browser sends the live part of an incognito chat with every message,
    // so the model already reads all this tool could return (prod y4FQavYY).
    return toolName === THREAD_MESSAGES_ALIAS &&
      activeThread?.rootFolderId === DefaultFolderId.INCOGNITO
      ? `${refusal} ${INCOGNITO_HISTORY_HINT}`
      : refusal;
  }
  return undefined;
}

function threadRenamePreviewIssue(
  input: WidgetData,
  schema: JSONSchema7,
): string | undefined {
  const field = schema.properties?.description;
  const limit =
    field && typeof field === "object" ? field.maxLength : undefined;
  const preview = z.object({ description: z.string() }).safeParse(input)
    .data?.description;
  return preview !== undefined && limit !== undefined && preview.length > limit
    ? `Write a short thread preview of at most ${String(limit)} characters. Omit description if you are only changing the title.`
    : undefined;
}

const INCOGNITO_SUPPORT_ATTACHMENT_HINT =
  "To attach an incognito chat, open Send to support from that chat on the device where it started. Submit a ticket without an attachment only with the user's confirmation.";

function incognitoSupportAttachmentIssue(
  input: WidgetData,
  context?: Pick<ServerDefaultContext, "toolExecutionContext">,
): string | undefined {
  if (
    context?.toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO &&
    z.object({ shareThread: z.literal(true) }).safeParse(input).success
  ) {
    return INCOGNITO_SUPPORT_ATTACHMENT_HINT;
  }
  return undefined;
}

function threadMediaListArgumentIssue(input: WidgetData): string | undefined {
  if (!z.object({ fileUrl: z.string() }).safeParse(input).success) {
    return undefined;
  }
  return "Thread Media List finds media in a saved chat. When you already have the exact fileUrl and want to inspect it, use the available description tool for that file's media type and pass fileUrl and any context there.";
}

function speechTextLengthIssue(
  input: WidgetData,
  schema: JSONSchema7,
): string | undefined {
  const field = schema.properties?.["text"];
  const maxLength =
    field && typeof field === "object" ? field.maxLength : undefined;
  const text = z.object({ text: z.string() }).safeParse(input).data?.text;
  if (
    maxLength === undefined ||
    text === undefined ||
    text.length <= maxLength
  ) {
    return undefined;
  }
  return `Each text-to-speech call accepts up to ${String(maxLength)} characters in text. For a full narration, split the text at paragraph or sentence boundaries and keep the requested voiceId and language for each part.`;
}

export async function modelTargetIssues(
  toolName: string,
  input: WidgetData,
  user: JwtPayloadType,
  source: "model" | "remote-dispatch" = "model",
  trusted?: ServerDefaultContext,
): Promise<string[]> {
  const endpoint = await getAccessibleModelTarget(toolName, user);
  if (!endpoint) {
    return [];
  }
  const schema = generateInputSchema(
    endpoint,
    filterUserPermissionRoles(user.roles),
  );
  let modelInput = trusted
    ? await withoutTrustedHiddenFields(
        endpoint,
        Object.keys(schema.shape),
        input,
        trusted,
      )
    : input;
  if (
    source === "remote-dispatch" &&
    input &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    !(input instanceof Date)
  ) {
    // The caller may already have resolved hidden fields (e.g. the threadId
    // for rename-thread). They still go through the receiving route's filter.
    const declared =
      endpoint.requestSchema instanceof z.ZodObject
        ? endpoint.requestSchema.shape
        : {};
    modelInput = Object.fromEntries(
      Object.entries(input).filter(
        ([key]) =>
          Object.hasOwn(schema.shape, key) || !Object.hasOwn(declared, key),
      ),
    );
  }
  modelInput = withoutBlankFieldAnnotations(
    () => Object.keys(schema.shape),
    normalizeToolRequestData(modelInput, schema),
  );
  const historyTool = endpoint.aliases?.find(
    (alias) =>
      alias === THREAD_MESSAGES_ALIAS ||
      alias === THREAD_EXPORT_ALIAS ||
      alias === THREAD_MEDIA_LIST_ALIAS,
  );
  if (source === "model" && historyTool) {
    const message = incognitoThreadHistoryIssue(
      historyTool,
      modelInput,
      trusted,
    );
    if (message) {
      return [message];
    }
  }
  if (
    source === "model" &&
    endpoint.aliases?.includes(CORTEX_EDIT_ALIAS) &&
    z
      .object({
        toolName: z.literal(CORTEX_EDIT_ALIAS),
        input: z.object({ path: z.string() }),
      })
      .safeParse(modelInput).success
  ) {
    // The target selected itself again and hid the destination in the inner
    // envelope. Keep the edit unexecuted and ask for one complete form.
    return [
      `Put path, find and replace directly in the outer input and remove the nested toolName and input. For example, send ${cortexEditInputExample(true)}.`,
    ];
  }
  const offeredSchema = toolInputToJsonSchema(schema);
  const issues = unknownToolFields(offeredSchema, modelInput, "input");
  if (source === "model" && endpoint.aliases?.includes(TEXT_TO_SPEECH_ALIAS)) {
    const message = speechTextLengthIssue(modelInput, offeredSchema);
    if (message) {
      issues.push(`input.text: ${message}`);
    }
  }
  if (source === "model" && historyTool === THREAD_MEDIA_LIST_ALIAS) {
    const message = threadMediaListArgumentIssue(modelInput);
    if (message) {
      issues.push(`input.fileUrl: ${message}`);
    }
  }
  const modelFields =
    modelInput &&
    typeof modelInput === "object" &&
    !Array.isArray(modelInput) &&
    !(modelInput instanceof Date)
      ? modelInput
      : {};
  if (
    source === "model" &&
    endpoint.aliases?.includes(CORTEX_WRITE_ALIAS) &&
    (Object.hasOwn(modelFields, "pinned") ||
      Object.hasOwn(modelFields, "archived"))
  ) {
    issues.push(
      "Send the full memory path in input.path. Put pinned and archived in YAML frontmatter inside input.content.",
    );
  }
  if (
    source === "model" &&
    endpoint.aliases?.includes(SKILLS_LIST_ALIAS) &&
    Object.hasOwn(modelFields, "category")
  ) {
    issues.push(
      "Use input.query to search skill names, descriptions, and categories.",
    );
  }
  if (
    source === "model" &&
    endpoint.aliases?.includes(VIDEO_AUDIO_MUX_ALIAS) &&
    Object.hasOwn(modelFields, "inputVideoUrl") &&
    !Object.hasOwn(modelFields, "audioUrl")
  ) {
    issues.push(
      "Copy the exact audio URL from an upload or a successful audio tool result into input.audioUrl. If the audio step failed or returned no file, explain that to the user before attempting the merge.",
    );
  }
  if (
    source === "model" &&
    endpoint.aliases?.includes(STUDIO_DEFAULTS_ALIAS) &&
    issues.length > 0
  ) {
    issues.push(
      `Send an empty input to ${STUDIO_DEFAULTS_ALIAS} to read the saved image and video settings. If the user asked to change their saved settings, use ${STUDIO_DEFAULTS_SAVE_ALIAS} with kind and the complete settings to keep for that kind.`,
    );
  }
  if (source === "model" && endpoint.aliases?.includes(TOOL_HELP_ALIAS)) {
    if (Object.hasOwn(modelFields, "subCategory")) {
      issues.push(
        "Use input.category with a category or subcategory name from tool-help, or input.query to search for tools. Omit input.subCategory.",
      );
    }
    const pagination = z
      .object({
        page: WidgetDataSchema.optional(),
        pageSize: WidgetDataSchema.optional(),
      })
      .safeParse(modelInput);
    if (pagination.success) {
      for (const field of ["page", "pageSize"] as const) {
        if (typeof pagination.data[field] === "string") {
          issues.push(
            `input.${field}: Send a positive JSON integer without quotes.`,
          );
        }
      }
    }
  }
  if (source === "model" && endpoint.aliases?.includes(THREAD_RENAME_ALIAS)) {
    const message = threadRenamePreviewIssue(modelInput, offeredSchema);
    if (message) {
      issues.push(`input.description: ${message}`);
    }
  }
  if (source === "model" && endpoint.aliases?.includes(CONTACT_FORM_ALIAS)) {
    if (issues.length > 0) {
      issues.push(
        "Use name and message for the sender and the approved request text. Use subject for the category. For an approved saved chat attachment, use threadId and threadRootFolderId.",
      );
    }
    const message = incognitoSupportAttachmentIssue(modelInput, trusted);
    if (message) {
      issues.push(`input.shareThread: ${message}`);
    }
  }
  if (source === "model" && endpoint.aliases?.includes(IMAGE_GEN_ALIAS)) {
    for (const { field, message } of await imageModelIssues(
      modelInput,
      trusted,
    )) {
      issues.push(`input.${field}: ${message}`);
    }
  }
  if (source === "model" && endpoint.aliases?.includes(VIDEO_GEN_ALIAS)) {
    for (const { field, message } of videoModelIssues(modelInput, trusted)) {
      issues.push(`input.${field}: ${message}`);
    }
  }
  if (
    source === "model" &&
    endpoint.aliases?.some(
      (alias) =>
        alias === WEB_SEARCH_ALIAS ||
        alias === THREAD_RENAME_ALIAS ||
        alias === CORTEX_READ_ALIAS ||
        alias === CORTEX_WRITE_ALIAS ||
        alias === CORTEX_EDIT_ALIAS ||
        alias === FETCH_URL_ALIAS,
    )
  ) {
    // These tools require their target in the model's own input. Name the
    // missing field before dispatch so the next call can supply it. An empty
    // input gets the full envelope, as for every other tool (prod
    // 2026-12-19: glm-5.3 sent { input: { toolName: "fetch-url" } } 8 times
    // in one chat and read only "input.url: required" back).
    const { inputShape, missingRequiredFields, suppliedFields } =
      toolFieldEvidence(offeredSchema, modelInput);
    if (
      endpoint.aliases.includes(CORTEX_WRITE_ALIAS) &&
      missingRequiredFields.includes("content") &&
      Object.hasOwn(modelFields, "newContent")
    ) {
      issues.push(
        "Send the complete file text in input.content for cortex-write. To change only part of a file, use cortex-edit with path, find and replace.",
      );
    } else if (
      emptyModelInput(inputShape, missingRequiredFields, suppliedFields) &&
      issues.length === 0
    ) {
      issues.push(emptyInputIssue(toolName, missingRequiredFields));
    } else if (
      missingRequiredFields.length > 0 &&
      (issues.length === 0 || Object.keys(suppliedFields).length > 0)
    ) {
      const fetchQueryWithoutUrl =
        endpoint.aliases?.includes(FETCH_URL_ALIAS) &&
        missingRequiredFields.includes("url") &&
        Object.hasOwn(suppliedFields, "query");
      // The wrapper checks this turn's offered targets for alternatives.
      // The fetch validator only knows the fields of the selected endpoint.
      issues.push(
        fetchQueryWithoutUrl
          ? "input.url: required. Supply the exact page URL. The query field only filters that page."
          : partialInputIssue(
              toolName,
              Object.keys(suppliedFields),
              missingRequiredFields,
            ),
      );
      if (
        endpoint.aliases?.includes(CORTEX_EDIT_ALIAS) &&
        missingRequiredFields.includes("find") &&
        Object.hasOwn(suppliedFields, "replace")
      ) {
        issues.push(`input.find: ${CORTEX_EDIT_FIND_HINT}`);
      }
    }
  } else if (source === "model") {
    // glm-5.3 sent { input: { toolName: "generate_image" } } 68 times (prod
    // EIiTXHAd): the target arrived, its fields did not. Say so in the shape
    // the model must send, before dispatch, instead of a route error.
    const evidence = toolFieldEvidence(offeredSchema, modelInput);
    const { inputShape, suppliedFields } = evidence;
    // The contact route fills a signed-in sender's name in from the account
    // (ContactRepository.getRequestDefaults), so the model need not send it.
    const missingRequiredFields = evidence.missingRequiredFields.filter(
      (field) =>
        field !== "name" ||
        user.isPublic ||
        !endpoint.aliases?.includes(CONTACT_FORM_ALIAS),
    );
    if (
      emptyModelInput(inputShape, missingRequiredFields, suppliedFields) &&
      issues.length === 0
    ) {
      issues.push(emptyInputIssue(toolName, missingRequiredFields));
    } else if (missingRequiredFields.length > 0 && issues.length === 0) {
      // qwen4 sent favorite-update { skillId, compactTrigger } without the
      // favorite's id (prod 2026-12-19 v-KOdkXn) and read a route error
      // listing 20 optional fields. Name what is missing, and that another
      // record's id is not this one.
      const otherId = Object.keys(suppliedFields).find(
        (field) => field !== "id" && field.endsWith("Id"),
      );
      issues.push(
        `${partialInputIssue(
          toolName,
          Object.keys(suppliedFields),
          missingRequiredFields,
        )}${
          missingRequiredFields.includes("id") && otherId
            ? `. id is the id of the record this tool changes, not ${otherId}. Look it up first with the matching list tool`
            : ""
        }`,
      );
    }
  }
  if (
    modelInput &&
    typeof modelInput === "object" &&
    !Array.isArray(modelInput) &&
    !(modelInput instanceof Date) &&
    Object.hasOwn(modelInput, "url")
  ) {
    const urlSchema = endpoint.aliases?.includes(FETCH_URL_ALIAS)
      ? publicFetchUrlSchema
      : endpoint.aliases?.includes(AGENT_VIEW_IMAGE_ALIAS) &&
          !(
            typeof modelInput.url === "string" &&
            trusted?.toolExecutionContext &&
            chatMediaNames(trusted.toolExecutionContext)?.hasPath(
              modelInput.url,
            )
          )
        ? viewImageToolReferenceSchema
        : null;
    const urlResult = urlSchema?.safeParse(modelInput["url"]);
    if (urlResult && !urlResult.success) {
      issues.push(
        ...urlResult.error.issues.map((issue) => `input.url: ${issue.message}`),
      );
    }
  }
  if (source === "model" && endpoint.aliases?.includes(AI_RUN_ALIAS)) {
    // The AI field schema is rebuilt from individual fields.
    // Restore this endpoint's cross-field requirement for model arguments.
    issues.push(...aiRunModelSourceIssues(modelInput, endpoint, user));
    const sessionIssue = aiRunSessionIssue(
      modelInput,
      user,
      trusted?.toolExecutionContext,
    );
    if (sessionIssue) {
      issues.push(sessionIssue);
    }
  }
  if (source === "model" && issues.length > 0) {
    issues.push(
      ...(await pickerSourceIssues(endpoint, offeredSchema, modelInput)),
    );
  }
  return issues;
}

const pickerFieldsSchema = z.record(
  z.string(),
  z.object({
    listEndpoint: z
      .custom<() => Promise<CreateApiEndpointAny>>(
        (value) => typeof value === "function",
      )
      .optional(),
  }),
);

/**
 * A missing id a person picks from a list comes from that list's tool: name it
 * (deepseek asked projects-project for { count: 10 }, prod fUVedd4z).
 */
async function pickerSourceIssues(
  endpoint: CreateApiEndpointAny,
  schema: JSONSchema7,
  input: WidgetData,
): Promise<string[]> {
  const { missingRequiredFields } = toolFieldEvidence(schema, input);
  const fields =
    "children" in endpoint.fields
      ? pickerFieldsSchema.safeParse(endpoint.fields.children).data
      : undefined;
  const issues: string[] = [];
  for (const name of missingRequiredFields) {
    const listEndpoint = fields?.[name]?.listEndpoint;
    if (listEndpoint) {
      const list = await listEndpoint();
      issues.push(
        `input.${name}: take it from a ${getPreferredToolName(list)} result.`,
      );
    }
  }
  return issues;
}

/**
 * Build a compact one-line schema summary for a tool catalog entry.
 * Extracts property names and their JSON Schema types from a Zod schema.
 * Returns empty string if the schema has no properties.
 */
function buildSchemaSummary(
  endpoint: CreateApiEndpointAny,
  userRoles: ReturnType<typeof filterUserPermissionRoles>,
  unavailableModelIds: ReadonlySet<string>,
  textOnlyImage: boolean,
): string {
  try {
    const zodSchema = generateInputSchema(endpoint, userRoles);
    const jsonSchemaObj = toolInputToJsonSchema(zodSchema);
    // Model / voice ids no configured provider can serve are not offered.
    dropEnumValues(jsonSchemaObj, unavailableModelIds);
    return toolSchemaSummary(
      advertisedFields(
        getPreferredToolName(endpoint),
        jsonSchemaObj,
        textOnlyImage,
      ),
      { showTextBounds: true },
    );
  } catch {
    return "{}";
  }
}

/**
 * Notes that several descriptions carry word for word and that hold for every
 * tool. Anything about one tool (what it does, which field to send) is not
 * listed: a sibling with the same sentence still needs its own copy.
 */
const GENERAL_NOTE =
  /^(?:Download links: always show |A link opens in the user's own signed-in browser |Copy file paths character for character )/;

/** Keep a general note only in the first catalog entry that states it. */
function withoutRepeatedNotes(
  description: string,
  stated: Set<string>,
): string {
  return description
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => {
      if (!GENERAL_NOTE.test(sentence)) {
        return true;
      }
      if (stated.has(sentence)) {
        return false;
      }
      stated.add(sentence);
      return true;
    })
    .join(" ");
}

/**
 * Build a tool catalog string for injection into the system prompt.
 * The AI uses this to know which tools are available and what inputs they expect.
 * Native registrations advertise their input schemas directly. The other tools
 * are called through execute-tool. What execute-tool's own description and
 * schema say (its envelope, what each callback mode does) is not repeated here:
 * both reach the model in every request.
 */
function buildToolCatalog(
  localEntries: Array<{
    preferredName: string;
    label: string;
    description: string;
    credits: number;
    schemaSummary: string;
    requiresConfirmation: boolean;
    native: boolean;
  }>,
  remoteEntries: Array<{
    fullName: string;
    label: string;
    description: string;
    credits: number;
  }>,
  namedToolLines: readonly string[],
  namedToolAliases: ReadonlySet<string>,
  callbackModes: readonly CallbackModeValue[],
  selectedVideoModel: VideoGenModelOption | undefined,
  selectedImageModelId: ImageGenModelId | undefined,
  unavailableModelIds: ReadonlySet<string>,
  chat: Pick<ToolExecutionContext, "rootFolderId" | "memoryDisabled">,
): string {
  const incognito = chat.rootFolderId === DefaultFolderId.INCOGNITO;
  const hasCortex = chatHasCortex(chat);
  const catalogCallbackModes =
    remoteEntries.length > 0
      ? callbackModes
      : callbackModes.filter((mode) => mode !== CallbackMode.WAIT);
  const supportsCallbacks = catalogCallbackModes.length > 0;
  const canDiscoverImageTool =
    namedToolAliases.has(IMAGE_GEN_ALIAS) ||
    namedToolAliases.has(TOOL_HELP_ALIAS) ||
    localEntries.some(
      ({ preferredName }) =>
        preferredName === IMAGE_GEN_ALIAS || preferredName === TOOL_HELP_ALIAS,
    );
  const textOnlyImageModelId = textOnlyImageModel(selectedImageModelId);
  const shortImagePromptLimits = canDiscoverImageTool
    ? formatShortImagePromptLimits(unavailableModelIds)
    : null;
  const hasAsyncCallbackModes = catalogCallbackModes.some(
    (mode) => mode === CallbackMode.DETACH || mode === CallbackMode.WAKE_UP,
  );
  const hasNativeTools = localEntries.some((entry) => entry.native);
  const lines: string[] = [
    "<tool-catalog>",
    ...(hasNativeTools
      ? [
          "Call tools marked [native] directly by their exact name with their fields at the top level.",
        ]
      : []),
    `${hasNativeTools ? "Call the remaining tools" : "Call tools in the catalog"} with execute-tool. Set toolName to the catalog entry and put values for its declared fields inside input.`,
    "Send tool arguments as one complete JSON object with quoted field names.",
    "Use a separate call for each tool, with only the fields listed for that tool.",
    ...(localEntries.some(
      ({ preferredName }) =>
        chatMediaFields(preferredName).length > 0 ||
        preferredName === CORTEX_SAVE_MEDIA_ALIAS,
    )
      ? [DIRECT_CHAT_MEDIA_GUIDANCE]
      : []),
    remoteEntries.length > 0
      ? "Omit instanceId for local tools. For remote tools, use the full name shown with its instance prefix."
      : LOCAL_EXECUTE_TOOL_HINT,
    supportsCallbacks
      ? `Omit callbackMode for a synchronous result${hasAsyncCallbackModes ? "" : "; async modes are unavailable in this conversation"}. When needed, put it at the top level alongside toolName and input.${hasAsyncCallbackModes ? " Use async modes for long tasks whose result can arrive later." : ""} Choose from ${catalogCallbackModes.join(", ")}.`
      : "Tool calls run synchronously in this conversation. Omit callbackMode.",
    ...(selectedImageModelId && canDiscoverImageTool
      ? [
          `The selected image model (${selectedImageModelId}) takes prompts up to ${promptLimitInWords(getImagePromptLimit(selectedImageModelId, false))}${textOnlyImageModelId ? "" : ` for generation and ${promptLimitInWords(getImagePromptLimit(selectedImageModelId, true))} with a reference image`}.`,
        ]
      : []),
    ...(shortImagePromptLimits ? [shortImagePromptLimits] : []),
    ...(textOnlyImageModelId && canDiscoverImageTool
      ? [
          `The selected image model (${textOnlyImageModelId}) accepts text only. For a reference-image edit, ${IMAGE_EDIT_MODEL_CHOICE_GUIDANCE}`,
        ]
      : []),
    "",
  ];
  const statedNotes = new Set<string>();
  for (const e of localEntries) {
    const native = e.native ? " [native]" : "";
    const confirm = e.requiresConfirmation ? " [confirm]" : "";
    const credits = e.credits > 0 ? ` | ${e.credits} credits` : "";
    const sourceHint =
      e.preferredName === AI_RUN_ALIAS
        ? ` ${AI_RUN_MODEL_SOURCE_HINT} ${AI_RUN_SKILL_REFERENCE_HINT} ${AI_RUN_SESSION_NAME_HINT} ${AI_RUN_FRESH_SESSION_HINT}`
        : "";
    // Optional on their own, but one of the two is needed: glm-5.3 read the
    // question marks and sent neither (prod 8RB0OdA0). The prompt is optional
    // only for the CLI, which can read it from a file.
    const fields =
      e.preferredName === AI_RUN_ALIAS
        ? e.schemaSummary
            .replace(
              "favoriteId?: string, skill?: string",
              "skill: string (or favoriteId: string in its place)",
            )
            .replace("prompt?: string", "prompt: string")
        : e.schemaSummary;
    lines.push(
      `${e.preferredName}${native}${confirm} — ${withoutRepeatedNotes(e.description, statedNotes)}${sourceHint} | input: ${fields}${credits}`,
    );
    if (e.preferredName === TOOL_HELP_ALIAS) {
      lines.push(
        "Call a tool directly from the catalog when its listed fields are enough. Use tool-help for additional details. Put execution arguments in the target call.",
        e.native
          ? 'To inspect a tool, call tool-help with {"toolName":"catalog-name"}. Then call the target separately with its arguments.'
          : 'To inspect a tool, send {"toolName":"tool-help","input":{"toolName":"catalog-name"}}. Then make a separate call with the target as the outer toolName and its arguments directly in input.',
      );
    } else if (e.preferredName === CONTACT_FORM_ALIAS) {
      lines.push(
        "Open a support request only when the user asks or agrees, never about them or what they write, upload or create. Use their name and the message they want to send, with nothing made up. Leave email empty when the user is signed in.",
        e.native
          ? "Send name and message at the top level of the contact-form call. Use subject for the category."
          : "Put name and message inside input for contact-form. Use subject for the category.",
        INCOGNITO_SUPPORT_ATTACHMENT_HINT,
      );
    } else if (e.preferredName === AWAIT_TASK_ALIAS) {
      lines.push(
        e.native
          ? "Pass the exact taskId returned by a detach call. If no taskId was returned, omit this call."
          : "Put the exact taskId returned by a detach call in input.taskId. If no taskId was returned, omit this call.",
      );
    } else if (
      e.preferredName === SKILL_CREATE_ALIAS ||
      e.preferredName === SKILL_UPDATE_ALIAS
    ) {
      lines.push(
        "Keep the description within the listed character range. Put detailed instructions in systemPrompt.",
        `For each variant's modelSelection, use selectionType "${ModelSelectionType.MANUAL}" with manualModelId, or "${ModelSelectionType.FILTERS}" with the intended filters.`,
      );
      if (e.preferredName === SKILL_CREATE_ALIAS) {
        lines.push(
          "Skill creation requires systemPrompt in the same call. Write the full operating instructions there. Use description for the short catalog summary.",
        );
      }
    } else if (e.preferredName === WEB_SEARCH_ALIAS) {
      lines.push(
        e.native
          ? 'Call web-search with {"query":"Vienna train schedules"}.'
          : 'Send the search terms in input.query. Example arguments: {"toolName":"web-search","input":{"query":"Vienna train schedules"}}.',
      );
    } else if (e.preferredName === FETCH_URL_ALIAS) {
      const hasWebSearch = localEntries.some(
        ({ preferredName }) => preferredName === WEB_SEARCH_ALIAS,
      );
      lines.push(
        `Pass a complete http:// or https:// URL reachable from the internet. Private and local addresses (such as localhost or LAN IPs) are unavailable.${hasCortex ? " For Cortex files use cortex-read." : ""}`,
        "For this app, use fetch-url only for a public page without URL parameters or an exact stored file link. Use the tool for the resource to read account, chat, or API data.",
        "GET only: omit method, headers, and body. fetch-url only reads public web pages or files and cannot send custom HTTP/API requests.",
        `Omit raw. url is required to read one page; add query only to filter that page.${hasWebSearch ? " To search without a URL, use web-search." : ""}`,
        `To download a file, use saveTo${hasCortex ? " under /documents/, for example /documents/data/" : " with the file name"}. Treat the file as saved only after the tool returns a downloadUrl.`,
        "A file stored in this chat has a link that starts with /api/. Copy it exactly as returned, including its file ID, and add no domain to it.",
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === THREAD_MEDIA_LIST_ALIAS,
        )
      ) {
        lines.push(
          "To find a stored media URL in a saved chat, call thread-media-list first and use the exact returned url.",
        );
      }
    } else if (
      e.preferredName === RUN_CODE_ALIAS ||
      e.preferredName === RUN_CODE_KEBAB_ALIAS
    ) {
      lines.push(
        e.native
          ? `Send the script in the code string. Escape quotes and line breaks inside code. Example: ${runCodeInputExample()}.`
          : `Send input as a JSON object and put the script in its code string. Escape quotes and line breaks inside code. Example: ${runCodeInputExample(e.preferredName)}.`,
        "For each file you share, copy the exact downloadUrl from its outputFiles entry into the Markdown link.",
        ...(hasCortex
          ? []
          : [
              "This chat has no Cortex: save every file under /outputs/, never under /documents/. Files of the chat and earlier downloadUrls go in files and are read under /inputs/.",
            ]),
      );
    } else if (e.preferredName === CORTEX_WRITE_ALIAS) {
      lines.push(
        "Cortex Write takes the complete file text in content.",
        e.native
          ? `Call cortex-write with ${cortexWriteInputExample(false)}. Escape quotes and line breaks inside content.`
          : `Send input as an object with path and content. Escape quotes and line breaks inside content. Use hyphens in file and folder names in place of underscores or percent signs. Example: ${cortexWriteInputExample(true)}.`,
      );
    } else if (e.preferredName === CORTEX_EDIT_ALIAS) {
      lines.push(
        "Edit an existing file using its exact path. If you have not seen the file's current text, read it before editing. Copy the exact text into find. If find misses, read the current file before choosing new text. The text in find has to fit only one place: copy enough around it, or send replaceAll true to change every place.",
        e.native
          ? `Call cortex-edit with ${cortexEditInputExample(false)}.`
          : `Send a complete edit in input. Example arguments: ${cortexEditInputExample(true)}.`,
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === CORTEX_LIST_ALIAS,
        )
      ) {
        lines.push(
          "If the edit target is missing, call cortex-list on the containing folder and copy the returned file path before retrying.",
        );
      }
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === CORTEX_WRITE_ALIAS,
        )
      ) {
        lines.push(
          "To replace the whole file, call cortex-write with path and the complete text in content.",
        );
      }
    } else if (e.preferredName === CORTEX_READ_ALIAS) {
      lines.push(
        "Use an exact file path from the user or a tool result. If no file is identified and you cannot locate it with your available tools, ask for the path or file.",
        "Use the returned downloadUrl when sharing a download link. Omit download from the tool arguments.",
        "When reading an inclusive range, send the smaller line number as startLine and the larger line number as endLine. To read a fixed number of lines, send startLine and maxLines.",
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === CORTEX_LIST_ALIAS,
        )
      ) {
        lines.push(
          "If you only have a folder path, call cortex-list for that folder first. Copy the file path returned by cortex-list into the read call.",
        );
      }
      lines.push(
        e.native
          ? 'Call cortex-read with {"path":"/documents/notes/plan.md"} to read the whole file. For an excerpt, set startLine to the first line to read, counting from 1, and use maxLines (at least 1) to limit the result. Omit maxLines to read the whole file.'
          : 'Send the tool name and path in one call. Example: {"toolName":"cortex-read","input":{"path":"/documents/notes/plan.md"}}.',
      );
      if (!e.native) {
        lines.push("Omit maxLines to read the whole file.");
      }
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === CORTEX_EDIT_ALIAS,
        )
      ) {
        lines.push(
          "To replace text, call cortex-edit with path, find and replace. To read the file, omit find and replace.",
        );
      }
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === CORTEX_SEARCH_ALIAS,
        )
      ) {
        lines.push(
          "To find something inside one file, send query to cortex-read. To search across files, call cortex-search with query and optional path.",
        );
      }
    } else if (e.preferredName === CORTEX_SAVE_MEDIA_ALIAS) {
      lines.push(
        "Set source to the exact name beside the chat attachment. To use the saved image, pass the result's mediaUrl to the next media tool. Use path and link when referring to the Cortex note.",
        "Leave path empty to save to a new file under /documents/media. Set path when a particular unused destination is needed.",
      );
    } else if (e.preferredName === CREDITS_HISTORY_ALIAS) {
      lines.push(
        e.native
          ? "To change the page or number of transactions, set paginationInfo.page or paginationInfo.limit. Omit a top-level limit."
          : "To change the page or number of transactions, set input.paginationInfo.page or input.paginationInfo.limit. Omit input.limit.",
      );
    } else if (e.preferredName === THREAD_RENAME_ALIAS) {
      lines.push(
        "Rename only when the current turn's title instructions ask for it or when a user naming request applies. If the user chose the current title, keep it unless the user asks for a change.",
        "For an automatic rename, send only title and description (no other keys; this tool always renames the current thread). Set userRequested: true only when the user explicitly asked for the title.",
        e.native
          ? 'Call rename-thread with {"title":"Trip plans","description":"The user is comparing train routes."}.'
          : 'Rename the current thread. Example arguments: {"toolName":"rename-thread","input":{"title":"Trip plans","description":"The user is comparing train routes."}}',
      );
    } else if (e.preferredName === THREAD_MESSAGES_ALIAS) {
      lines.push(
        incognito
          ? "This chat is incognito: all of it that exists is already in this conversation, and thread-messages cannot read it. Call it only for one of the user's other, saved chats, with that chat's exact threadId and rootFolderId."
          : "Read messages only from a saved chat you can access. Send its exact threadId and rootFolderId in the same call. Incognito history is stored on the device where the chat started.",
      );
    } else if (e.preferredName === THREAD_EXPORT_ALIAS) {
      lines.push(
        "Export a saved chat you can access using its exact threadId. Give the user jsonUrl or markdownUrl as a markdown link: it downloads the whole file. An empty json or markdown means that the text is too long for one result: read the chat with thread-messages. To export an incognito chat, open it on the device and in the app or browser where it started.",
      );
    } else if (e.preferredName === THREAD_MEDIA_LIST_ALIAS) {
      lines.push(
        "Omit threadId to list media in the current saved chat. Only use an explicit threadId for another chat the caller can read. Incognito media is stored in the browser and cannot be listed by this server tool.",
      );
    } else if (e.preferredName === IMAGE_CROP_ALIAS) {
      lines.push(
        "Use cropWidth and cropHeight for the source box. Width and height also work when they are the only sizes given. Use targetWidth and targetHeight for exact output dimensions. For a requested shape without exact dimensions, send aspectRatio with at most one target dimension.",
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === THREAD_MEDIA_LIST_ALIAS,
        )
      ) {
        lines.push(
          'If you need to find an earlier image in this saved chat, call thread-media-list with type "image". Pass the returned url value into inputMediaUrl as is.',
        );
      }
    } else if (e.preferredName === IMAGE_GEN_ALIAS) {
      const textOnlyModels = textOnlyImageModelIds(unavailableModelIds);
      lines.push(
        ...(e.native ? [] : [IMAGE_TOOL_ARGUMENT_GUIDANCE]),
        "Set model to a listed image model when a specific generator is requested. Content controls follow the selected model and the user's consent. Omit style and nsfw fields.",
        "Keep prompt within the character limit for the model used for this call. If the tool returns a limit, shorten the prompt to fit while keeping the requested subject, composition, and visual details.",
        // Not with a text-only model selected: the invitation to edit
        // outweighed the notice above that it takes no reference.
        `A refusal result or empty imageUrl means no image was created.${textOnlyImageModelId ? "" : " Pass the imageUrl name from a successful generation into inputMediaUrl to edit that image."}`,
        textOnlyImageModelId
          ? "For an edit on a model the user chose, send model and prompt, and the chat media name as is in inputMediaUrl. Image editing accepts one reference image."
          : "Pass the chat media name as is in inputMediaUrl. Image editing accepts one reference image.",
        `${textOnlyModels.length > 0 ? `These image models take text only, so never send them inputMediaUrl: ${textOnlyModels.join(", ")}.` : "Some image models take text only."} If the model in use is one of them, follow this rule for any edit. ${IMAGE_EDIT_MODEL_CHOICE_GUIDANCE}`,
        "Each call submits a new generation request. Omit tryAgain. Describe what to avoid in prompt.",
        "Set aspectRatio to a listed value when the user asks for a shape. Omit it to use the saved image setting. Omit scale and outputAspectRatio (outputAspectRatio is returned in the result). Image generation uses the selected model's supported output sizes.",
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === THREAD_MEDIA_LIST_ALIAS,
        )
      ) {
        lines.push(
          'If you need to find an earlier image in this saved chat, call thread-media-list with type "image". Pass the returned url value into inputMediaUrl as is.',
        );
      }
      lines.push(
        e.native
          ? 'Call generate_image with {"prompt":"A goldfinch on a garden fence"}.'
          : 'Example arguments: {"toolName":"generate_image","input":{"prompt":"A goldfinch on a garden fence"}}',
      );
    } else if (e.preferredName === DESCRIBE_IMAGE_ALIAS) {
      lines.push(
        `fileUrl is required: a name from "Files in this chat", or "${LATEST_CHAT_MEDIA}" for the newest image. If the chat holds no image and the user wrote no link, ask the user to upload or share it.`,
      );
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === THREAD_MEDIA_LIST_ALIAS,
        )
      ) {
        lines.push(
          'If you need to find an earlier image in this saved chat, call thread-media-list with type "image". Copy the returned url verbatim into fileUrl.',
        );
      }
      lines.push(
        e.native
          ? `Call describe_image with {"fileUrl":"${LATEST_CHAT_MEDIA}"}.`
          : `Example arguments: {"toolName":"describe_image","input":{"fileUrl":"${LATEST_CHAT_MEDIA}"}}`,
      );
    } else if (e.preferredName === DESCRIBE_VIDEO_ALIAS) {
      lines.push(
        "Send the exact video link or attachment path in fileUrl and add context for what to inspect. Omit model. Video description uses the configured model.",
      );
    } else if (e.preferredName === VIDEO_FRAME_ALIAS) {
      lines.push(
        "For videoUrl, copy the exact URL from a successful upload, generation, or download. A requested saveTo path is only a destination. If the download failed, ask for a video or use a direct public HTTPS video link.",
        'Use a timestamp relative to the chosen clip and within its measured duration. For the final frame, use position: "last" and omit timestamp.',
      );
    } else if (e.preferredName === VIDEO_GEN_ALIAS) {
      const fieldPrefix = e.native ? "" : "input.";
      const imageOnlyModels = imageOnlyVideoModelIds(unavailableModelIds);
      const startFrameVideoModel =
        selectedVideoModel && videoGenModelRequiresImage(selectedVideoModel.id)
          ? selectedVideoModel
          : undefined;
      if (!startFrameVideoModel) {
        lines.push(
          `For a text-to-video request, omit ${fieldPrefix}frameReferences. If the user chose an image-only model and supplied no starting image, follow the note on the media models set now.`,
        );
      }
      lines.push(
        VIDEO_MODEL_CHOICE_HINT,
        startFrameVideoModel
          ? `The selected video model (${startFrameVideoModel.name}) requires a first-frame image. Send ${fieldPrefix}prompt and ${fieldPrefix}frameReferences with the image URL and role "first". If the user gave only text, follow the note on the media models set now.`
          : e.native
            ? 'Call generate_video directly with {"prompt":"A goldfinch takes off from a garden fence."}. Send its fields at the top level and omit input.'
            : 'Example arguments: {"toolName":"generate_video","input":{"prompt":"A goldfinch takes off from a garden fence."}}.',
        `Put the scene and motion in ${fieldPrefix}prompt, including when you start from an image. For image-to-video, include ${fieldPrefix}frameReferences as an array of objects with url and role. Use role "first" for the starting image. Pass the chat media name as is in ${fieldPrefix}frameReferences[].url. If you also set ${fieldPrefix}model, choose a model whose supportedFrameImages includes first_frame in the models tool. ${imageOnlyModels.length > 0 ? `These models only animate an image, so never set them without frameReferences: ${imageOnlyModels.join(", ")}. ` : ""}Send ${fieldPrefix}duration as a JSON number in seconds when the user asks for a length. It snaps to the nearest length the model supports. Set ${fieldPrefix}aspectRatio (for example "9:16" for a vertical clip) only when the user asks for a shape; it snaps to the nearest ratio the model supports. Omit resolution unless the user requests a size. For an explicit model, check supportedResolutions in the models tool before setting resolution.`,
      );
      if (selectedVideoModel?.supportedResolutions?.length) {
        lines.push(
          `The selected video model (${selectedVideoModel.name}) supports these resolutions: ${selectedVideoModel.supportedResolutions.join(", ")}. Set ${fieldPrefix}resolution only when the user requests one of these sizes. If the requested size is unavailable, ask the user to approve a supported size or another model.`,
        );
      }
      if (
        localEntries.some(
          ({ preferredName }) => preferredName === THREAD_MEDIA_LIST_ALIAS,
        )
      ) {
        lines.push(
          `If you need to find an earlier image, video, or audio file in this saved chat, call thread-media-list and pass the returned url value into ${fieldPrefix}frameReferences[].url as is.`,
        );
      }
    }
  }
  if (namedToolLines.length > 0) {
    lines.push(
      "",
      "Also callable now, fields inside input (? = optional, leave out if not needed):",
      ...namedToolLines,
    );
  }
  if (remoteEntries.length > 0) {
    lines.push("");
    for (const e of remoteEntries) {
      const credits = e.credits > 0 ? ` | ${e.credits} credits` : "";
      lines.push(
        `${e.fullName} [remote] — ${e.description} | input: any${credits}`,
      );
    }
  }
  lines.push("</tool-catalog>");
  return lines.join("\n");
}

/**
 * Load tools for AI streaming.
 * Registers execute-tool and any explicitly promoted local tool schemas.
 * All tool metadata is collected into toolsMeta for UI/billing.
 * A tool catalog is injected into the system prompt so the AI knows available tools.
 */
export async function loadTools(params: {
  requestedTools: string[] | null | undefined;
  nativeToolAliases?: readonly string[];
  /** Tools offered with their own schema when the prompt names them. */
  nativeNamedTools?: readonly string[];
  /**
   * Lists the fields of the tools the system prompt names and this turn may
   * call. Left out: the catalog holds the requested tools only.
   */
  mayCallNamedTool?: (preferredName: string) => boolean;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  systemPrompt: string;
  /**
   * The part of the prompt that changes per turn. The tools it names can be
   * looked up and recognised by their fields, but are not listed: the catalog
   * must stay the same between turns for the provider's prompt cache.
   */
  trailingPrompt?: string;
  /** Map of tool IDs to their confirmation requirements (from API request) */
  toolConfirmationConfig?: Map<string, boolean>;
  /** Stream context - rootFolderId, threadId, aiMessageId, etc. */
  toolExecutionContext: ToolExecutionContext;
  /** A relay may route unprefixed tool names to the caller's catalog. */
  routeModelArgs?: RouteModelArgs;
}): Promise<{
  tools: ToolSet | undefined;
  toolsMeta: Map<
    string,
    { requiresConfirmation: boolean; credits: number; label: string }
  >;
  systemPrompt: string;
}> {
  // Empty array = explicitly no tools
  if (
    Array.isArray(params.requestedTools) &&
    params.requestedTools.length === 0
  ) {
    params.logger.debug("Empty tools array, skipping tool loading");
    return {
      tools: undefined,
      toolsMeta: new Map(),
      systemPrompt: params.systemPrompt,
    };
  }

  let stage = "model-availability";
  let activeTool: string | null = null;
  try {
    const toolNames = params.requestedTools ?? [];

    // Split into local and remote tool names
    // Remote tools are prefixed: "instanceId__toolName"
    const localToolNames: string[] = [];
    const remoteToolNames: string[] = [];
    for (const n of toolNames) {
      if (n.includes("__")) {
        remoteToolNames.push(n);
      } else {
        localToolNames.push(n);
      }
    }

    const toolsMeta = new Map<
      string,
      { requiresConfirmation: boolean; credits: number; label: string }
    >();

    const permissionRoles = filterUserPermissionRoles(params.user.roles);
    const availability = await getEnvAvailability();
    const unavailableModelIds = getUnavailableModelIds(availability);

    // ── Local tools — build toolsMeta + catalog entries ───────────────────────
    stage = "local-endpoint-discovery";
    const loaded: CreateApiEndpointAny[] = [];
    const endDiscovery = params.toolExecutionContext.cronTaskId
      ? RunningTaskRegistry.beginPhase("ai-run:tool-definition-discovery")
      : undefined;
    try {
      let discoverySliceStartedAt = performance.now();
      for (let i = 0; i < localToolNames.length; i++) {
        // Cold dynamic endpoint imports compile Zod schemas synchronously on
        // the Bun module loader; yield a timer turn between slices so lag
        // tickers and proxy requests stay responsive during first cron runs.
        if (
          i > 0 &&
          performance.now() - discoverySliceStartedAt >= LOCAL_CATALOG_SLICE_MS
        ) {
          await yieldEventLoopTurn();
          discoverySliceStartedAt = performance.now();
        }
        const name = localToolNames[i];
        activeTool = name;
        // A cold definition import evaluates its module graph in one
        // synchronous block no slice can split; the phase names the tool in
        // the lag row (prod 3ff64660 12-11 18:00: 123 ms inside one import of
        // a background run, 1 h 47 min after boot, tool unknown).
        const endImport = params.toolExecutionContext.cronTaskId
          ? RunningTaskRegistry.beginPhase(
              `ai-run:tool-import:${name}`,
              SLOW_TOOL_IMPORT_MS,
            )
          : undefined;
        const endpoint = await getEndpoint(name).finally(() => endImport?.());
        if (endpoint) {
          loaded.push(endpoint);
        }
      }
    } finally {
      endDiscovery?.();
    }
    activeTool = null;
    stage = "local-endpoint-permissions";
    const { readInstallationModulePolicy } =
      await import("../../core/installation-modules/store.server");
    const { disabled } = await readInstallationModulePolicy();
    const isAllowed = (endpoint: CreateApiEndpointAny): boolean =>
      permissionsRegistry.validateEndpointAccess(
        endpoint,
        params.user,
        Platform.AI,
        { disabledModules: disabled },
      ).allowed;
    const enabledEndpoints = loaded.filter(isAllowed);

    params.logger.debug("[Tools Loader] Loading requested tools", {
      requested: toolNames.length,
      local: enabledEndpoints.length,
      remote: remoteToolNames.length,
    });

    // Track the execute-tool endpoint for CoreTool creation
    let executeToolEndpoint: CreateApiEndpointAny | undefined;
    const nativeTools: ToolSet = {};

    const localCatalogEntries: Array<{
      preferredName: string;
      label: string;
      description: string;
      credits: number;
      schemaSummary: string;
      requiresConfirmation: boolean;
      native: boolean;
    }> = [];

    const imageSelection =
      params.toolExecutionContext.resolvedMediaSelections
        ?.imageGenModelSelection;
    const selectedImageModelId =
      (imageSelection
        ? getBestImageGenModel(imageSelection, params.user, availability)?.id
        : undefined) ??
      explicitImageModelId(undefined, params.toolExecutionContext);
    const textOnlyImage =
      textOnlyImageModel(selectedImageModelId) !== undefined;

    stage = "local-tool-catalog";
    const endCatalog = params.toolExecutionContext.cronTaskId
      ? RunningTaskRegistry.beginPhase("ai-run:local-tool-catalog")
      : undefined;
    try {
      let sliceStartedAt = performance.now();
      for (const endpoint of enabledEndpoints) {
        // Cold locale loading and tool schema generation both run synchronously.
        // Large catalogs must leave time for proxy traffic and stream timers.
        if (performance.now() - sliceStartedAt >= LOCAL_CATALOG_SLICE_MS) {
          await yieldEventLoopTurn();
          sliceStartedAt = performance.now();
        }
        const internalToolName = endpointToToolName(endpoint);
        const preferredToolName = getPreferredToolName(endpoint);

        const requiresConfirmation =
          params.toolConfirmationConfig?.get(preferredToolName) ??
          params.toolConfirmationConfig?.get(internalToolName) ??
          endpoint.requiresConfirmation ??
          false;

        const translation = endpoint.scopedTranslation.scopedT(params.locale);
        const label = translation.t(endpoint.title);
        const description = translation.t(aiDescriptionOf(endpoint));

        toolsMeta.set(preferredToolName, {
          requiresConfirmation,
          credits: endpoint.credits ?? 0,
          label,
        });

        if (preferredToolName === EXECUTE_TOOL_ALIAS) {
          executeToolEndpoint = endpoint;
          // execute-tool itself does not appear in the catalog — it IS the call mechanism
          continue;
        }

        const native =
          params.nativeToolAliases?.includes(preferredToolName) ?? false;
        if (native) {
          nativeTools[preferredToolName] = createToolFromEndpoint(endpoint, {
            user: params.user,
            locale: params.locale,
            logger: params.logger,
            toolExecutionContext: params.toolExecutionContext,
            requiresConfirmation,
            textOnlyImage,
          });
        }
        localCatalogEntries.push({
          preferredName: preferredToolName,
          label,
          description:
            preferredToolName === CORTEX_SAVE_MEDIA_ALIAS
              ? SAVE_CHAT_MEDIA_DESCRIPTION
              : description,
          credits: endpoint.credits ?? 0,
          schemaSummary: buildSchemaSummary(
            endpoint,
            permissionRoles,
            unavailableModelIds,
            textOnlyImage,
          ),
          requiresConfirmation: requiresConfirmation || asksFirst(endpoint),
          native,
        });
      }
    } finally {
      endCatalog?.();
    }

    // ── Tools the prompt names — their fields only ────────────────────────────
    stage = "named-tool-fields";
    const namedToolLines: string[] = [];
    const namedToolAliases = new Set<string>();
    const namedEndpoints: CreateApiEndpointAny[] = [];
    if (params.mayCallNamedTool) {
      let sliceStartedAt = performance.now();
      const listed = toolsNamedInPrompt(params.systemPrompt);
      // Listed names first and in their own order, whatever the turn adds.
      for (const [preferredName, name] of [
        ...listed,
        ...[...toolsNamedInPrompt(params.trailingPrompt ?? "")].filter(
          ([other]) => !listed.has(other),
        ),
      ]) {
        if (
          preferredName === EXECUTE_TOOL_ALIAS ||
          toolsMeta.has(preferredName) ||
          !params.mayCallNamedTool(preferredName)
        ) {
          continue;
        }
        if (performance.now() - sliceStartedAt >= LOCAL_CATALOG_SLICE_MS) {
          await yieldEventLoopTurn();
          sliceStartedAt = performance.now();
        }
        activeTool = preferredName;
        const endpoint = await getEndpoint(preferredName);
        if (!endpoint || !isAllowed(endpoint)) {
          continue;
        }
        namedEndpoints.push(endpoint);
        if (!listed.has(preferredName)) {
          continue;
        }
        namedToolAliases.add(preferredName);
        if (params.nativeNamedTools?.includes(preferredName)) {
          // Its own schema says everything: no line in the catalog.
          const requiresConfirmation =
            params.toolConfirmationConfig?.get(preferredName) ??
            params.toolConfirmationConfig?.get(endpointToToolName(endpoint)) ??
            endpoint.requiresConfirmation ??
            false;
          toolsMeta.set(preferredName, {
            requiresConfirmation,
            credits: endpoint.credits ?? 0,
            label: endpoint.scopedTranslation
              .scopedT(params.locale)
              .t(endpoint.title),
          });
          nativeTools[preferredName] = createToolFromEndpoint(endpoint, {
            user: params.user,
            locale: params.locale,
            logger: params.logger,
            toolExecutionContext: params.toolExecutionContext,
            requiresConfirmation,
            textOnlyImage,
          });
          continue;
        }
        const line = namedToolLine(
          preferredName,
          name,
          advertisedFields(
            preferredName,
            toolInputToJsonSchema(
              generateInputSchema(endpoint, permissionRoles),
            ),
            textOnlyImage,
          ),
        );
        if (line) {
          namedToolLines.push(line);
        }
      }
    }

    // ── Remote tools — build toolsMeta + catalog entries ──────────────────────
    const remoteCatalogEntries: Array<{
      fullName: string;
      label: string;
      description: string;
      credits: number;
    }> = [];

    activeTool = null;
    stage = "remote-tool-catalog";
    if (
      remoteToolNames.length > 0 &&
      !params.user.isPublic &&
      chatReachesInstances(params.toolExecutionContext)
    ) {
      // Group by instanceId so we fetch capabilities once per instance
      const byInstance = new Map<string, string[]>();
      for (const n of remoteToolNames) {
        const sepIdx = n.indexOf("__");
        const instanceId = n.slice(0, sepIdx);
        const existing = byInstance.get(instanceId) ?? [];
        existing.push(n);
        byInstance.set(instanceId, existing);
      }

      const { RemoteConnectionRepository } =
        await import("../../remote-connection/repository");

      for (const [instanceId, names] of byInstance) {
        const toolNameParts = names.map((fullName) =>
          fullName.slice(instanceId.length + 2),
        );
        const capabilities =
          await RemoteConnectionRepository.getCapabilitiesForTools(
            params.user.id,
            instanceId,
            toolNameParts,
          );
        if (!capabilities) {
          params.logger.debug("[Tools Loader] No capabilities for instance", {
            instanceId,
          });
          continue;
        }

        const capMap = new Map(capabilities.map((c) => [c.toolName, c]));

        for (const fullName of names) {
          // fullName = "hermes__ssh_exec_POST", toolName = "ssh_exec_POST"
          const toolNamePart = fullName.slice(instanceId.length + 2);
          const cap = capMap.get(toolNamePart);
          if (!cap) {
            params.logger.debug("[Tools Loader] Remote tool not in snapshot", {
              fullName,
              instanceId,
            });
            continue;
          }

          const requiresConfirmation =
            params.toolConfirmationConfig?.get(fullName) ?? false;

          toolsMeta.set(fullName, {
            requiresConfirmation,
            credits: cap.credits ?? 0,
            label: cap.title ?? fullName,
          });

          remoteCatalogEntries.push({
            fullName,
            label: cap.title ?? fullName,
            description: aiDescriptionOf(cap) || cap.title,
            credits: cap.credits ?? 0,
          });
        }
      }
    }

    const totalToolCount =
      localCatalogEntries.length + remoteCatalogEntries.length;

    if (totalToolCount === 0 && !executeToolEndpoint) {
      return {
        tools: undefined,
        toolsMeta: new Map(),
        systemPrompt: params.systemPrompt,
      };
    }

    // The catalog exposes the rest of the available tools through execute-tool.
    activeTool = EXECUTE_TOOL_ALIAS;
    stage = "dispatch-endpoint-discovery";
    if (!executeToolEndpoint) {
      // execute-tool was not in the requested list — load it directly (it must always be available)
      const etEndpoint = await getEndpoint(EXECUTE_TOOL_ALIAS);
      if (etEndpoint) {
        executeToolEndpoint = etEndpoint;
      }
    }

    if (!executeToolEndpoint) {
      params.logger.error(
        "[Tools Loader] execute-tool endpoint not found — cannot register single-path tool",
        {},
      );
      return {
        tools: undefined,
        toolsMeta,
        systemPrompt: params.systemPrompt,
      };
    }

    stage = "dispatch-tool-schema";
    const executeTool = createToolFromEndpoint(executeToolEndpoint, {
      user: params.user,
      locale: params.locale,
      logger: params.logger,
      toolExecutionContext: params.toolExecutionContext,
      requiresConfirmation: false,
      routeModelArgs: params.routeModelArgs,
      offeredTargets: [...enabledEndpoints, ...namedEndpoints],
      mayCallTool: params.mayCallNamedTool,
    });

    const tools: ToolSet = {
      [EXECUTE_TOOL_ALIAS]: executeTool,
      ...nativeTools,
    };

    // ── Inject tool catalog into system prompt ─────────────────────────────────
    stage = "dispatch-json-schema";
    const executeToolSchema = await asSchema(executeTool.inputSchema)
      .jsonSchema;
    const videoSelection =
      params.toolExecutionContext.resolvedMediaSelections
        ?.videoGenModelSelection;
    const manualVideoModelId = explicitVideoModelId(
      undefined,
      params.toolExecutionContext,
    );
    const selectedVideoModel = videoSelection
      ? (getBestVideoGenModel(videoSelection, params.user, availability) ??
        (manualVideoModelId
          ? getVideoGenModelById(manualVideoModelId)
          : undefined))
      : undefined;
    const catalogText = buildToolCatalog(
      localCatalogEntries,
      remoteCatalogEntries,
      namedToolLines,
      namedToolAliases,
      toolCallbackModes(executeToolSchema),
      selectedVideoModel,
      selectedImageModelId,
      unavailableModelIds,
      params.toolExecutionContext,
    );
    const enrichedSystemPrompt = `${params.systemPrompt}\n\n${catalogText}`;

    params.logger.debug("Tools created (single execute-tool path)", {
      catalogLocal: localCatalogEntries.length,
      catalogRemote: remoteCatalogEntries.length,
      toolsMeta: toolsMeta.size,
    });

    return { tools, toolsMeta, systemPrompt: enrichedSystemPrompt };
  } catch (error) {
    params.logger.error("Failed to load tools", parseError(error), {
      stage,
      toolAlias:
        activeTool && /^[a-z\d_-]{1,120}$/i.test(activeTool)
          ? activeTool
          : null,
    });
    return {
      tools: undefined,
      toolsMeta: new Map(),
      systemPrompt: params.systemPrompt,
    };
  }
}

let defaultAiToolsWarmup: Promise<number> | null = null;

/**
 * Pre-load the default AI-pinned endpoint definitions, their default-locale
 * translations, and the `execute-tool` JSON schema inside the renderer before
 * the proxy opens, yielding a macrotask between modules so synchronous webpack
 * `require()` calls cannot chain into a multi-second event-loop stall. Without
 * this warm-up, the first live `POST ai-stream/stream` after every deploy pays
 * ~1.3 s of synchronous cold definition imports in `toolCatalog`, tripping the
 * 850 ms `/_ha/ready` renderer deadline.
 */
export function warmDefaultAiTools(): Promise<number> {
  if (defaultAiToolsWarmup !== null) {
    return defaultAiToolsWarmup;
  }
  const run = (async (): Promise<number> => {
    await getEnvAvailability();
    const aliases = [
      ...new Set([
        ...Object.values(DEFAULT_AI_PINNED_IDS).flat(),
        EXECUTE_TOOL_ALIAS,
      ]),
    ];
    let loaded = 0;
    for (const alias of aliases) {
      const endpoint = await getEndpoint(alias);
      if (!endpoint) {
        continue;
      }
      loaded++;
      endpoint.scopedTranslation.scopedT(defaultLocale);
      if (alias === EXECUTE_TOOL_ALIAS) {
        toolInputToJsonSchema(generateInputSchema(endpoint, [UserRole.PUBLIC]));
      }
      await yieldToEventLoop();
    }
    return loaded;
  })();
  defaultAiToolsWarmup = run.catch(() => {
    defaultAiToolsWarmup = null;
    return 0;
  });
  return defaultAiToolsWarmup;
}
