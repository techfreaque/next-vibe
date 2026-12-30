/**
 * Next.js Request Parser
 * Extracts raw data from Next.js requests WITHOUT validation
 * Validation is handled by genericHandler
 */

import "server-only";

import type { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import {
  describeHttpCaller,
  foreignScriptRejectionOutcome,
  type HttpCaller,
  mayBeOwnClient,
} from "../../logger/http-refusal";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import {
  httpCallerForLogger,
  httpRefusalForLogger,
  setHttpRequestBodyEvidence,
} from "../../logger/security-event";
import type { EndpointLogger } from "../../logger/types";
import { isStringQueryField } from "../definition/common.schema";
import { type JsonValue, parseJsonData } from "../utils/json";
import { sanitizeTelemetryUrl } from "../utils/telemetry-url";
import { readBoundedRequestBody } from "./body-limit";
import { MULTIPART_FILE_TYPES_FIELD } from "./multipart";
import { describeRequestForLog } from "./next-response";

interface ParsedObject {
  [key: string]: JsonValue;
}

function isMergedObject(value: MergedValue | undefined): value is MergedObject {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof File)
  );
}

/**
 * A guest request that claims to come from our page without the build header
 * or document receipt our pages send. With a complete body that is no JSON it
 * is a script's: every client of ours writes its body with JSON.stringify
 * (prod RxHHmGwbg-y6G_ks 2026-12-30: 20 consent posts in 28 minutes).
 */
function isHandWrittenPageRequest(caller: HttpCaller): boolean {
  const context = caller.requestContext;
  return (
    context?.origin === "app" &&
    context.nativeClient !== true &&
    context.apiCredentialPresent !== true &&
    !context.electronUserAgent &&
    !mayBeOwnClient(caller)
  );
}

/**
 * Path segments that reach a prototype instead of a data property.
 * `?__proto__[x]=1` used to walk `current = current["__proto__"]` (inherited,
 * so `in` said yes) and write onto Object.prototype of the whole process:
 * every Next.js loader-tree walk (`for...in` over parallelRoutes) then hit the
 * inherited key and every page 500ed until restart (prod outage 2026-11-29).
 */
const UNSAFE_KEY_SEGMENTS: ReadonlySet<string> = new Set([
  "__proto__",
  "prototype",
  "constructor",
]);

/** True when any dot/bracket segment of a request key is a prototype hop. */
function hasUnsafeKeySegment(key: string): boolean {
  return key
    .split(/[.[\]]/)
    .some((segment) => UNSAFE_KEY_SEGMENTS.has(segment));
}

/**
 * Re-parent every plain object of parsed request data onto a null prototype,
 * in place. Zod reads each schema key with `input[key]`, so on a normal object
 * a polluted Object.prototype would fill every MISSING optional field of every
 * request (mass assignment across all users). With no prototype, a missing key
 * stays missing. Files and other class instances are left alone. Iterative, so
 * deeply nested JSON cannot overflow the stack.
 */
function detachPrototypes(root: MergedValue): void {
  const pending: MergedValue[] = [root];
  while (pending.length > 0) {
    const value = pending.pop();
    if (typeof value !== "object" || value === null) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        pending.push(item);
      }
      continue;
    }
    if (Object.getPrototypeOf(value) !== Object.prototype) {
      continue;
    }
    Object.setPrototypeOf(value, null);
    for (const child of Object.values(value)) {
      pending.push(child);
    }
  }
}

/**
 * Try to parse a value as JSON or coerce to appropriate type
 * Handles JSON objects/arrays, booleans, and numbers
 */
function tryParseValue(
  value: string,
  onUnsafeKey?: (key: string) => void,
): JsonValue {
  // Check if value looks like JSON (starts with { or [)
  if (
    (value.startsWith("{") && value.endsWith("}")) ||
    (value.startsWith("[") && value.endsWith("]"))
  ) {
    try {
      return parseJsonData(value, onUnsafeKey);
    } catch {
      // If parsing fails, return original string
      return value;
    }
  }

  // Coerce boolean strings
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }

  // Coerce numeric strings (integers and floats)
  if (/^-?\d+$/.test(value)) {
    const parsed = parseInt(value, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  if (/^-?\d+\.\d+$/.test(value)) {
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }

  return value;
}

/**
 * Parse search params and convert dot notation to nested objects
 * Also handles JSON-stringified values for complex nested objects
 * Also handles bracket notation for arrays: status[0]=a&status[1]=b => { status: ["a", "b"] }
 * and for rows: lines[0].id=7&lines[0].count=2 => { lines: [{ id: 7, count: 2 }] }
 * Example: ?user.name=John&user.age=30 => { user: { name: "John", age: "30" } }
 * Example: ?filters={"status":"active"} => { filters: { status: "active" } }
 */
export function parseSearchParams(
  searchParams: URLSearchParams,
  requestSchema?: z.ZodType,
  onUnsafeKey?: (key: string) => void,
): ParsedObject {
  const result: ParsedObject = {};

  for (const [rawKey, value] of searchParams.entries()) {
    // Object bracket notation (qs / PHP style, what most HTTP clients emit):
    // paginationInfo[page]=1 => paginationInfo.page=1. Numeric brackets stay
    // array indexes. Without this a hand-written API call got "paginationInfo:
    // expected object" with the value sitting right there (prod 2026-11-14).
    const key = rawKey.replace(/\[([^\]\d][^\]]*)\]/g, ".$1");
    if (hasUnsafeKeySegment(key)) {
      onUnsafeKey?.(rawKey);
      continue;
    }
    const parsedValue = isStringQueryField(requestSchema, key)
      ? value
      : tryParseValue(value, onUnsafeKey);
    setRequestField(result, requestFieldPath(key), parsedValue);
  }

  detachPrototypes(result);
  return result;
}

interface FormDataLike {
  entries(): IterableIterator<[string, string | File]>;
  get(name: string): string | File | null;
}

const formDataLikeSchema = z.custom<FormDataLike>(
  (val) =>
    typeof val === "object" &&
    val !== null &&
    "entries" in val &&
    typeof val.entries === "function" &&
    "get" in val &&
    typeof val.get === "function",
);

function restoreIndexedFilePartName(
  key: string,
  placeholders: MergedObject,
): string {
  const match = /^([A-Za-z][\w-]*)%5[Bb](0|[1-9]\d*)%5[Dd]$/u.exec(key);
  const field = match?.[1];
  const index = match?.[2];
  if (
    !field ||
    index === undefined ||
    hasUnsafeKeySegment(field) ||
    !Object.hasOwn(placeholders, field)
  ) {
    return key;
  }
  const slots = placeholders[field];
  return Array.isArray(slots) &&
    Object.hasOwn(slots, index) &&
    slots[Number(index)] === null
    ? `${field}[${index}]`
    : key;
}

/**
 * Parse FormData and convert dot notation to nested objects
 * Example: fileUpload.file => { fileUpload: { file: File } }
 * Handles multiple values with same key as arrays (e.g., multiple attachments)
 */
function parseFormData(
  formData: FormDataLike,
  onUnsafeKey?: (key: string) => void,
  filePlaceholders?: MergedObject,
): MergedObject {
  const result: MergedObject = {};

  // First pass: collect all values for each key. `key[]` (the array
  // convention OpenAI's SDKs and most form libraries use, e.g. `image[]`)
  // collects under `key`; file uploads under it always become an array.
  const keyValues: Map<string, Array<string | File>> = new Map();
  const bracketArrayKeys = new Set<string>();
  const rawFileTypes = filePlaceholders
    ? formData.get(MULTIPART_FILE_TYPES_FIELD)
    : null;
  const fileTypes = z
    .array(z.tuple([z.string(), z.string().regex(/^[\x20-\x7e]{1,256}$/)]))
    .safeParse(
      typeof rawFileTypes === "string" ? tryParseValue(rawFileTypes) : [],
    );
  const declaredTypes = new Map(fileTypes.data ?? []);
  for (const [rawKey, rawValue] of formData.entries()) {
    if (
      filePlaceholders &&
      rawKey === MULTIPART_FILE_TYPES_FIELD &&
      typeof rawValue === "string"
    ) {
      continue;
    }
    // Some mobile multipart requests escape indexed file part names. Only
    // restore an index when the mixed JSON contains its file placeholder.
    const partName =
      rawValue instanceof File && filePlaceholders
        ? restoreIndexedFilePartName(rawKey, filePlaceholders)
        : rawKey;
    const key = partName.endsWith("[]") ? partName.slice(0, -2) : partName;
    if (hasUnsafeKeySegment(key)) {
      onUnsafeKey?.(rawKey);
      continue;
    }
    if (key !== partName) {
      bracketArrayKeys.add(key);
    }
    if (!keyValues.has(key)) {
      keyValues.set(key, []);
    }
    // Bun can leave File.type empty even when the multipart part declares it.
    // These are also client-supplied types. Endpoint validation still decides
    // what it accepts.
    const declaredType = declaredTypes.get(partName);
    const value =
      rawValue instanceof File && !rawValue.type && declaredType
        ? new File([rawValue], rawValue.name, {
            lastModified: rawValue.lastModified,
            type: declaredType,
          })
        : rawValue;
    keyValues.get(key)!.push(value);
  }

  // Second pass: process values
  for (const [key, values] of keyValues.entries()) {
    // Determine if this should be an array or single value
    // Keep as array only if all values are Files (to satisfy type system)
    const allFiles = values.every((v) => v instanceof File);

    let value: string | File | File[];
    if (
      key === "attachments" ||
      (allFiles && (values.length > 1 || bracketArrayKeys.has(key)))
    ) {
      value = values.filter((v): v is File => v instanceof File);
    } else {
      value = values[0];
    }

    const path = requestFieldPath(key);
    if (path.some((part) => typeof part === "number")) {
      setRequestField(
        result,
        path,
        typeof value === "string" ? tryParseValue(value, onUnsafeKey) : value,
      );
    } else {
      setRequestField(result, path, value);
    }
  }

  return result;
}

/**
 * `lines[0].tax.rate` as steps: names and array indexes. An index has at most
 * four digits, so a short address cannot ask for an array of a billion slots.
 */
function requestFieldPath(key: string): (string | number)[] {
  return key.split(".").flatMap((segment): (string | number)[] => {
    const indexed = /^([^[]*)((?:\[\d{1,4}\])+)$/.exec(segment);
    return indexed
      ? [indexed[1], ...indexed[2].slice(1, -1).split("][").map(Number)]
      : [segment];
  });
}

/** Bracket indexes create arrays. A dotted index can also update an existing array. */
function setRequestField(
  target: MergedObject,
  parts: (string | number)[],
  value: MergedValue,
): void {
  let current: MergedObject | MergedValue[] = target;
  for (const [i, part] of parts.entries()) {
    if (part === "") {
      continue;
    }
    // A named property of an array is not a request field.
    if (
      Array.isArray(current) &&
      typeof part === "string" &&
      !/^(?:0|[1-9]\d*)$/.test(part)
    ) {
      return;
    }
    const next = parts[i + 1];
    if (next === undefined) {
      Reflect.set(current, part, value);
      return;
    }
    const existing: MergedValue | undefined = Object.hasOwn(current, part)
      ? Array.isArray(current)
        ? current[Number(part)]
        : current[part]
      : undefined;
    if (
      Array.isArray(existing) ||
      (typeof next !== "number" && isMergedObject(existing))
    ) {
      current = existing;
    } else {
      const child: MergedObject | MergedValue[] =
        typeof next === "number" ? [] : {};
      Reflect.set(current, part, child);
      current = child;
    }
  }
}

/**
 * Parsed request values can also include multipart file uploads.
 */
type MergedValue =
  | string
  | number
  | boolean
  | null
  | File
  | MergedObject
  | MergedValue[];
interface MergedObject {
  [key: string]: MergedValue;
}

/**
 * Deep merge two objects, with source values overwriting target values
 * Used to merge file fields into JSON data
 */
function deepMerge(target: MergedObject, source: MergedObject): MergedObject {
  const result: MergedObject = { ...target };

  for (const key of Object.keys(source)) {
    // An own "__proto__" key (JSON.parse keeps it) would swap the prototype.
    if (key === "__proto__") {
      continue;
    }
    const sourceValue = source[key];
    const targetValue = Object.hasOwn(result, key) ? result[key] : undefined;

    if (isMergedObject(sourceValue) && isMergedObject(targetValue)) {
      // Recursively merge nested objects
      result[key] = deepMerge(targetValue, sourceValue);
    } else if (
      Array.isArray(sourceValue) &&
      Array.isArray(targetValue) &&
      sourceValue.some((value) => value instanceof File) &&
      sourceValue.every(
        (value, index) => value instanceof File && targetValue[index] === null,
      )
    ) {
      // Fill indexed file placeholders while preserving JSON siblings.
      result[key] = targetValue.map((value, index) =>
        Object.hasOwn(sourceValue, index) ? sourceValue[index] : value,
      );
    } else {
      // Overwrite with source value
      result[key] = sourceValue;
    }
  }

  return result;
}

const FORM_PAIR_BODY = /^\s*[A-Za-z][\w.\-%+]*=/;

export const MALFORMED_REQUEST_BODY = Symbol("malformed-request-body");

/**
 * A body that grew past MAX_REQUEST_BODY_BYTES while it was read. The
 * Content-Length pre-check in next-handler cannot see chunked bodies, so the
 * parser counts the bytes itself and stops reading at the limit.
 */
export class RequestBodyTooLarge {
  constructor(readonly receivedBytes: number) {}
}

function classifyJsonSyntax(message: string): string {
  if (
    /^(?:JSON Parse error: )?(?:Unexpected (?:end|EOF)|End of (?:JSON )?input)/i.test(
      message,
    )
  ) {
    return "premature-end";
  }
  if (
    /^(?:Unexpected non-whitespace character after JSON|Trailing (?:characters|content))/i.test(
      message,
    )
  ) {
    return "trailing-content";
  }
  if (
    /^(?:JSON Parse error: )?(?:Unterminated string|Invalid escape character|Bad (?:Unicode |escaped |control )character)/i.test(
      message,
    )
  ) {
    return "invalid-string";
  }
  if (
    /^(?:JSON Parse error: )?(?:Property name must be a string literal|Expected (?:double-quoted )?property name)/i.test(
      message,
    )
  ) {
    return "invalid-property-name";
  }
  if (
    /^(?:JSON Parse error: )?(?:Unexpected comma|Expected ':' before value)/i.test(
      message,
    )
  ) {
    return "invalid-delimiter";
  }
  return "syntax";
}

/**
 * Extract request body from Next.js request
 * Handles both JSON and multipart/form-data
 * Also handles mixed FormData with JSON "data" field plus file fields
 * Returns raw parsed data without validation
 */
export async function parseRequestBody(
  request: NextRequest,
  logger: EndpointLogger,
  onUnsafeKey?: (key: string) => void,
  beforeRejectionLog?: () => Promise<void>,
): Promise<
  JsonValue | MergedObject | typeof MALFORMED_REQUEST_BODY | RequestBodyTooLarge
> {
  let bodyStage = "read-body";
  const requestBody = request.body;
  let receivedBytes: number | null = null;
  let receivedCharacters: number | null = null;
  let jsonSource: string | null = null;
  const contentType = request.headers.get("content-type") ?? "";
  const contentTypeFamily = contentType.includes("multipart/form-data")
    ? "multipart"
    : contentType.includes("application/x-www-form-urlencoded")
      ? "urlencoded"
      : contentType.includes("application/json")
        ? "json"
        : contentType
          ? "other"
          : "none";
  const announcedLength = request.headers.get("content-length");
  const announcedBytes =
    announcedLength === null ? null : Number(announcedLength);
  const contentLength =
    announcedBytes !== null &&
    Number.isSafeInteger(announcedBytes) &&
    announcedBytes >= 0
      ? announcedBytes
      : null;
  const recordBody = (
    parsedShape: Parameters<
      typeof setHttpRequestBodyEvidence
    >[1]["parsedShape"],
  ): void => {
    setHttpRequestBodyEvidence(logger, {
      contentTypeFamily,
      contentLength,
      bodyStreamPresent: requestBody !== null,
      receivedBytes,
      receivedCharacters,
      parsedShape,
    });
  };
  try {
    const bounded = await readBoundedRequestBody(requestBody);
    if (bounded.tooLarge) {
      return new RequestBodyTooLarge(bounded.receivedBytes);
    }
    const bodyBytes = bounded.bytes;
    receivedBytes = bodyBytes.byteLength;
    if (receivedBytes === 0 && contentLength !== null && contentLength > 0) {
      await beforeRejectionLog?.();
      logger.error("Request body empty despite Content-Length", {
        ...httpRefusalForLogger(logger, "empty-declared-request-body"),
        httpCaller: httpCallerForLogger(logger) ?? describeHttpCaller(request),
        occurrenceEvidence: {
          bodyStage,
          contentTypeFamily,
          contentLength,
          receivedBytes,
        },
        contentLength,
        receivedBytes,
        contentTypeFamily,
        bodyStage,
        pathname: sanitizeTelemetryUrl(request.nextUrl.pathname),
      });
      return MALFORMED_REQUEST_BODY;
    }
    // Handle multipart/form-data (file uploads)
    if (contentTypeFamily === "multipart") {
      bodyStage = "decode-multipart";
      const formData = formDataLikeSchema.parse(
        await new Response(bodyBytes, {
          headers: { "content-type": contentType },
        }).formData(),
      );

      // Check if there's a "data" field with JSON (mixed FormData + JSON pattern)
      const rawDataField = formData.get("data");
      const dataField = typeof rawDataField === "string" ? rawDataField : null;
      if (dataField) {
        bodyStage = "decode-multipart-json";
        receivedCharacters = dataField.length;
        jsonSource = dataField;
        const parsedJson = parseJsonData(dataField, onUnsafeKey);
        const jsonData = isMergedObject(parsedJson) ? parsedJson : {};

        bodyStage = "merge-multipart";
        const fileFields = parseFormData(formData, onUnsafeKey, jsonData);
        delete fileFields["data"];
        const merged = deepMerge(jsonData, fileFields);

        detachPrototypes(merged);
        recordBody("record");
        logger.debug("Parsed mixed FormData + JSON request", {
          jsonFieldCount: Object.keys(jsonData).length,
          multipartFieldCount: Object.keys(fileFields).length,
          mergedFieldCount: Object.keys(merged).length,
        });

        return merged;
      }

      // Standard FormData parsing (dot notation only)
      const fields = parseFormData(formData, onUnsafeKey);
      detachPrototypes(fields);
      recordBody("record");
      return fields;
    }

    // Handle application/x-www-form-urlencoded (e.g. RFC 8058 one-click
    // unsubscribe POST: `List-Unsubscribe=One-Click`)
    // Some mail providers POST that body without the urlencoded content type
    // (prod ayJ7cVAu: a 26 character `List-Unsubscribe=One-Click` body under
    // another type got a 400 "malformed body"). A body that is clearly
    // `key=value` pairs and not JSON is read as a form whatever the header
    // says; JSON starts with `{`, `[`, a quote or a literal, never `name=`.
    const sniffedUrlEncoded =
      (contentTypeFamily === "other" || contentTypeFamily === "none") &&
      FORM_PAIR_BODY.test(new TextDecoder().decode(bodyBytes.subarray(0, 64)));
    if (contentTypeFamily === "urlencoded" || sniffedUrlEncoded) {
      bodyStage = "decode-urlencoded";
      const bodyText = new TextDecoder().decode(bodyBytes);
      receivedCharacters = bodyText.length;
      const params = new URLSearchParams(bodyText);
      const fields: Record<string, string> = {};
      for (const [key, value] of params.entries()) {
        if (key === "__proto__") {
          onUnsafeKey?.(key);
          continue;
        }
        fields[key] = value;
      }
      detachPrototypes(fields);
      recordBody(bodyText.length === 0 ? "empty" : "record");
      return fields;
    }

    // Handle JSON
    const bodyText = new TextDecoder().decode(bodyBytes);
    receivedCharacters = bodyText.length;

    // If body is empty or whitespace only, return empty object
    if (!bodyText || bodyText.trim() === "") {
      const empty = {};
      detachPrototypes(empty);
      recordBody("empty");
      return empty;
    }

    // Parse the JSON body
    bodyStage = "decode-json";
    jsonSource = bodyText;
    const body = parseJsonData(bodyText, onUnsafeKey);
    detachPrototypes(body);
    recordBody(
      body === null
        ? "null"
        : Array.isArray(body)
          ? "array"
          : typeof body === "object"
            ? "record"
            : "primitive",
    );
    return body;
  } catch (error) {
    // Decoder exceptions may include raw input, field names or filenames.
    const firstJsonCharacter = jsonSource?.trimStart()[0];
    const jsonFailure =
      (bodyStage === "decode-json" || bodyStage === "decode-multipart-json") &&
      error instanceof SyntaxError
        ? {
            inputShape:
              firstJsonCharacter === "{"
                ? "starts-with-object"
                : firstJsonCharacter === "["
                  ? "starts-with-array"
                  : firstJsonCharacter === "<"
                    ? "starts-with-markup"
                    : firstJsonCharacter === undefined
                      ? "blank"
                      : "other",
            parserReason: classifyJsonSyntax(error.message),
          }
        : undefined;
    await beforeRejectionLog?.();
    const caller = httpCallerForLogger(logger) ?? describeHttpCaller(request);
    const bodyArrivedWhole =
      receivedBytes !== null && receivedBytes === contentLength;
    const scriptOutcome =
      foreignScriptRejectionOutcome(caller) ??
      (jsonFailure !== undefined &&
      bodyArrivedWhole &&
      isHandWrittenPageRequest(caller)
        ? OperationalOutcome.BROWSER_IMPERSONATING_SCRIPT_REJECTED
        : null);
    const report = scriptOutcome
      ? logger.info.bind(logger, scriptOutcome)
      : logger.error.bind(logger, "[Request Parser] Malformed request body");
    report({
      ...httpRefusalForLogger(logger, "malformed-request-body"),
      httpCaller: caller,
      occurrenceEvidence: {
        bodyStage,
        contentTypeFamily,
        contentLength,
        receivedBytes,
        receivedCharacters,
        jsonInputShape: jsonFailure?.inputShape ?? null,
        jsonParserReason: jsonFailure?.parserReason ?? null,
        userAgentFamily: caller.userAgentFamily,
        authorizationPresent: caller.authorizationPresent,
        leadCookiePresent: caller.leadCookiePresent,
        pageBuildPresent: caller.reportedPageBuildId !== null,
        fetchSite: caller.requestContext?.fetchSite ?? null,
      },
      contentTypeFamily,
      bodyStage,
      status: 400,
      refusalDetail: {
        ...describeRequestForLog(request),
        contentLength,
        receivedBytes,
        receivedCharacters,
        jsonFailure,
      },
    });
    return MALFORMED_REQUEST_BODY;
  }
}
