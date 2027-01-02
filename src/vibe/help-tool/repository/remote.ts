/**
 * Remote-instance tool discovery.
 *
 * Proxies enumeration to another instance over remote-connection: reads the
 * capability snapshot, and for small result sets asks the remote's own help
 * endpoint for full schemas. Split out of repository.ts because it is the one
 * part of help that needs a second instance to exist at all — a local-only build
 * declines this whole module rather than editing around it inline.
 */

import "server-only";

import { aiDescriptionOf } from "../../core/definition/ai-description";
import { makeHeadlessContext } from "../../core/execution-context";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { InferJwtPayloadTypeFromRoles } from "../../core/route/handler-roles";
import { type ResponseType, success } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import {
  UserPermissionRole,
  type UserRoleValue,
} from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { isCliPlatform, Platform } from "../../platforms/platforms";
import type {
  HelpGetRequestOutput,
  HelpGetResponseOutput,
  HelpToolMetadataSerialized,
  HelpToolParameters,
} from "../definition";
import { scopedTranslation } from "../i18n";
import { toolNavigationScope } from "../sidebar-path";
import {
  buildCategories,
  filterCatalogCategory,
  searchCatalog,
} from "./meta-filter";
import {
  COMPACT_DEFAULT_PAGE_SIZE,
  COMPACT_FULL_DETAIL_THRESHOLD,
  HUMAN_DEFAULT_PAGE_SIZE,
} from "./paging";

type JsonRecord = Record<string, WidgetData>;

function isJsonRecord(
  value: WidgetData | null | undefined,
): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * True when a capability snapshot carries a serialized `fields.children` tree
 * (including endpoints whose children are all response-only and take zero
 * request parameters). Legacy snapshots without serialized fields return false
 * so `getToolsFromRemoteInstance` falls back to asking the remote peer.
 */
export function hasSerializedCapabilityFields(
  fields: WidgetData | null | undefined,
): boolean {
  return isJsonRecord(fields) && isJsonRecord(fields["children"]);
}

function readSchemaNodeType(node: JsonRecord): string | null {
  if (typeof node["type"] === "string") {
    return node["type"];
  }
  const def = node["def"];
  if (isJsonRecord(def) && typeof def["type"] === "string") {
    return def["type"];
  }
  return null;
}

function readStringOptions(value: WidgetData | undefined): string[] | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }
  const options: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      return null;
    }
    options.push(item);
  }
  return options;
}

function unwrapSerializedSchema(schema: WidgetData | undefined): {
  optional: boolean;
  type: string | null;
  enumValues: string[] | null;
} {
  let current = schema;
  let optional = false;
  for (let depth = 0; depth < 10 && isJsonRecord(current); depth += 1) {
    const nodeType = readSchemaNodeType(current);
    const def = isJsonRecord(current["def"]) ? current["def"] : null;
    if (
      nodeType === "optional" ||
      nodeType === "default" ||
      nodeType === "prefault" ||
      nodeType === "nullable" ||
      nodeType === "catch"
    ) {
      optional = true;
      current = current["innerType"] ?? def?.["innerType"];
      continue;
    }
    if (nodeType === "pipe") {
      current = current["in"] ?? def?.["in"];
      continue;
    }
    let enumValues =
      readStringOptions(current["options"]) ??
      readStringOptions(def?.["options"]);
    if (!enumValues && nodeType === "enum") {
      const entries = current["entries"] ?? def?.["entries"];
      if (isJsonRecord(entries)) {
        enumValues = readStringOptions(Object.values(entries));
      }
    }
    return { optional, type: nodeType, enumValues };
  }
  return { optional, type: null, enumValues: null };
}

function resolveJsonSchemaType(
  fieldType: string,
  schemaType: string | null,
): string {
  if (
    fieldType === "number" ||
    fieldType === "integer" ||
    fieldType === "float"
  ) {
    return fieldType === "float" ? "number" : fieldType;
  }
  if (fieldType === "boolean" || fieldType === "toggle") {
    return "boolean";
  }
  if (fieldType === "array" || fieldType === "multi_select") {
    return "array";
  }
  if (fieldType === "json" || fieldType === "object") {
    return "object";
  }
  if (
    schemaType === "number" ||
    schemaType === "boolean" ||
    schemaType === "array" ||
    schemaType === "object"
  ) {
    return schemaType;
  }
  if (schemaType === "record") {
    return "object";
  }
  return "string";
}

function isHiddenOnPlatform(
  field: JsonRecord,
  schemaPlatform: Platform | undefined,
): boolean {
  if (!schemaPlatform) {
    return false;
  }
  const hidden = field["hiddenForPlatforms"];
  return Array.isArray(hidden) && hidden.includes(schemaPlatform);
}

function extractRequestPropertiesFromChildren(
  children: JsonRecord,
  schemaPlatform: Platform | undefined,
): { properties: JsonRecord; required: string[] } {
  const properties: JsonRecord = {};
  const required: string[] = [];

  for (const [key, rawField] of Object.entries(children)) {
    if (!isJsonRecord(rawField)) {
      continue;
    }
    const rawSchemaType =
      typeof rawField["schemaType"] === "string" ? rawField["schemaType"] : "";
    if (rawSchemaType === "widget") {
      continue;
    }
    if (isHiddenOnPlatform(rawField, schemaPlatform)) {
      continue;
    }

    const usage = isJsonRecord(rawField["usage"]) ? rawField["usage"] : null;
    const hasRequestUsage = usage !== null && Boolean(usage["request"]);
    const rawNodeType =
      typeof rawField["type"] === "string" ? rawField["type"] : "";
    const description =
      typeof rawField["description"] === "string"
        ? rawField["description"]
        : undefined;
    const nestedChildren = isJsonRecord(rawField["children"])
      ? rawField["children"]
      : null;

    if (
      nestedChildren &&
      (rawSchemaType === "object" ||
        rawSchemaType === "object-optional" ||
        rawSchemaType === "widget-object")
    ) {
      if (usage !== null && !hasRequestUsage) {
        continue;
      }
      const nested = extractRequestPropertiesFromChildren(
        nestedChildren,
        schemaPlatform,
      );
      if (Object.keys(nested.properties).length === 0) {
        continue;
      }
      const objectProp: JsonRecord = {
        type: "object",
        properties: nested.properties,
      };
      if (nested.required.length > 0) {
        objectProp["required"] = nested.required;
      }
      if (description) {
        objectProp["description"] = description;
      }
      properties[key] = objectProp;
      if (
        rawSchemaType !== "object-optional" &&
        rawField["optional"] !== true
      ) {
        required.push(key);
      }
      continue;
    }

    if (
      nestedChildren &&
      (rawNodeType === "container" || rawNodeType === "custom-widget") &&
      rawSchemaType !== "array" &&
      rawSchemaType !== "array-optional"
    ) {
      if (usage !== null && !hasRequestUsage) {
        continue;
      }
      const nested = extractRequestPropertiesFromChildren(
        nestedChildren,
        schemaPlatform,
      );
      Object.assign(properties, nested.properties);
      required.push(...nested.required);
      continue;
    }

    if (rawSchemaType === "array" || rawSchemaType === "array-optional") {
      if (usage !== null && !hasRequestUsage) {
        continue;
      }
      const arrayProp: JsonRecord = { type: "array" };
      if (description) {
        arrayProp["description"] = description;
      }
      properties[key] = arrayProp;
      if (rawSchemaType !== "array-optional" && rawField["optional"] !== true) {
        required.push(key);
      }
      continue;
    }

    // Skip response-only and non-form fields
    if (usage !== null && !hasRequestUsage) {
      continue;
    }
    if (rawNodeType && rawNodeType !== "form_field") {
      continue;
    }

    const fieldType =
      typeof rawField["fieldType"] === "string" ? rawField["fieldType"] : "";
    const unwrapped = unwrapSerializedSchema(rawField["schema"]);
    const type = resolveJsonSchemaType(fieldType, unwrapped.type);

    const prop: JsonRecord = { type };
    if (description) {
      prop["description"] = description;
    }
    if (unwrapped.enumValues) {
      prop["enum"] = unwrapped.enumValues;
    }
    properties[key] = prop;

    if (rawField["schema"] !== undefined && !unwrapped.optional) {
      required.push(key);
    }
  }

  return { properties, required };
}

/**
 * Extract a JSON-Schema-like parameters object from a capability's
 * serialized `fields.children`. Used as a fast path to show parameter
 * descriptions without a remote round-trip when the synced snapshot already
 * carries serialized fields. Returns null if the fields structure is missing
 * or declares no request parameters.
 */
export function extractParametersFromCapabilityFields(
  fields: WidgetData | null | undefined,
  schemaPlatform?: Platform,
): HelpToolParameters | null {
  if (!isJsonRecord(fields) || !isJsonRecord(fields["children"])) {
    return null;
  }
  const { properties, required } = extractRequestPropertiesFromChildren(
    fields["children"],
    schemaPlatform,
  );
  if (Object.keys(properties).length === 0) {
    return null;
  }
  return {
    type: "object",
    properties,
    ...(required.length > 0 ? { required } : {}),
  };
}

/**
 * Fetch full tool schemas from the remote help endpoint only for tools whose
 * capability snapshot lacks serialized `fields` (e.g. an older peer snapshot).
 */
async function fetchRemoteToolSchemas(params: {
  instanceId: string;
  user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>;
  toolNames: string[];
  locale: CountryLanguage;
  logger: EndpointLogger;
  platform: Platform;
  schemaPlatform: Platform;
  abortSignal: AbortSignal | undefined;
  fieldsByName: Map<string, WidgetData>;
}): Promise<Map<string, HelpToolParameters | undefined>> {
  const {
    instanceId,
    user,
    toolNames,
    locale,
    logger,
    platform,
    schemaPlatform,
    abortSignal,
    fieldsByName,
  } = params;
  const result = new Map<string, HelpToolParameters | undefined>();

  const { runEndpointRemote } =
    await import("../../execute-tool/repository/run-endpoint-remote");
  const helpDef = (await import("../definition")).default;

  for (const toolName of toolNames) {
    if (abortSignal?.aborted) {
      break;
    }
    const startedAt = performance.now();
    // Ask the remote's own help endpoint for full detail, routed by instanceId
    // through the unified typed path (no raw cross-instance HTTP here).
    const remote = await runEndpointRemote({
      definition: helpDef.GET,
      input: { toolName, page: 1, pageSize: 1 },
      instanceId,
      user,
      locale,
      logger,
      platform,
      toolExecutionContext: makeHeadlessContext(abortSignal, undefined, "UTC"),
    });
    if (remote.success && remote.data?.tools?.[0]?.parameters) {
      result.set(toolName, remote.data.tools[0].parameters);
      continue;
    }
    // Fallback: extract from capability snapshot fields
    const fields = fieldsByName.get(toolName);
    const snapshotParameters = fields
      ? extractParametersFromCapabilityFields(fields, schemaPlatform)
      : null;
    if (!remote.success || !Array.isArray(remote.data?.tools)) {
      logger.warn("[Tool Help] Remote schema lookup did not supply a result", {
        instanceId,
        toolName,
        platform,
        elapsedMs: Math.round(performance.now() - startedAt),
        failureStage: abortSignal?.aborted
          ? "caller-aborted"
          : remote.success
            ? "no-inline-result"
            : "peer-error",
        errorKey: remote.success ? null : remote.errorType.errorKey,
        snapshotParametersAvailable: snapshotParameters !== null,
      });
    }
    if (snapshotParameters) {
      result.set(toolName, snapshotParameters);
    }
  }

  return result;
}

export async function getToolsFromRemoteInstance(
  instanceId: string,
  data: HelpGetRequestOutput,
  user: InferJwtPayloadTypeFromRoles<readonly UserRoleValue[]>,
  locale: CountryLanguage,
  platform: Platform,
  logger: EndpointLogger,
  isCompact: boolean,
  abortSignal?: AbortSignal,
): Promise<ResponseType<HelpGetResponseOutput>> {
  const query = data.query;
  const currentPage = data.page ?? 1;
  const { t } = scopedTranslation.scopedT(locale);
  const { RemoteConnectionRepository } =
    await import("../../remote-connection/repository");
  const isWeb =
    !isCompact &&
    !isCliPlatform(platform) &&
    platform !== Platform.REMOTE_SKILL;

  // Try user-scoped lookup first, fall back to any-user lookup for CLI/system users
  // whose userId doesn't own the connection.
  const mayDiscloseSnapshot =
    !isWeb ||
    (!user.isPublic &&
      user.roles.includes(UserPermissionRole.ADMIN) &&
      !data.viewAsRole);
  const ownConnection =
    mayDiscloseSnapshot && !user.isPublic
      ? await RemoteConnectionRepository.getCapabilityCatalog(
          instanceId,
          user.id,
        )
      : null;
  const conn =
    ownConnection ??
    (isWeb
      ? null
      : await RemoteConnectionRepository.getCapabilityCatalog(instanceId));

  if (!conn?.tools) {
    logger.error("Failed to get tools from remote", {
      instanceId,
      userId: user.id,
      platform,
      snapshotLookup: !mayDiscloseSnapshot
        ? "role-filtered"
        : !conn
          ? "no-connection"
          : "connection-without-snapshot",
      requestedRoleView: Boolean(data.viewAsRole),
    });
    return success({
      tools: [],
      totalCount: 0,
      matchedCount: 0,
      hint: mayDiscloseSnapshot
        ? t("get.hints.noCapabilitySnapshot", { instanceId })
        : t("get.hints.remoteCatalogRoleRestricted"),
      ...(isWeb && { navigationScope: toolNavigationScope(data, user) }),
    });
  }

  const allTools: HelpToolMetadataSerialized[] = conn.tools.map((cap) => {
    const prefixedId = `${instanceId}__${cap.toolName}`;
    return {
      name: prefixedId,
      title: cap.title,
      titleShort: cap.titleShort ?? cap.title,
      id: prefixedId,
      description: isCompact ? aiDescriptionOf(cap) : cap.description,
      ...(isCliPlatform(platform) &&
        cap.aiDescription && { aiDescription: cap.aiDescription }),
      category: cap.category ?? t("category"),
      tags: cap.tags ?? [],
      // Keep aliases bare (no prefix) - CLI calls them with the prefix anyway
      aliases: cap.aliases,
      executionMode: "via-execute-route" as const,
      instanceId,
    };
  });

  const scoped = filterCatalogCategory(
    allTools,
    data.category,
    data.subCategory,
    isWeb,
  );
  const needle = data.toolName?.toLowerCase().trim();
  const filtered = needle
    ? scoped.filter((tool) => {
        const bareName = tool.name.slice(instanceId.length + 2).toLowerCase();
        return (
          tool.name.toLowerCase() === needle ||
          bareName === needle ||
          (tool.aliases?.some(
            (alias) =>
              alias.toLowerCase() === needle ||
              `${instanceId.toLowerCase()}__${alias.toLowerCase()}` === needle,
          ) ??
            false)
        );
      })
    : query
      ? searchCatalog(scoped, query, (tool) => tool.name)
      : scoped;

  const matchedCount = filtered.length;
  const totalCount = allTools.length;

  const effectivePageSize =
    data.pageSize ??
    (isCompact ? COMPACT_DEFAULT_PAGE_SIZE : HUMAN_DEFAULT_PAGE_SIZE);
  const totalPages = Math.ceil(matchedCount / effectivePageSize);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const offset = (safePage - 1) * effectivePageSize;
  const pageSlice = filtered.slice(offset, offset + effectivePageSize);

  // Auto-upgrade to full detail for small result sets (same threshold as local tools)
  if (
    !isWeb &&
    matchedCount > 0 &&
    matchedCount <= COMPACT_FULL_DETAIL_THRESHOLD
  ) {
    const schemaPlatform = isCompact ? Platform.AI : platform;
    const pageToolNames = pageSlice.map((tool) =>
      tool.name.slice(instanceId.length + 2),
    );
    const pageFields =
      await RemoteConnectionRepository.getCapabilityCatalogFields(
        conn.connectionId,
        pageToolNames,
      );
    const fieldsByName = new Map(
      pageFields?.map(({ toolName, fields }) => [toolName, fields]),
    );
    // Synced capability snapshots already carry serialized `fields.children`
    // (descriptions, optional/default wrappers, enums, hiddenForPlatforms).
    // Serve those locally instead of blocking on a live peer RPC that hangs
    // for 90 s whenever a reverse-ws peer is offline. Only ask the remote peer
    // for legacy capabilities whose snapshot has no serialized fields tree.
    const missingSchemaToolNames = pageToolNames.filter(
      (toolName) => !hasSerializedCapabilityFields(fieldsByName.get(toolName)),
    );
    const schemaMap =
      pageFields && missingSchemaToolNames.length > 0 && conn.canFetchSchemas
        ? await fetchRemoteToolSchemas({
            instanceId,
            user,
            toolNames: missingSchemaToolNames,
            locale,
            logger,
            platform,
            schemaPlatform,
            abortSignal,
            fieldsByName,
          })
        : new Map<string, HelpToolParameters | undefined>();

    const tools: HelpToolMetadataSerialized[] = pageSlice.map((tool) => {
      const bareName = tool.name.slice(instanceId.length + 2);
      const fields = fieldsByName.get(bareName);
      const parameters =
        schemaMap.get(bareName) ??
        (fields
          ? (extractParametersFromCapabilityFields(fields, schemaPlatform) ??
            undefined)
          : undefined);
      return {
        ...tool,
        parameters,
      };
    });

    return success({
      tools,
      totalCount,
      matchedCount,
      hint: t("get.hints.remoteFullSchema", {
        count: matchedCount,
        instanceId,
      }),
    });
  }

  const paginationHint =
    totalPages > 1
      ? t("get.hints.pagination", {
          page: safePage,
          total: totalPages,
          next: safePage + 1,
        })
      : "";
  return success({
    tools: pageSlice,
    totalCount,
    matchedCount,
    ...(isWeb && {
      categories: buildCategories(filtered),
      webCategories: buildCategories(allTools, true),
      navigationCategories: buildCategories(allTools, true),
      navigationScope: toolNavigationScope(data, user),
      currentPage: safePage,
      effectivePageSize,
      totalPages,
    }),
    hint: t("get.hints.remoteList", {
      matched: matchedCount,
      total: totalCount,
      instanceId,
      detailThreshold: COMPACT_FULL_DETAIL_THRESHOLD,
      pagination: paginationHint,
    }),
  });
}
