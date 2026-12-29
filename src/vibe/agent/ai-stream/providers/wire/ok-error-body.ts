/**
 * A 2xx response that carries an error, not a completion.
 *
 * Some OpenAI-compatible providers (FreedomGPT: invalid or missing key,
 * "Login required" / "Please sign in again to continue") answer HTTP 200 with
 * a JSON error body. The AI SDK reads that as an empty completion, so the turn
 * ended without output and the Refusal Index stored it as a content-filter
 * refusal (Liberty: 64 of 64 "refused"). A JSON 2xx body without `choices`
 * that names an error is a provider failure: it becomes a 502 with the same
 * body, so the normal HTTP-error path logs it (provider + model) and the turn
 * fails instead of producing output.
 */

import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";

const ERROR_TEXT_PATTERN =
  /login required|sign in again|unauthori[sz]ed|invalid (api )?key|api key|authentication|not authenticated|forbidden/i;

function isJsonObject(
  value: JsonValue | undefined,
): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True when a parsed 2xx JSON body is an error payload, not a completion. */
export function isErrorBodyOfOkResponse(body: JsonValue): boolean {
  if (!isJsonObject(body) || Array.isArray(body["choices"])) {
    return false;
  }
  if (body["error"] !== undefined && body["error"] !== null) {
    return true;
  }
  return ["message", "detail", "msg"].some((key) => {
    const text = body[key];
    return typeof text === "string" && ERROR_TEXT_PATTERN.test(text);
  });
}

/**
 * Pass a response through, or replace a 2xx JSON error body with a 502
 * carrying the same body. SSE and non-JSON responses pass untouched.
 */
export async function failOkErrorBody(response: Response): Promise<Response> {
  if (!response.ok || !response.body) {
    return response;
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("json")) {
    return response;
  }
  const text = await response.text();
  let parsed: JsonValue | null = null;
  try {
    parsed = parseJsonData(text);
  } catch {
    parsed = null;
  }
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  if (parsed !== null && isErrorBodyOfOkResponse(parsed)) {
    return new Response(text, {
      status: 502,
      statusText: "Provider returned an error body with HTTP 200",
      headers,
    });
  }
  return new Response(text, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
