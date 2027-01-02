import type { JSONSchema7 } from "ai";
import { z } from "zod";

import {
  CORTEX_EDIT_ALIAS,
  CORTEX_READ_ALIAS,
  CORTEX_SEARCH_ALIAS,
  CORTEX_WRITE_ALIAS,
} from "../../agent/cortex/constants";
import { MODEL_LIST_ALIAS } from "../../agent/models/list/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "../../agent/tools/run-code/constants";
import { getFullPath } from "../../core/core-utils/path";
import type { WidgetData } from "../../core/utils/json";
import { WidgetDataSchema } from "../../core/utils/json";
import {
  CallbackMode,
  CallbackModeDB,
  type CallbackModeValue,
  EXECUTE_TOOL_ALIAS,
} from "../../execute-tool/constants";
import { loggedFieldName } from "../../logger/telemetry-privacy";

export const EXECUTE_TOOL_ENVELOPE_HINT =
  "An execute-tool call requires both toolName (the exact target name from the catalog) and input. Put every target field directly inside the input JSON object. Use one call per target. Use {} for input only when no target fields are needed. Write the answer to the user in the assistant message. Ask for missing information there.";
export const INVALID_CALLBACK_MODE_HINT = "Choose a supported callback mode";

export function annotatedToolField(key: string): string | undefined {
  const field = key.replace(/(?:_(?:note|comment)|Note|Comment)$/, "");
  return field === key ? undefined : field;
}

export function runCodeInputExample(toolName?: string): string {
  const input = { code: 'name = "Ada"\nprint(name)' };
  return JSON.stringify(toolName ? { toolName, input } : input);
}

export const CORTEX_EDIT_FIND_HINT = `find is the text that is in the file now. To replace the whole file, call ${CORTEX_WRITE_ALIAS} with path and content.`;

/** One complete cortex-edit call, inside execute-tool or on its own. */
export function cortexEditInputExample(wrapped: boolean): string {
  const input = {
    path: "/documents/notes/plan.md",
    find: "Draft",
    replace: "Final",
  };
  return JSON.stringify(
    wrapped ? { toolName: CORTEX_EDIT_ALIAS, input } : input,
  );
}

export function cortexWriteInputExample(wrapped: boolean): string {
  const input = {
    path: "/documents/notes/plan.md",
    content: "# Plan\n\nDraft the outline.",
  };
  return JSON.stringify(
    wrapped ? { toolName: CORTEX_WRITE_ALIAS, input } : input,
  );
}

type FieldSchema = NonNullable<JSONSchema7["additionalProperties"]>;

interface SchemaSummaryOptions {
  compactEnums?: boolean;
  showTextBounds?: boolean;
  /** Types alone: no number ranges, and a list of over 12 values by its type. */
  brief?: boolean;
}

function summarizeObject(
  schema: JSONSchema7,
  depth: number,
  options: SchemaSummaryOptions,
): string {
  const fields = Object.entries(schema.properties ?? {}).map(
    ([name, field]) =>
      `${name}${schema.required?.includes(name) ? "" : "?"}: ${summarizeField(field, depth, options)}`,
  );
  return fields.length ? `{ ${fields.join(", ")} }` : "{}";
}

function summarizeField(
  field: FieldSchema,
  depth: number,
  options: SchemaSummaryOptions,
): string {
  if (typeof field === "boolean") {
    return field ? "any" : "never";
  }
  if (field.enum && !(options.brief && field.enum.length > 12)) {
    const enumValues = field.enum.map((v) =>
      typeof v === "string" ? v : JSON.stringify(v),
    );
    if (options.compactEnums && enumValues.length > 8) {
      return `one of ${enumValues.length} values (e.g. ${enumValues.slice(0, 3).join("|")})`;
    }
    return enumValues.join("|");
  }
  if (depth > 0) {
    const variants = field.anyOf;
    if (
      variants?.length === 2 &&
      variants.some(
        (variant) => typeof variant !== "boolean" && variant.type === "null",
      )
    ) {
      return variants
        .map((variant) => summarizeField(variant, depth - 1, options))
        .join("|");
    }
    if (field.properties) {
      return summarizeObject(field, depth - 1, options);
    }
    if (
      field.type === "array" &&
      field.items !== undefined &&
      !Array.isArray(field.items)
    ) {
      return `Array<${summarizeField(field.items, depth - 1, options)}>`;
    }
  }
  if (!options.brief && (field.type === "integer" || field.type === "number")) {
    // z.int() always carries the safe-integer range; it tells the model nothing.
    const bounds = [
      field.minimum === undefined || field.minimum === Number.MIN_SAFE_INTEGER
        ? ""
        : `>= ${field.minimum}`,
      field.maximum === undefined || field.maximum === Number.MAX_SAFE_INTEGER
        ? ""
        : `<= ${field.maximum}`,
    ].filter(Boolean);
    if (bounds.length > 0) {
      return `${field.type} (${bounds.join(", ")})`;
    }
  }
  if (
    options.showTextBounds &&
    field.type === "string" &&
    field.maxLength !== undefined
  ) {
    const length =
      field.minLength === undefined
        ? `up to ${field.maxLength}`
        : `${field.minLength}–${field.maxLength}`;
    return `string (${length} characters)`;
  }
  return Array.isArray(field.type)
    ? field.type.join("|")
    : (field.type ?? "any");
}

export function toolSchemaSummary(
  schema: JSONSchema7,
  options: SchemaSummaryOptions = {},
): string {
  // Show nullable arrays of structured entries while keeping recursive
  // arguments and larger nested schemas compact in the model's context.
  return summarizeObject(schema, 3, options);
}

/** Dispatch modes the caller's actual tool schema offers. */
export function toolCallbackModes(schema: JSONSchema7): CallbackModeValue[] {
  const field = schema.properties?.callbackMode;
  if (!field || typeof field === "boolean") {
    return [];
  }
  return CallbackModeDB.filter((mode) => field.enum?.includes(mode));
}

function toolFieldShape(value: WidgetData): string {
  if (typeof value === "string" && value.trim().length === 0) {
    return "blank-string";
  }
  if (value === null) {
    return "null";
  }
  return Array.isArray(value) ? "array" : typeof value;
}

function isRecord(value: WidgetData): value is Record<string, WidgetData> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function takesPageSize(properties: JSONSchema7["properties"]): boolean {
  return (
    properties !== undefined &&
    Object.hasOwn(properties, "page") &&
    Object.hasOwn(properties, "pageSize") &&
    !Object.hasOwn(properties, "limit")
  );
}

const PAGINATION_OBJECTS = ["pagination", "paginationInfo"] as const;

/** The object a tool keeps its page and limit in, with the fields it has. */
function nestedPagination(
  properties: JSONSchema7["properties"],
): { name: string; fields: JSONSchema7["properties"] } | undefined {
  for (const name of PAGINATION_OBJECTS) {
    const pagination = properties?.[name];
    const branch =
      typeof pagination === "object"
        ? [pagination, ...(pagination.anyOf ?? [])].find(
            (field) => typeof field === "object" && field.type === "object",
          )
        : undefined;
    if (typeof branch === "object") {
      return { name, fields: branch.properties };
    }
  }
  return undefined;
}

/** web-search calls the same count maxResults, and models carry that name over. */
const PAGINATION_NAMES = {
  page: ["page"],
  limit: ["limit", "maxResults", "pageSize"],
} as const;

/** Take page and limit out of an object the tool does not have (prod q0Noj70T). */
function withoutForeignPagination(
  input: Record<string, WidgetData>,
  getProperties: () => JSONSchema7["properties"],
): Record<string, WidgetData> {
  const name = PAGINATION_OBJECTS.find((key) => isRecord(input[key]));
  const { [name ?? ""]: sent, ...rest } = input;
  if (name === undefined || !isRecord(sent)) {
    return input;
  }
  const names: readonly string[] = Object.values(PAGINATION_NAMES).flat();
  const properties = getProperties();
  return properties &&
    !Object.hasOwn(properties, name) &&
    Object.entries(sent).every(
      ([key, value]) =>
        names.includes(key) &&
        typeof value === "number" &&
        !Object.hasOwn(rest, key),
    )
    ? { ...rest, ...sent }
    : input;
}

/** Preserve an unambiguous page and result limit before validating the target input. */
export function withPaginationLimit(
  input: WidgetData,
  getProperties: () => JSONSchema7["properties"],
): WidgetData {
  if (!isRecord(input)) {
    return input;
  }
  let result = withoutForeignPagination(input, getProperties);
  for (const target of ["page", "limit"] as const) {
    const field = PAGINATION_NAMES[target].find((name) =>
      Object.hasOwn(result, name),
    );
    if (field === undefined) {
      continue;
    }
    const { [field]: value, ...rest } = result;
    const properties = getProperties();
    if (
      typeof value !== "number" ||
      !properties ||
      Object.hasOwn(properties, field)
    ) {
      continue;
    }
    const nested = nestedPagination(properties);
    if (nested?.fields && Object.hasOwn(nested.fields, target)) {
      const sent = Object.hasOwn(rest, nested.name) ? rest[nested.name] : {};
      if (
        isRecord(sent) &&
        (!Object.hasOwn(sent, target) || sent[target] === value)
      ) {
        result = { ...rest, [nested.name]: { ...sent, [target]: value } };
      }
    } else if (
      target === "limit" &&
      takesPageSize(properties) &&
      (!Object.hasOwn(rest, "pageSize") || rest["pageSize"] === value)
    ) {
      result = { ...rest, pageSize: value };
    }
  }
  return result;
}

/** Record field names from the offered schema and types from the submitted input. */
export function toolFieldEvidence(
  schema: JSONSchema7,
  input: WidgetData,
): {
  inputShape: string;
  missingRequiredFields: string[];
  suppliedFields: Record<string, string>;
  unrecognizedFieldCount: number;
  /** Name and type of fields the tool does not have, one level deep. */
  unrecognizedFields: Record<string, string>;
} {
  const fields = schema.properties ?? {};
  const record = isRecord(input) ? input : undefined;
  const submitted = Object.keys(record ?? {});
  const unrecognized = submitted.filter(
    (field) => !Object.hasOwn(fields, field),
  );
  return {
    inputShape: input === undefined ? "missing" : toolFieldShape(input),
    missingRequiredFields: (schema.required ?? []).filter(
      (field) =>
        !record || !Object.hasOwn(record, field) || record[field] === undefined,
    ),
    suppliedFields: Object.fromEntries(
      submitted
        .filter((field) => Object.hasOwn(fields, field))
        .map((field) => [field, toolFieldShape(record?.[field])]),
    ),
    unrecognizedFieldCount: unrecognized.length,
    unrecognizedFields: Object.fromEntries(
      unrecognized.slice(0, 8).flatMap((field): [string, string][] => {
        const value = record?.[field];
        const name = loggedFieldName(field);
        return [
          [name, toolFieldShape(value)],
          ...(isRecord(value)
            ? Object.entries(value)
                .slice(0, 12)
                .map(([inner, entry]): [string, string] => [
                  `${name}.${loggedFieldName(inner)}`,
                  toolFieldShape(entry),
                ])
            : []),
        ];
      }),
    ),
  };
}

/** Discriminated unions accept only fields from the selected variant. */
/** Common video/image heights a tool's `resolution` field names as "<n>p". */
const RESOLUTION_HEIGHTS = new Set([480, 540, 720, 1080, 1440, 2160]);

/**
 * A model that sends pixel sizes (targetWidth/targetHeight, width/height) to
 * a tool that sets its frame shape by aspectRatio: name the exact ratio (and
 * resolution) those sizes mean, so the retry can use them as is.
 */
function pixelSizeHint(
  properties: NonNullable<JSONSchema7["properties"]>,
  value: Record<string, WidgetData>,
): string {
  const width = value["targetWidth"] ?? value["width"];
  const height = value["targetHeight"] ?? value["height"];
  const fallback =
    "Set the frame shape with aspectRatio instead of pixel sizes";
  if (
    typeof width !== "number" ||
    typeof height !== "number" ||
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return fallback;
  }
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  const ratio = `${width / divisor}:${height / divisor}`;
  const ratioField = properties["aspectRatio"];
  const allowed =
    typeof ratioField === "boolean" ? undefined : ratioField?.enum;
  if (allowed && !allowed.includes(ratio)) {
    return fallback;
  }
  const shortSide = Math.min(width, height);
  return Object.hasOwn(properties, "resolution") &&
    RESOLUTION_HEIGHTS.has(shortSide)
    ? `For ${width}x${height} use aspectRatio: "${ratio}" and resolution: "${shortSide}p" instead of pixel sizes`
    : `For ${width}x${height} use aspectRatio: "${ratio}" instead of pixel sizes`;
}

function matchesVariant(schema: FieldSchema, value: WidgetData): boolean {
  if (typeof schema === "boolean") {
    return schema;
  }
  const type = Array.isArray(value)
    ? "array"
    : value === null
      ? "null"
      : typeof value;
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  if (
    schema.type &&
    !types.some(
      (candidate) =>
        candidate === type ||
        (candidate === "integer" && Number.isInteger(value)),
    )
  ) {
    return false;
  }
  if (!isRecord(value)) {
    return true;
  }
  return Object.entries(schema.properties ?? {}).every(([key, field]) => {
    if (typeof field === "boolean" || !Object.hasOwn(value, key)) {
      return true;
    }
    return (
      (field.const === undefined || field.const === value[key]) &&
      (!field.enum || field.enum.some((option) => option === value[key]))
    );
  });
}

const VIDEO_LOOK_FIELD =
  /^(?:fps|frame_?rate|format|audio|audio_?mode|sound|camera(?:_?(?:move|movement|motion))?|motion)$/i;
const VIDEO_LOOK_HINT =
  "Describe camera moves, motion and sound in prompt. The model sets frame rate and file format; there is no field for them";

/** Look for fields Zod would discard. Free-form records accept arbitrary names. */
export function unknownToolFields(
  schema: FieldSchema,
  value: WidgetData,
  path: string,
  callbackModes: readonly CallbackModeValue[] = typeof schema === "boolean"
    ? []
    : toolCallbackModes(schema),
): string[] {
  if (typeof schema === "boolean") {
    return [];
  }
  if (schema.anyOf || schema.oneOf) {
    const variants = (schema.anyOf ?? schema.oneOf ?? []).filter((part) =>
      matchesVariant(part, value),
    );
    const alternatives = variants.map((part) =>
      unknownToolFields(part, value, path, callbackModes),
    );
    return alternatives.toSorted((a, b) => a.length - b.length)[0] ?? [];
  }
  if (
    typeof value === "string" &&
    (schema.type === "object" || schema.type === "array")
  ) {
    // The route validator accepts JSON-encoded objects/arrays from agent callers.
    // Inspect the exact keys that parser would otherwise remove.
    const trimmed = value.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        const parsed = WidgetDataSchema.safeParse(JSON.parse(trimmed));
        if (!parsed.success) {
          return [];
        }
        return unknownToolFields(schema, parsed.data, path, callbackModes);
      } catch {
        return [];
      }
    }
  }
  if (
    Array.isArray(value) &&
    schema.minItems !== undefined &&
    value.length < schema.minItems
  ) {
    return [
      `${path}: Send at least ${schema.minItems} items. This call included ${value.length}.`,
    ];
  }
  if (
    Array.isArray(value) &&
    schema.maxItems !== undefined &&
    value.length > schema.maxItems
  ) {
    return [
      `${path}: Send at most ${schema.maxItems} items. This call included ${value.length}.`,
    ];
  }
  if (Array.isArray(value) && schema.items) {
    const items = schema.items;
    return value.flatMap((entry, i) => {
      const item = Array.isArray(items)
        ? (items[i] ?? schema.additionalItems)
        : items;
      return item
        ? unknownToolFields(item, entry, `${path}[${i}]`, callbackModes)
        : [];
    });
  }
  if (!isRecord(value)) {
    return [];
  }
  const properties = schema.properties;
  const innerTarget = value["toolName"];
  const innerInput = value["input"] ?? null;
  if (
    schema.required?.includes("fileUrl") &&
    (!Object.hasOwn(value, "fileUrl") || value["fileUrl"] === "")
  ) {
    return [
      `${path}.fileUrl: required. Copy the exact URL of a supplied file or a successful tool result into ${path === "input" ? "input.fileUrl" : "fileUrl"}. If the file is unavailable, ask the user to share it.`,
    ];
  }
  if (
    properties &&
    ["url", "query", "saveTo"].every((field) =>
      Object.hasOwn(properties, field),
    ) &&
    schema.required?.includes("url") &&
    !Object.hasOwn(value, "url") &&
    Object.hasOwn(value, "parameters")
  ) {
    return [
      `${path}.url: Omit parameters. To read a page, supply its exact public HTTP or HTTPS address in url. If query is a web search, use the web search tool when available and pass the chosen result's URL to this tool.`,
    ];
  }
  if (
    properties &&
    ["path", "startByte", "maxLines"].every((field) =>
      Object.hasOwn(properties, field),
    ) &&
    schema.required?.includes("path") &&
    !Object.hasOwn(value, "path")
  ) {
    return [
      `${path}.path: Supply the full path of a file you can identify. Use a file path from the conversation or a Cortex result. If you only know the folder or filename, look it up with a Cortex list or search tool when available. Ask for the file if you cannot identify it.`,
    ];
  }
  if (
    properties &&
    ["path", "content", "createParents"].every((field) =>
      Object.hasOwn(properties, field),
    ) &&
    schema.required?.includes("path") &&
    typeof value["description"] === "string" &&
    !Object.hasOwn(properties, "description") &&
    !Object.hasOwn(value, "content")
  ) {
    return [
      `${path}.content: Cortex Write saves the complete file text. If the description is only a brief, draft the file first. Send the full destination in path and the complete text in content. Omit description.`,
    ];
  }
  if (
    properties &&
    ["path", "content", "createParents"].every((field) =>
      Object.hasOwn(properties, field),
    ) &&
    schema.required?.includes("path") &&
    typeof value["content"] === "string" &&
    !Object.hasOwn(value, "path")
  ) {
    return [
      `${path}.path: Supply the full destination path in the same call as content. Use ${CORTEX_SEARCH_ALIAS} to find an existing file when its location is unclear. For a new file, use the requested destination or ask for it if it is missing.`,
    ];
  }
  if (
    path === "input" &&
    typeof innerTarget === "string" &&
    isRecord(innerInput) &&
    properties &&
    (schema.additionalProperties === false ||
      schema.additionalProperties === undefined) &&
    !Object.hasOwn(properties, "toolName") &&
    !Object.hasOwn(properties, "input")
  ) {
    if (
      innerTarget === CORTEX_WRITE_ALIAS &&
      Object.hasOwn(properties, "content") &&
      (Object.hasOwn(innerInput, "startLine") ||
        Object.hasOwn(innerInput, "endLine"))
    ) {
      return [
        `input: To change part of a file, call ${CORTEX_EDIT_ALIAS} once with path, find and replace directly in input. ${CORTEX_WRITE_ALIAS} requires the entire file in content.`,
      ];
    }
    // Two targets may imply different reads or writes. Ask the model to
    // choose, leaving both tools unexecuted (prod 05:22 cortex-list/read).
    const named = loggedToolName(innerTarget);
    if (named === UNRECOGNIZED_TOOL_NAME) {
      return [
        "input: toolName inside input names no tool. Send this tool's own fields directly in input and leave toolName out.",
      ];
    }
    return [
      `input: A second tool call to ${named} was placed inside input. Choose one target in the outer toolName and put its argument fields directly in input. Use a separate execute-tool call for the other tool.`,
    ];
  }
  if (
    path === "input" &&
    innerTarget === CORTEX_EDIT_ALIAS &&
    typeof innerInput === "string" &&
    typeof value["find"] === "string" &&
    typeof value["replace"] === "string" &&
    !Object.hasOwn(value, "path") &&
    properties &&
    ["path", "find", "replace"].every((field) =>
      Object.hasOwn(properties, field),
    )
  ) {
    return [
      `Put the complete file path, find text and replacement together in input. Remove the nested toolName and input. For example ${cortexEditInputExample(true)}.`,
    ];
  }
  if (
    properties &&
    ["path", "find", "replace", "replaceAll"].every((field) =>
      Object.hasOwn(properties, field),
    )
  ) {
    if (
      ["startLine", "endLine", "newContent"].some((field) =>
        Object.hasOwn(value, field),
      )
    ) {
      return [
        `${path}: ${CORTEX_EDIT_ALIAS} finds the place by its text, not by line numbers. Copy the text that is in the file now into find and put the text that stands there afterwards into replace. To insert a line, send the line next to it in both and add the new line to replace. Example: ${cortexEditInputExample(path !== "arguments")}. To replace the whole file, call ${CORTEX_WRITE_ALIAS} with path and content.`,
      ];
    }
    if (
      path === "arguments" &&
      !Object.hasOwn(value, "path") &&
      typeof value["find"] === "string"
    ) {
      return [
        `${path}: Send the exact Cortex path with find and replace at the top level. If you have not found the file yet, look it up before calling cortex-edit.`,
      ];
    }
  }
  // One message per object, not per key: the expected-shape summary can list
  // dozens of enum values (generate_image models), and a model inventing three
  // keys got it three times (prod 2026-11-26, uncensored-lm style/resolution/nsfw).
  const unknown: string[] = [];
  const hints: string[] = [];
  const pagination = nestedPagination(properties);
  const speechFields =
    schema.properties &&
    Object.hasOwn(schema.properties, "text") &&
    Object.hasOwn(schema.properties, "voiceId");
  const nestedIssues = Object.entries(value).flatMap(([key, entry]) => {
    const field =
      properties && Object.hasOwn(properties, key)
        ? properties[key]
        : undefined;
    const nested = field ?? schema.additionalProperties;
    if (
      field === undefined &&
      (nested === false || (properties && nested === undefined))
    ) {
      unknown.push(`'${key}'`);
      const annotatedField = annotatedToolField(key);
      if (
        annotatedField &&
        properties &&
        Object.hasOwn(properties, annotatedField) &&
        Object.hasOwn(value, annotatedField)
      ) {
        hints.push(
          typeof entry === "string" && entry.trim()
            ? `Use the declared field ${annotatedField} for its value. Put any additional instruction in a supported text field and omit ${key}`
            : `Omit ${key}. Keep the value in the declared field ${annotatedField}`,
        );
      } else if (
        path === "arguments" &&
        key === "toolName" &&
        typeof entry === "string" &&
        (isRecord(value["input"] ?? null) || typeof value["input"] === "string")
      ) {
        hints.push(
          `This tool takes its fields at the top level. To run ${loggedToolName(entry)}, call that tool directly with its own fields, or call ${EXECUTE_TOOL_ALIAS} with this toolName and input`,
        );
      } else if (
        path === "arguments" &&
        key === "cortex_write" &&
        innerTarget === CORTEX_WRITE_ALIAS &&
        isRecord(innerInput) &&
        properties &&
        Object.hasOwn(properties, "toolName") &&
        Object.hasOwn(properties, "input")
      ) {
        hints.push(
          'Send both path and the complete file text in input. Remove the extra cortex_write field. Example: {"toolName":"cortex-write","input":{"path":"/documents/notes/plan.md","content":"Complete file text"}}',
        );
      } else if (
        path === "arguments" &&
        key === "input" &&
        isRecord(entry) &&
        properties &&
        Object.hasOwn(properties, "name") &&
        Object.hasOwn(properties, "category") &&
        Object.hasOwn(properties, "message")
      ) {
        hints.push(
          "Send the user's name, category, and message at the top level. Ask for confirmation before submitting the support request",
        );
      } else if (
        (key === "input" || key === "toolParams") &&
        isRecord(entry) &&
        typeof value["toolName"] === "string" &&
        properties &&
        Object.hasOwn(properties, "toolName") &&
        Object.hasOwn(properties, "query")
      ) {
        // The execute-tool envelope sent to the catalog lookup (deepseek-1214,
        // prod 63yZ97QX) may put execution fields in input or toolParams.
        // Both belong on the separate call to the target tool.
        hints.push(
          `This tool only describes tools. To run ${loggedToolName(value["toolName"])}, call ${EXECUTE_TOOL_ALIAS} with this toolName and input. In the new call, set the outer toolName to "${loggedToolName(value["toolName"])}" and copy the target's arguments directly into input. Remove the tool-help lookup layer`,
        );
      } else if (
        /^toolname\d*$/i.test(key) &&
        typeof value["toolName"] === "string" &&
        properties &&
        Object.hasOwn(properties, "toolName") &&
        Object.hasOwn(properties, "query")
      ) {
        hints.push(
          "Send one toolName per lookup. Call tool-help separately for each exact name",
        );
      } else if (
        key === "modelSelection" &&
        properties &&
        Object.hasOwn(properties, "variants") &&
        Object.hasOwn(properties, "systemPrompt")
      ) {
        hints.push(
          'Put modelSelection inside the intended entry in variants. For a single default variant, use an entry with id "default", isDefault true, and modelSelection',
        );
      } else if (
        key === "model" &&
        properties &&
        !Object.hasOwn(properties, "model") &&
        !Object.hasOwn(properties, "modelSelection")
      ) {
        // deepseek-1214 sent describe_video { fileUrl, context, model } (prod
        // 2026-12-19 C9zUL1si). The model comes from the user's settings.
        hints.push(
          "Omit model. This tool uses the model set in the user's settings",
        );
      } else if (
        /^(sort|sort_?by|order|order_?by)$/i.test(key) &&
        properties &&
        !Object.keys(properties).some((name) => /sort|order/i.test(name))
      ) {
        // qwen4 sent models { modelType, provider, sort } (prod 2026-12-19
        // 93s-qzbQ); the tool has no sort option.
        hints.push(`Omit ${key}. This tool has no sort option`);
      } else if (
        key === "threadId" &&
        properties &&
        !Object.hasOwn(properties, "threadId")
      ) {
        // qwen4 sent rename-thread { threadId, description } (prod
        // 2026-12-19 zijjnLxH): the route fills the thread in from the
        // conversation and never takes it from the model.
        hints.push(
          Object.hasOwn(properties, "title") &&
            Object.hasOwn(properties, "description")
            ? "Omit threadId. This tool always renames the current conversation"
            : "Omit threadId",
        );
      } else if (
        (key === "withToolName" || key === "input2") &&
        properties &&
        Object.hasOwn(properties, "title") &&
        Object.hasOwn(properties, "description") &&
        Object.hasOwn(properties, "userRequested")
      ) {
        const hint =
          'Use one input object with title and description side by side. Omit withToolName and input2. For execute-tool, put toolName: "rename-thread" and any callbackMode beside input';
        if (!hints.includes(hint)) {
          hints.push(hint);
        }
      } else if (
        key === "threadTitleChanged" &&
        properties &&
        Object.hasOwn(properties, "title") &&
        Object.hasOwn(properties, "description")
      ) {
        hints.push(
          "Omit threadTitleChanged. Use title and description to rename the conversation",
        );
      } else if (
        (key === "find" || key === "replace") &&
        properties &&
        Object.hasOwn(properties, "path") &&
        Object.hasOwn(properties, "maxLines") &&
        Object.hasOwn(value, "find") &&
        Object.hasOwn(value, "replace")
      ) {
        hints.push(
          `To replace text, call ${CORTEX_EDIT_ALIAS} with path, find and replace. To read the file, omit find and replace`,
        );
      } else if (
        key === "find" &&
        properties &&
        Object.hasOwn(properties, "path") &&
        Object.hasOwn(properties, "maxLines")
      ) {
        hints.push(
          `Omit find. To locate text, call ${CORTEX_SEARCH_ALIAS} with query if that tool is available. To read an excerpt, send path and optionally startLine and maxLines`,
        );
      } else if (
        key === "newContent" &&
        properties &&
        ["path", "startLine", "endLine", "maxLines"].every((fieldName) =>
          Object.hasOwn(properties, fieldName),
        )
      ) {
        hints.push(
          `To read the range, omit newContent. To change it, call ${CORTEX_EDIT_ALIAS} with path, find and replace if that tool is available`,
        );
      } else if (
        path === "input" &&
        key === "input" &&
        properties &&
        Object.hasOwn(properties, "title") &&
        Object.hasOwn(properties, "description") &&
        isRecord(entry) &&
        typeof value["description"] === "string" &&
        typeof entry["description"] === "string" &&
        value["description"] !== entry["description"]
      ) {
        // A repeated rename supplied two different previews. The
        // normalizer cannot infer which one should be saved.
        hints.push(
          "Choose one description. Send title and that description together directly in input",
        );
      } else if (
        (path === "input" && key === "input" && isRecord(entry)) ||
        (key === "inputinput" && isRecord(entry))
      ) {
        hints.push(
          path === "arguments" &&
            properties &&
            Object.hasOwn(properties, "input")
            ? "Use 'input' (not 'inputinput') for the target tool's fields"
            : "Put the target fields directly inside the first input object",
        );
      } else if (
        key === "modelType" &&
        properties &&
        ["toolName", "query", "category"].every((name) =>
          Object.hasOwn(properties, name),
        )
      ) {
        hints.push(
          `To find a model, call ${MODEL_LIST_ALIAS} with query and modelType if the catalog is available. To find a tool, send query without modelType`,
        );
      } else if (
        key === "toolIds" &&
        properties &&
        Object.hasOwn(properties, "toolName")
      ) {
        hints.push("Use toolName with one exact tool name per call");
      } else if (
        (key === "page" || key === "limit") &&
        pagination?.fields &&
        Object.hasOwn(pagination.fields, key)
      ) {
        hints.push(`Set ${pagination.name}.${key} and remove the outer ${key}`);
      } else if (key === "limit" && takesPageSize(properties)) {
        hints.push(
          Object.hasOwn(value, "pageSize")
            ? "Keep pageSize and remove limit"
            : "Set pageSize and remove limit",
        );
      } else if (
        (key === "pageSize" || key === "limit") &&
        properties &&
        Object.hasOwn(properties, "modelType") &&
        Object.hasOwn(properties, "contentLevel")
      ) {
        hints.push(
          `Omit ${key}. models returns a fixed number per page; set page for the next ones, or narrow with query, modelType, inputType, contentLevel, or intelligence`,
        );
      } else if (
        key === "loop" &&
        properties &&
        Object.hasOwn(properties, "videoUrls")
      ) {
        hints.push(
          "Omit loop. To repeat a clip, list its URL in videoUrls once per repetition",
        );
      } else if (
        key === "format" &&
        properties &&
        Object.hasOwn(properties, "audioUrls")
      ) {
        hints.push("Omit format. The joined file is always an MP3");
      } else if (key === "result") {
        hints.push("Omit result. The tool returns its result after the call");
      } else if (
        key === "content" &&
        typeof value["path"] === "string" &&
        properties &&
        ["path", "find", "replace", "replaceAll"].every((fieldName) =>
          Object.hasOwn(properties, fieldName),
        )
      ) {
        hints.push(
          `If content is the complete replacement file, call ${CORTEX_WRITE_ALIAS} with path and content. For a partial change, keep ${CORTEX_EDIT_ALIAS} and send path with find and replace`,
        );
      } else if (
        key === "raw" &&
        properties &&
        ["url", "query", "saveTo"].every((fieldName) =>
          Object.hasOwn(properties, fieldName),
        )
      ) {
        hints.push(
          "Omit raw. Send url to read the page text, and add query only to filter it",
        );
      } else if (
        key === "startLine" &&
        properties &&
        Object.hasOwn(properties, "maxLines")
      ) {
        hints.push("Use maxLines to limit the result. Omit startLine");
      } else if (
        key === "maxLines" &&
        properties &&
        Object.hasOwn(properties, "query") &&
        Object.hasOwn(properties, "maxResults")
      ) {
        hints.push(
          typeof value["path"] === "string" &&
            typeof value["startLine"] === "number" &&
            value["query"] === undefined
            ? `To read lines of a known file, call ${CORTEX_READ_ALIAS} with path, startLine, and maxLines if that tool is available. For a keyword search, send query and optionally use maxResults to limit the matches`
            : "Use maxResults to limit the number of search matches",
        );
      } else if (
        key === "scope" &&
        properties &&
        ["query", "path", "maxResults"].every((fieldName) =>
          Object.hasOwn(properties, fieldName),
        )
      ) {
        hints.push(
          "Omit scope. Send the exact Cortex folder path in path to narrow the search, or omit path to search all accessible folders",
        );
      } else if (speechFields && key === "voice") {
        hints.push(
          "Use voiceId for a catalog voice or omit it to use the default",
        );
      } else if (speechFields && key === "style") {
        hints.push(
          "The speech tool has no style control. Use a catalog voiceId or a previously uploaded customVoiceId for the requested voice. If the requested style is essential, tell the user before generating",
        );
      } else if (speechFields && (key === "rate" || key === "pitch")) {
        hints.push(`Omit ${key}`);
      } else if (
        key === "folderId" &&
        properties &&
        ["rootFolderId", "subFolderId", "page", "limit"].every((filterKey) =>
          Object.hasOwn(properties, filterKey),
        )
      ) {
        hints.push(
          "Use rootFolderId for a folder name from the schema. Use subFolderId for the exact ID of a saved folder",
        );
      } else if (/^end[_-]?loop$/i.test(key)) {
        hints.push(
          callbackModes.includes(CallbackMode.END_LOOP)
            ? `Use top-level callbackMode: "${CallbackMode.END_LOOP}" to end the turn`
            : `Omit ${key} from ${path}`,
        );
      } else if (/^callback[_-]?mode$/i.test(key)) {
        hints.push(
          callbackModes.length > 0
            ? `Set callbackMode at the top level: ${callbackModes.join("|")}`
            : `Omit ${key} from ${path}`,
        );
      } else if (
        (key === "url" || key === "site") &&
        properties &&
        ["query", "includeNews", "freshness"].every((searchField) =>
          Object.hasOwn(properties, searchField),
        )
      ) {
        hints.push(
          `Omit ${key}. To search within a site, put site:example.com and the search terms in query. To read a known page, pass its exact URL to the page-reading tool if available`,
        );
      } else if (
        key === "sourceVideoUrl" &&
        properties &&
        Object.hasOwn(properties, "frameReferences")
      ) {
        hints.push(
          'Put the source video in frameReferences with role: "reference" exactly once. Omit sourceVideoUrl.',
        );
      } else if (properties && Object.hasOwn(properties, "aspectRatio")) {
        if (
          key === "modelType" &&
          Object.hasOwn(properties, "prompt") &&
          Object.hasOwn(properties, "model")
        ) {
          hints.push(
            `Omit modelType from the generation call and keep prompt and aspectRatio. Keep model if it already holds the requested catalog ID. To find a specific requested model, filter ${MODEL_LIST_ALIAS} by modelType and copy the exact ID into model`,
          );
        } else if (
          key === "inputMediaUrls" &&
          Object.hasOwn(properties, "inputMediaUrl")
        ) {
          hints.push("Use inputMediaUrl with one image URL as a string");
        } else if (
          (key === "referenceMediaUrl" ||
            key === "referenceImageUrl" ||
            key === "referenceUrl" ||
            key === "secondImageUrl" ||
            key === "sourceImageUrl") &&
          Object.hasOwn(properties, "inputMediaUrl")
        ) {
          hints.push(
            Object.hasOwn(value, "inputMediaUrl")
              ? `Omit ${key}. Image editing accepts only one reference image in inputMediaUrl`
              : "Use inputMediaUrl with one image URL as a string",
          );
        } else if (
          key === "scale" &&
          Object.hasOwn(properties, "inputMediaUrl")
        ) {
          hints.push(
            "Omit scale. Image generation uses the selected model's supported output sizes",
          );
        } else if (
          path === "arguments" &&
          key === "input" &&
          isRecord(entry) &&
          Object.hasOwn(properties, "frameReferences") &&
          Object.hasOwn(properties, "duration")
        ) {
          hints.push(
            "Send prompt and any frameReferences at the top level of the generate_video call. Omit input. Use duration in seconds when specifying a length",
          );
        } else if (
          key === "input" &&
          Object.hasOwn(properties, "prompt") &&
          Object.hasOwn(properties, "inputMediaUrl") &&
          Object.hasOwn(properties, "model")
        ) {
          hints.push(
            "Remove the extra input field. Send the complete prompt as prompt alongside inputMediaUrl and any requested model",
          );
        } else if (key === "aspect_ratio" || key === "ratio") {
          hints.push(
            Object.hasOwn(value, "aspectRatio")
              ? `Keep aspectRatio and remove ${key}`
              : "Use aspectRatio",
          );
        } else if (
          VIDEO_LOOK_FIELD.test(key) &&
          Object.hasOwn(properties, "frameReferences")
        ) {
          // uncensored-lm invents a control for every trait of a clip (prod
          // 2026-12-19 to 12-23 yD3TDtGR: fps, format, audioMode, camera).
          if (!hints.includes(VIDEO_LOOK_HINT)) {
            hints.push(VIDEO_LOOK_HINT);
          }
        } else if (
          key === "durationSeconds" &&
          Object.hasOwn(properties, "duration")
        ) {
          hints.push("Use duration in seconds");
        } else if (/^(target)?(width|height)$/i.test(key)) {
          const hint = pixelSizeHint(properties, value);
          if (!hints.includes(hint)) {
            hints.push(hint);
          }
        } else if (
          key === "inputMediaUrl" &&
          Object.hasOwn(properties, "frameReferences") &&
          Array.isArray(value["frameReferences"]) &&
          value["frameReferences"].length > 0
        ) {
          hints.push(
            'Remove inputMediaUrl. Keep each intended asset and its role in frameReferences. If the extra URL is a separate guiding asset, add it there once with role: "reference"',
          );
        } else if (
          Object.hasOwn(properties, "frameReferences") &&
          (key === "firstFrame" ||
            key === "lastFrame" ||
            key === "inputMediaUrl")
        ) {
          const role =
            key === "firstFrame"
              ? "first"
              : key === "lastFrame"
                ? "last"
                : "reference";
          hints.push(
            `Put the media URL in frameReferences with role: "${role}"`,
          );
        } else if (
          Object.hasOwn(properties, "frameReferences") &&
          (key === "imageUrls" ||
            key === "imageUrl" ||
            key === "images" ||
            key === "inputMediaUrls")
        ) {
          hints.push(
            'Put each media URL in frameReferences as { url, role } (for example role: "first" or "reference")',
          );
        } else if (key === "resolution") {
          hints.push("Omit resolution. Use aspectRatio to set the shape");
        } else if (
          key === "nsfw" &&
          ["model", "prompt", "inputMediaUrl"].every((fieldName) =>
            Object.hasOwn(properties, fieldName),
          )
        ) {
          hints.push(
            "Omit nsfw. The selected image model and the user's consent determine the content controls",
          );
        } else if (
          key === "maxLength" &&
          ["model", "prompt", "inputMediaUrl"].every((fieldName) =>
            Object.hasOwn(properties, fieldName),
          )
        ) {
          hints.push(
            "Omit maxLength. Image generation takes prompt and optional model, aspectRatio, and inputMediaUrl",
          );
        } else if (key === "style" && Object.hasOwn(properties, "prompt")) {
          hints.push("Describe the style in prompt");
        } else if (
          key === "tryAgain" &&
          Object.hasOwn(properties, "inputMediaUrl") &&
          Object.hasOwn(properties, "prompt")
        ) {
          hints.push(
            "Omit tryAgain. A generate_image call submits the prompt as a new request",
          );
        } else if (
          key === "outputFormat" &&
          Object.hasOwn(properties, "inputMediaUrl")
        ) {
          hints.push(
            "Omit outputFormat. Use the generated image URL returned by the tool",
          );
        } else if (
          key === "outputAspectRatio" &&
          Object.hasOwn(properties, "aspectRatio")
        ) {
          hints.push(
            "Omit outputAspectRatio. Use aspectRatio to set the output shape; outputAspectRatio is returned in the result",
          );
        }
      }
      return [];
    }
    return nested
      ? unknownToolFields(nested, entry, `${path}.${key}`, callbackModes)
      : [];
  });
  if (unknown.length === 0) {
    return nestedIssues;
  }
  const label = unknown.length === 1 ? "Unknown key" : "Unknown keys";
  if (
    properties &&
    ["query", "modelType", "contentLevel", "intelligence"].every((field) =>
      Object.hasOwn(properties, field),
    ) &&
    ["'toolName'", "'category'", "'filter'"].some((key) =>
      unknown.includes(key),
    )
  ) {
    hints.push(
      `Put only model filters in ${MODEL_LIST_ALIAS} input: query for search text, modelType for the kind of model, inputType for what it must take as input, contentLevel for its content policy, and intelligence for its capability tier. When using ${EXECUTE_TOOL_ALIAS}, put toolName beside input`,
    );
  }
  const missing = (schema.required ?? []).filter(
    (field) => !Object.hasOwn(value, field),
  );
  const extraEnvelope = ["input", "arguments"].find(
    (field) => unknown.includes(`'${field}'`) && isRecord(value[field]),
  );
  if (
    hints.length === 0 &&
    extraEnvelope &&
    (path === "arguments" || path === "input")
  ) {
    hints.push(
      path === "arguments"
        ? `Send this tool's fields at the top level and remove the extra ${extraEnvelope} object`
        : `Put this tool's fields directly inside the outer input object and remove the extra ${extraEnvelope} object`,
    );
  }
  return [
    `${label} ${unknown.join(", ")} in ${path}. Expected ${summarizeObject(schema, 3, { compactEnums: true })}${missing.length ? `. Include the required fields ${missing.join(", ")}` : ""}${hints.map((hint) => `. ${hint}`).join("")}`,
    ...nestedIssues,
  ];
}

/** The SDK uses the returned value for both the stored call and subsequent prompts. */
export function rawToolArgumentSchema(
  schema: JSONSchema7,
  validator: z.ZodType,
  normalize?: (args: Record<string, WidgetData>) => Record<string, WidgetData>,
): z.ZodRecord<z.ZodString, typeof WidgetDataSchema> {
  const callbackModes = toolCallbackModes(schema);
  const isDispatcher =
    Object.hasOwn(schema.properties ?? {}, "toolName") &&
    Object.hasOwn(schema.properties ?? {}, "input") &&
    normalize !== undefined;
  return z
    .record(z.string(), WidgetDataSchema, {
      error: () =>
        isDispatcher
          ? EXECUTE_TOOL_ENVELOPE_HINT
          : `Expected a JSON object matching ${toolSchemaSummary(schema, { showTextBounds: true })}`,
    })
    .superRefine((raw, ctx) => {
      const args = normalize?.(raw) ?? raw;
      if (isDispatcher && Object.keys(args).length === 0) {
        ctx.addIssue({
          code: "custom",
          message: `The call had no arguments. ${EXECUTE_TOOL_ENVELOPE_HINT}`,
        });
        return;
      }
      const input = args["input"];
      const target = args["toolName"];
      if (isDispatcher && isRecord(input)) {
        const outerFields = Object.keys(args).filter(
          (field) =>
            !Object.hasOwn(schema.properties ?? {}, field) &&
            !["instanceId", "callbackMode"].includes(field) &&
            Object.hasOwn(input, field),
        );
        if (outerFields.length > 0) {
          ctx.addIssue({
            code: "custom",
            path: ["input"],
            message:
              "The call supplied a target field both at the top level and inside input. Send each target field once, inside input, with the intended value.",
          });
          return;
        }
      }
      for (const message of unknownToolFields(
        schema,
        args,
        "arguments",
        callbackModes,
      )) {
        ctx.addIssue({ code: "custom", message });
      }
      const modeField = schema.properties?.callbackMode;
      const offeredModes =
        modeField && typeof modeField !== "boolean"
          ? modeField.enum
          : undefined;
      const rejectedCallbackMode =
        args["callbackMode"] !== undefined &&
        // Valid everywhere, offered only where a turn may end on it (tools-loader.ts).
        args["callbackMode"] !== CallbackMode.END_LOOP &&
        offeredModes?.every((mode) => mode !== args["callbackMode"]) === true;
      if (rejectedCallbackMode && offeredModes) {
        ctx.addIssue({
          code: "custom",
          path: ["callbackMode"],
          message: `${INVALID_CALLBACK_MODE_HINT} (${offeredModes.map((mode) => (typeof mode === "string" ? mode : JSON.stringify(mode))).join(", ")})${normalize ? ", or omit callbackMode to use the default" : ""}.`,
        });
      }
      // Dispatch controls must be visible to the loop as well as the executor.
      // Otherwise an inner endLoop can be hoisted after the loop has read wait.
      if (
        normalize &&
        typeof target === "string" &&
        target !== EXECUTE_TOOL_ALIAS &&
        !target.endsWith(`__${EXECUTE_TOOL_ALIAS}`) &&
        isRecord(input) &&
        Object.hasOwn(input, "callbackMode")
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["input", "callbackMode"],
          message: `Misplaced callbackMode in input. ${
            callbackModes.length > 0
              ? `Set it at the top level: ${callbackModes.join("|")}.`
              : "Omit callbackMode for this call."
          } Expected ${toolSchemaSummary(schema, { showTextBounds: true })}`,
        });
      }
      const parsed = validator.safeParse(args);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          // The offered modes may be narrower than the endpoint's full enum.
          // Report only the list this caller can actually use.
          if (rejectedCallbackMode && issue.path[0] === "callbackMode") {
            continue;
          }
          let hint = "";
          if (normalize && issue.path[0] === "toolName") {
            hint =
              isRecord(input) && Object.hasOwn(input, "url")
                ? ' Keep url inside input and put the exact tool name from the catalog in the outer toolName. Send them in one call: {"toolName":"catalog-name","input":{"url":"<exact page URL>"}}.'
                : ` ${EXECUTE_TOOL_ENVELOPE_HINT}`;
          } else if (normalize && issue.path[0] === "input") {
            hint =
              (target === RUN_CODE_ALIAS || target === RUN_CODE_KEBAB_ALIAS) &&
              typeof input === "string"
                ? ` Send input as a JSON object and put the complete Python script in its code string. Escape quotes and line breaks inside code. Example: ${runCodeInputExample(target)}.`
                : target === CORTEX_WRITE_ALIAS && typeof input === "string"
                  ? ` Send input as a JSON object with path and content. Escape quotes and line breaks inside content. Example: ${cortexWriteInputExample(true)}. If you only need to change part of an existing file, use cortex-edit.`
                  : target === CORTEX_EDIT_ALIAS && typeof input === "string"
                    ? ` Supply a JSON object directly in input. Use ${cortexEditInputExample(true)} with the exact path and old text.`
                    : target === EXECUTE_TOOL_ALIAS && typeof input === "string"
                      ? " Send the actual target's exact name as toolName. Put the target's fields in input as a JSON object. If a field holds long text, quote that field's value."
                      : typeof input === "string" &&
                          (typeof target !== "string" || target.trim() === "")
                        ? " If the intended tool has a native schema, call it directly with its fields. Otherwise, set toolName to the exact catalog name and pass its fields as a JSON object in input, without encoding the object as a string."
                        : " Use a JSON object for input. Put text inside the named field from the target tool schema. Use {} for a tool with no arguments.";
          }
          // glm-5.3 sent cortex-edit { path: "", replace: "", newContent }
          // (prod 2026-12-19 i_0nudgS) and read "Too small: expected string
          // to have >=1 characters": name the empty field instead.
          const field = issue.path.at(-1);
          const blank =
            issue.code === "too_small" &&
            issue.origin === "string" &&
            typeof field === "string" &&
            blankAt(args, issue.path);
          // glm-5.3 sent cortex-edit { path, replace } (prod 5QnET1bp).
          if (
            !hint &&
            field === "find" &&
            typeof args["replace"] === "string" &&
            args["find"] === undefined &&
            schema.properties &&
            Object.hasOwn(schema.properties, "replaceAll")
          ) {
            hint = ` ${CORTEX_EDIT_FIND_HINT}`;
          }
          // glm-5.3 sent cortex-read { path, maxLines: 0 } (prod 2026-12-23
          // 3ve3X3yWmGZx6KkF) expecting 0 to mean "whole file".
          if (
            !hint &&
            issue.code === "too_small" &&
            issue.origin === "number" &&
            field === "maxLines" &&
            schema.properties &&
            Object.hasOwn(schema.properties, "maxLines") &&
            Object.hasOwn(schema.properties, "path")
          ) {
            hint =
              " Omit maxLines to read the whole file, or set maxLines to at least 1.";
          }
          ctx.addIssue({
            code: "custom",
            path: issue.path,
            message: `${blank ? `${field} is empty. Send the ${field} itself` : issue.message}. Expected ${toolSchemaSummary(schema, { showTextBounds: true })}${hint}`,
          });
        }
      }
    });
}

/** The value at `path` is a string with no visible characters. */
function blankAt(
  args: Record<string, WidgetData>,
  path: readonly PropertyKey[],
): boolean {
  let value: WidgetData = args;
  for (const key of path) {
    if (Array.isArray(value) && typeof key === "number") {
      value = value[key];
    } else if (isRecord(value) && typeof key === "string") {
      value = Object.hasOwn(value, key) ? value[key] : undefined;
    } else {
      return false;
    }
  }
  return typeof value === "string" && value.trim() === "";
}

/** Only catalog identifiers can appear verbatim in argument telemetry. */
const UNRECOGNIZED_TOOL_NAME = "[unrecognized]";

export function loggedToolName(name: string): string {
  const local = name.includes("__") ? name.slice(name.indexOf("__") + 2) : name;
  return getFullPath(local) ? local : UNRECOGNIZED_TOOL_NAME;
}

const secretField =
  /pass(word)?|secret|token|credential|auth|cookie|api.?key|private.?key|pin|code/i;

/** Some refinements interpolate the rejected value into their diagnostics. */
export function safeToolIssues(
  message: string,
  raw: WidgetData,
  key = "",
): string {
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      message = safeToolIssues(message, entry, key);
    }
  } else if (isRecord(raw)) {
    for (const [field, entry] of Object.entries(raw)) {
      if (loggedFieldName(field) !== field) {
        message = message.replaceAll(field, loggedFieldName(field));
      }
      message = safeToolIssues(
        message,
        entry,
        secretField.test(key) ? key : field,
      );
    }
  } else if (
    typeof raw === "string" &&
    raw.length > 0 &&
    toolArgsForLog(raw, key) !== raw
  ) {
    message = message.replaceAll(raw, "[redacted]");
  } else if (typeof raw === "number" && secretField.test(key)) {
    message = message.replaceAll(String(raw), "[redacted]");
  }
  return message;
}

/** Free text (including malformed JSON, shell input and credentials) is private. */
export function toolArgsForLog(value: WidgetData, key = ""): WidgetData {
  if (secretField.test(key)) {
    return "[redacted]";
  }
  if (key === "toolName" && typeof value === "string") {
    return loggedToolName(value);
  }
  if (Array.isArray(value)) {
    return value.map((entry) => toolArgsForLog(entry));
  }
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([name, entry]) => [
        loggedFieldName(name),
        toolArgsForLog(entry, name),
      ]),
    );
  }
  if (
    typeof value === "string" &&
    !(
      key === "callbackMode" &&
      Object.values(CallbackMode).some((mode) => mode === value)
    )
  ) {
    return "[redacted]";
  }
  return value;
}

/**
 * Enum fields whose values are translation keys (`enums.provider.MOJEEK`)
 * take the key's last segment, case ignored: glm-5.3 sent web-search
 * { provider: "<name>" } and read "Invalid option: expected one of
 * enums.provider.AUTO|..." (prod 2026-12-20 n8uVLo2C). Only an exact
 * one-option match is renamed; anything else stays for validation.
 */
export function matchEnumKeyValues(
  properties: JSONSchema7["properties"],
  args: Record<string, WidgetData>,
): Record<string, WidgetData> {
  let out: Record<string, WidgetData> | undefined;
  for (const [key, value] of Object.entries(args)) {
    const field = properties?.[key];
    if (typeof value !== "string" || typeof field !== "object" || !field.enum) {
      continue;
    }
    const options = field.enum.filter(
      (option): option is string =>
        typeof option === "string" && option.startsWith("enums."),
    );
    if (options.length === 0 || options.includes(value)) {
      continue;
    }
    const wanted = value.trim().toLowerCase();
    const matches = options.filter(
      (option) => option.split(".").at(-1)?.toLowerCase() === wanted,
    );
    if (matches.length === 1) {
      out = { ...(out ?? args), [key]: matches[0] };
    }
  }
  return out ?? args;
}
