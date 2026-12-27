/**
 * Reads whose request holds what a person typed or who they are.
 *
 * An address is stored where a body is not: browser history, the Referer,
 * proxies, crash reports. A GET endpoint therefore sends its request data in
 * the body as soon as one value is not a plain switch, number, date, id or
 * enum option. The endpoint stays a GET everywhere else (caching, hooks, CSRF,
 * retries); only the HTTP request is a POST that names its real method.
 */

import { z } from "zod";

/** Marks a POST that carries a GET endpoint's request data in its body. */
export const READ_IN_BODY_HEADER = "x-http-method-override";
export const READ_IN_BODY_CONTENT_TYPE = "application/x-www-form-urlencoded";
/**
 * Every answer says that this server takes such reads. A client that talks to
 * another installation (the native app) cannot know its version otherwise.
 */
export const TAKES_READ_IN_BODY_HEADER = "x-takes-read-in-body";

let announced = false;

/** Call with every answer of the server this client was built for. */
export function noteReadInBodySupport(headers: Headers): void {
  announced ||= headers.get(TAKES_READ_IN_BODY_HEADER) === "1";
}

/** False until the server said so: an older one refuses or misreads the POST. */
export function serverTakesReadInBody(): boolean {
  return announced;
}

/**
 * The POST names the read it carries; any other POST to a read is refused. Our
 * writes send JSON or multipart, so the header alone changes nothing for them.
 */
export function isReadInBody(headers: Headers): boolean {
  return (
    headers.get(READ_IN_BODY_HEADER) === "GET" &&
    (headers.get("content-type") ?? "").startsWith(READ_IN_BODY_CONTENT_TYPE)
  );
}

const PLAIN_VALUE =
  /^(?:true|false|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|\d{4}-\d{2}-\d{2}(?:T[\d:.]+(?:Z|[+-]\d{2}:\d{2})?)?)$/i;

/** Every schema a request path can end in; empty when it is not declared. */
function leafSchemas(
  schema: z.core.$ZodType | undefined,
  parts: readonly string[],
): z.core.$ZodType[] {
  if (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault ||
    schema instanceof z.ZodPrefault ||
    schema instanceof z.ZodCatch ||
    schema instanceof z.ZodReadonly
  ) {
    return leafSchemas(schema.unwrap(), parts);
  }
  if (schema instanceof z.ZodPipe) {
    return leafSchemas(schema.out, parts);
  }
  if (schema instanceof z.ZodUnion) {
    return schema.options.flatMap((option) => leafSchemas(option, parts));
  }
  const [part, ...rest] = parts;
  if (part === undefined) {
    return schema ? [schema] : [];
  }
  if (schema instanceof z.ZodObject) {
    return Object.hasOwn(schema.shape, part)
      ? leafSchemas(schema.shape[part], rest)
      : [];
  }
  if (schema instanceof z.ZodArray && /^\d+$/.test(part)) {
    return leafSchemas(schema.element, rest);
  }
  return [];
}

function isPlainSchema(schema: z.core.$ZodType): boolean {
  return (
    schema instanceof z.ZodNumber ||
    schema instanceof z.ZodBoolean ||
    schema instanceof z.ZodEnum ||
    schema instanceof z.ZodLiteral ||
    schema instanceof z.ZodDate ||
    schema instanceof z.ZodUUID ||
    schema instanceof z.ZodGUID ||
    schema instanceof z.ZodISODate ||
    schema instanceof z.ZodISODateTime
  );
}

/** True when a read with this query must travel in a body. */
export function readsInBody(
  requestSchema: z.ZodType,
  query: URLSearchParams,
): boolean {
  return [...query].some(([key, value]) => {
    if (value === "" || PLAIN_VALUE.test(value)) {
      return false;
    }
    const leaves = leafSchemas(
      requestSchema,
      key.replace(/\[(\d+)\]/g, ".$1").split("."),
    );
    return leaves.length === 0 || !leaves.every(isPlainSchema);
  });
}
