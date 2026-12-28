/**
 * URL encoding for the web widget navigation stack.
 *
 * A stacked view lives in the page URL as
 *   ?view=<endpoint alias>&<urlPathParam>=<v>&<request field>=<v>
 * e.g. /en-US/user/settings?view=agent-chat-settings&section=automation
 *
 * Only small, whitelisted request data goes into the URL (primitives, short
 * strings, small string arrays, never secret-looking fields). Entries that do
 * not qualify still get a browser history entry, just without a URL of their
 * own (see `NavigationUrlSync`).
 */

import { z } from "zod";

import { endpointToUrlSegment } from "../../core/core-utils/path";
import type { NavigationStackEntry } from "../../core/definition/endpoint";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { getEndpointPageRoute } from "../_shared/endpoint-page-routes";
import {
  deserializeNavigationData,
  navigationField,
  serializeNavigationData,
} from "./use-url-nav-stack";

/** Search param carrying the active stacked endpoint. */
export const NAV_VIEW_PARAM = "view";

const MAX_URL_PARAMS = 10;
const MAX_VALUE_LENGTH = 120;
const SECRET_KEY =
  /pass(word)?|secret|token|otp|api_?key|private_?key|cvc|iban/i;

type UrlParamValue = string | number | boolean | null | undefined;

/** Strip the `:bool` / `[]` suffixes the shared serializer adds. */
function baseKey(rawKey: string): string {
  if (rawKey.endsWith("[]")) {
    return rawKey.slice(0, -2);
  }
  if (rawKey.endsWith(":bool")) {
    return rawKey.slice(0, -5);
  }
  return rawKey;
}

function pathParamNames(endpoint: CreateApiEndpointAny): Set<string> {
  return new Set(
    endpoint.path
      .filter((segment) => segment.startsWith("["))
      .map((segment) => segment.slice(1, -1)),
  );
}

function enumField(
  endpoint: CreateApiEndpointAny,
  key: string,
): readonly string[] | null {
  const field = navigationField(endpoint.requestSchema, key);
  if (field instanceof z.ZodEnum) {
    return field.options.filter(
      (option): option is string => typeof option === "string",
    );
  }
  return null;
}

/** "enums.source.my" -> "my" when that suffix is unique within the enum. */
function compactEnumValue(options: readonly string[], value: string): string {
  if (!options.includes(value) || !value.includes(".")) {
    return value;
  }
  const short = value.split(".").pop() ?? value;
  const matches = options.filter(
    (option) => option === short || option.endsWith(`.${short}`),
  );
  return matches.length === 1 ? short : value;
}

function expandEnumValue(options: readonly string[], value: string): string {
  if (options.includes(value)) {
    return value;
  }
  const matches = options.filter((option) => option.endsWith(`.${value}`));
  return matches.length === 1 ? (matches[0] ?? value) : value;
}

/**
 * Serialize urlPathParams + request data for a URL, or null when the data is
 * too big or looks sensitive (the caller then keeps the entry out of the URL).
 */
export function encodeNavigationParams(
  endpoint: CreateApiEndpointAny,
  params: NavigationStackEntry["params"],
): Record<string, string> | null {
  const encoded: Record<string, string> = {};
  const pathNames = pathParamNames(endpoint);
  const urlPathParams: Record<string, UrlParamValue> =
    params.urlPathParams ?? {};
  for (const [name, value] of Object.entries(urlPathParams)) {
    if (value === undefined || value === null) {
      continue;
    }
    if (!pathNames.has(name)) {
      return null;
    }
    encoded[name] = String(value);
  }
  for (const [rawKey, value] of Object.entries(
    serializeNavigationData(params.data),
  )) {
    const key = baseKey(rawKey);
    if (SECRET_KEY.test(key)) {
      return null;
    }
    const options = rawKey.endsWith("[]") ? null : enumField(endpoint, key);
    encoded[rawKey] = options ? compactEnumValue(options, value) : value;
  }
  const entries = Object.entries(encoded);
  if (
    entries.length > MAX_URL_PARAMS ||
    entries.some(
      ([key, value]) =>
        value.length > MAX_VALUE_LENGTH || key === NAV_VIEW_PARAM,
    )
  ) {
    return null;
  }
  return encoded;
}

/** True when the entry can be represented by a URL (no modal, no callbacks). */
export function isUrlNavigable(entry: NavigationStackEntry): boolean {
  return !entry.renderInModal && !entry.pickerCallback;
}

/**
 * True when a push carries nothing but endpoint + params, so it can be
 * replaced by opening the endpoint's own page.
 */
export function isPlainNavigation(entry: NavigationStackEntry): boolean {
  return (
    isUrlNavigable(entry) &&
    !entry.prefillFromGet &&
    !entry.getEndpoint &&
    !entry.onSuccessCallback &&
    !entry.replaceOnSuccess &&
    !entry.popNavigationOnSuccess
  );
}

/** URLSearchParams.toString(), but keeps `/` readable (valid in a query). */
function stringifySearch(search: URLSearchParams): string {
  return search.toString().replaceAll("%2F", "/");
}

function toSearch(params: Readonly<Record<string, string>>): string {
  const search = stringifySearch(new URLSearchParams(params));
  return search ? `?${search}` : "";
}

/**
 * Real page href for an endpoint (`/<locale>/<route>?<data>`), or null when
 * the endpoint has no page or its data cannot go into a URL.
 */
export function getEndpointPageHref(
  endpoint: CreateApiEndpointAny,
  params: NavigationStackEntry["params"],
  locale: string,
): string | null {
  const urlPathParams: Record<string, string> = {};
  for (const [name, value] of Object.entries(params.urlPathParams ?? {})) {
    if (typeof value === "string" || typeof value === "number") {
      urlPathParams[name] = String(value);
    }
  }
  const route = getEndpointPageRoute(endpoint, urlPathParams);
  if (route === null) {
    return null;
  }
  const encoded = encodeNavigationParams(endpoint, { data: params.data });
  if (encoded === null) {
    return null;
  }
  const [routePath, anchor] = route.split("#");
  return `/${locale}/${routePath}${toSearch(encoded)}${anchor ? `#${anchor}` : ""}`;
}

/**
 * Build the page URL for a stacked view. `managedKeys` are the params a
 * previous view wrote (removed first so views never leak into each other).
 */
export function buildViewUrl(
  pathname: string,
  search: string,
  managedKeys: readonly string[],
  view: {
    endpoint: CreateApiEndpointAny;
    params: Record<string, string>;
  } | null,
): string {
  const next = new URLSearchParams(search);
  next.delete(NAV_VIEW_PARAM);
  for (const key of managedKeys) {
    next.delete(key);
  }
  if (view) {
    next.set(NAV_VIEW_PARAM, endpointToUrlSegment(view.endpoint));
    for (const [key, value] of Object.entries(view.params)) {
      next.set(key, value);
    }
  }
  const query = stringifySearch(next);
  return `${pathname}${query ? `?${query}` : ""}`;
}

/**
 * Where a row that opens `endpoint` links to: the endpoint's own page, else
 * this page with the view open. As a link it also works before the page's
 * script runs, where a button swallows the click. Null when the data cannot go
 * into a URL.
 */
export function getEndpointHref(
  endpoint: CreateApiEndpointAny,
  params: NavigationStackEntry["params"],
  { pathname, locale }: { pathname: string; locale: string },
): string | null {
  const page = getEndpointPageHref(endpoint, params, locale);
  if (page !== null) {
    return page;
  }
  const encoded = encodeNavigationParams(endpoint, params);
  return (
    encoded && buildViewUrl(pathname, "", [], { endpoint, params: encoded })
  );
}

/**
 * Read request data for `endpoint` from a URL search string. Only keys that
 * are declared url path params or request fields are taken; everything else
 * (utm params, the page's own params) is ignored.
 */
export function decodeNavigationParams(
  endpoint: CreateApiEndpointAny,
  search: URLSearchParams,
): {
  urlPathParams: Record<string, string> | undefined;
  data: NavigationStackEntry["params"]["data"];
  keys: string[];
} {
  const pathNames = pathParamNames(endpoint);
  const urlPathParams: Record<string, string> = {};
  const raw: Record<string, string> = {};
  const keys: string[] = [];
  for (const [rawKey, rawValue] of search.entries()) {
    if (rawKey === NAV_VIEW_PARAM) {
      continue;
    }
    if (pathNames.has(rawKey)) {
      urlPathParams[rawKey] = rawValue;
      keys.push(rawKey);
      continue;
    }
    const key = baseKey(rawKey);
    if (!navigationField(endpoint.requestSchema, key)) {
      continue;
    }
    const options = rawKey.endsWith("[]") ? null : enumField(endpoint, key);
    raw[rawKey] = options ? expandEnumValue(options, rawValue) : rawValue;
    keys.push(rawKey);
  }
  return {
    urlPathParams:
      Object.keys(urlPathParams).length > 0 ? urlPathParams : undefined,
    data:
      Object.keys(raw).length > 0
        ? deserializeNavigationData(raw, endpoint.requestSchema)
        : undefined,
    keys,
  };
}
