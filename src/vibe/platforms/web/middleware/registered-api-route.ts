/**
 * Does any API route serve this path and method?
 *
 * Built once from the generated route index (every `route.ts` under the API
 * root with its exported HTTP methods). The middleware asks this only for
 * requests that carry no identity, so a scanner hitting `/api/<locale>/graphql`
 * or `GET /contact` (POST-only) gets the not-found / method answer the route
 * layer would give, instead of an identity refusal for a route that does not
 * exist.
 */

import { API_ROUTE_INDEX } from "@/generated/routes/api-route-index";

export type ApiRouteMatch =
  | { kind: "registered" }
  | { kind: "method-not-allowed"; allow: string[] }
  | { kind: "unregistered" };

interface RouteNode {
  literal: Map<string, RouteNode>;
  /** `[param]`: exactly one segment. */
  param: RouteNode | null;
  /** Methods of a `[...rest]` (one or more) catch-all below this node. */
  catchAll: Set<string> | null;
  /** Methods of a `[[...rest]]` (zero or more) catch-all below this node. */
  optionalCatchAll: Set<string> | null;
  /** Methods of a route ending exactly here. */
  methods: Set<string> | null;
}

function createNode(): RouteNode {
  return {
    literal: new Map(),
    param: null,
    catchAll: null,
    optionalCatchAll: null,
    methods: null,
  };
}

function addMethods(
  target: Set<string> | null,
  methods: string[],
): Set<string> {
  const set = target ?? new Set<string>();
  for (const method of methods) {
    set.add(method);
  }
  return set;
}

export function buildApiRouteTree(
  index: ReadonlyArray<readonly [string, string]>,
): RouteNode {
  const root = createNode();
  for (const [route, methodList] of index) {
    const methods = methodList.split(",").filter(Boolean);
    let node = root;
    const segments = route.split("/").filter(Boolean);
    let terminal = false;
    for (const segment of segments) {
      if (segment.startsWith("[[...")) {
        node.optionalCatchAll = addMethods(node.optionalCatchAll, methods);
        terminal = true;
        break;
      }
      if (segment.startsWith("[...")) {
        node.catchAll = addMethods(node.catchAll, methods);
        terminal = true;
        break;
      }
      if (segment.startsWith("[")) {
        node.param ??= createNode();
        node = node.param;
        continue;
      }
      let next = node.literal.get(segment);
      if (!next) {
        next = createNode();
        node.literal.set(segment, next);
      }
      node = next;
    }
    if (!terminal) {
      node.methods = addMethods(node.methods, methods);
    }
  }
  return root;
}

/** Union of the methods of every route whose pattern matches the segments. */
function collectMethods(
  node: RouteNode,
  segments: readonly string[],
  position: number,
  found: Set<string>,
): boolean {
  let matched = false;
  if (node.optionalCatchAll) {
    addMethods(found, [...node.optionalCatchAll]);
    matched = true;
  }
  if (position === segments.length) {
    if (node.methods) {
      addMethods(found, [...node.methods]);
      matched = true;
    }
    return matched;
  }
  if (node.catchAll) {
    addMethods(found, [...node.catchAll]);
    matched = true;
  }
  const segment = segments[position] ?? "";
  const literal = node.literal.get(segment);
  if (literal && collectMethods(literal, segments, position + 1, found)) {
    matched = true;
  }
  if (node.param && collectMethods(node.param, segments, position + 1, found)) {
    matched = true;
  }
  return matched;
}

export function matchApiRoute(
  tree: RouteNode,
  routeSegments: readonly string[],
  method: string,
): ApiRouteMatch {
  const methods = new Set<string>();
  if (!collectMethods(tree, routeSegments, 0, methods)) {
    return { kind: "unregistered" };
  }
  const upper = method.toUpperCase();
  // The route layer answers OPTIONS itself and serves HEAD from GET.
  if (
    upper === "OPTIONS" ||
    methods.has(upper) ||
    (upper === "HEAD" && methods.has("GET"))
  ) {
    return { kind: "registered" };
  }
  if (methods.has("GET")) {
    methods.add("HEAD");
  }
  methods.add("OPTIONS");
  return { kind: "method-not-allowed", allow: [...methods].toSorted() };
}

let registeredTree: RouteNode | null = null;

/** `routeSegments`: the decoded path segments after `/api/<locale>/`. */
export function matchRegisteredApiRoute(
  routeSegments: readonly string[],
  method: string,
): ApiRouteMatch {
  registeredTree ??= buildApiRouteTree(API_ROUTE_INDEX);
  return matchApiRoute(registeredTree, routeSegments, method);
}
