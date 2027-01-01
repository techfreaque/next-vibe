import {
  isPaidRequest,
  paidCallRefusal,
  testPaidCallsAllowed,
} from "./paid-calls";
import {
  abortTest,
  isExternalNightlyTarget,
  isProductionTarget,
  isSharedBrowserTarget,
} from "./production-guard.mjs";

const nativeFetch = globalThis.fetch;
const MAX_REDIRECTS = 20;
let fetchGuardInstalled = false;

function assertRequestTarget(url: URL | null): void {
  if (url && isSharedBrowserTarget(url)) {
    abortTest("Requests to the shared Chromium profile are blocked.");
  }
  if (url && isProductionTarget(url)) {
    abortTest("HTTP request targets production.");
  }
  if (url && isExternalNightlyTarget(url)) {
    abortTest("Nightly e2e external requests require a fixture.");
  }
}

/** Mocks sit above this guard, so only a request that really leaves is refused. */
function assertUnpaid(url: URL | null, method: string, headers: Headers): void {
  if (url && isPaidRequest(url, method, headers) && !testPaidCallsAllowed()) {
    abortTest(paidCallRefusal(method, url));
  }
}

async function guardedFetch(
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
): Promise<Response> {
  const url = URL.parse(input instanceof Request ? input.url : input);
  assertRequestTarget(url);
  assertUnpaid(
    url,
    init?.method ?? (input instanceof Request ? input.method : "GET"),
    new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    ),
  );
  const redirect =
    init?.redirect ?? (input instanceof Request ? input.redirect : "follow");
  if (redirect !== "follow" || !url || !/^https?:$/.test(url.protocol)) {
    return nativeFetch(input, init);
  }

  // Check 307/308 too. They can otherwise forward a local POST and its body.
  let request = new Request(input, init);
  for (let count = 0; count <= MAX_REDIRECTS; count++) {
    const response = await nativeFetch(request.clone(), {
      ...init,
      method: request.method,
      headers: request.headers,
      body: undefined,
      redirect: "manual",
    });
    const location = response.headers.get("location");
    if (!location || ![301, 302, 303, 307, 308].includes(response.status)) {
      if (count > 0) {
        Object.defineProperty(response, "redirected", { value: true });
      }
      return response;
    }

    const previous = new URL(request.url);
    const target = URL.parse(location, previous);
    await response.body?.cancel();
    assertRequestTarget(target);
    if (
      !target ||
      !/^https?:$/.test(target.protocol) ||
      target.username ||
      target.password
    ) {
      return abortTest("HTTP redirect has an invalid destination.");
    }
    const becomesGet =
      ((response.status === 301 || response.status === 302) &&
        request.method === "POST") ||
      (response.status === 303 &&
        request.method !== "GET" &&
        request.method !== "HEAD");
    const headers = new Headers(request.headers);
    if (becomesGet) {
      for (const header of [
        "content-type",
        "content-length",
        "content-encoding",
        "content-language",
        "content-location",
      ]) {
        headers.delete(header);
      }
    }
    if (target.origin !== previous.origin) {
      for (const header of [
        "authorization",
        "proxy-authorization",
        "cookie",
        "host",
      ]) {
        headers.delete(header);
      }
    }
    request = new Request(target, {
      method: becomesGet ? "GET" : request.method,
      headers,
      body: becomesGet ? null : request.body,
      signal: request.signal,
    });
  }
  return abortTest("HTTP redirect limit exceeded.");
}

export function installTestFetchGuard(): void {
  globalThis.fetch = Object.assign(guardedFetch, nativeFetch, {
    preconnect: (...args: Parameters<typeof fetch.preconnect>): void => {
      assertRequestTarget(URL.parse(args[0]));
      nativeFetch.preconnect(...args);
    },
  });
  fetchGuardInstalled = true;
  const NativeWebSocket = globalThis.WebSocket;
  globalThis.WebSocket = class extends NativeWebSocket {
    constructor(...args: ConstructorParameters<typeof NativeWebSocket>) {
      assertRequestTarget(URL.parse(String(args[0])));
      super(...args);
    }
  };
}

/** A fetch installed by a test takes precedence over recorded responses. */
export function getTestFetchOverride(): typeof fetch | undefined {
  const currentFetch = globalThis.fetch;
  return fetchGuardInstalled &&
    currentFetch !== guardedFetch &&
    currentFetch !== nativeFetch
    ? currentFetch
    : undefined;
}

function isPublicDocumentPath(pathname: string): boolean {
  try {
    return !/(?:^|\/)(?:sign-?up|register|unsubscribe|api)(?:\/|$)/i.test(
      decodeURIComponent(pathname),
    );
  } catch {
    return false;
  }
}

/** Resolves a path on SEO_CONTRACT_ORIGIN, or null for any other target. */
function seoContractTarget(path: string): URL | null {
  const configured = process.env["SEO_CONTRACT_ORIGIN"];
  const origin = configured ? URL.parse(configured) : null;
  const target = origin ? URL.parse(path, origin) : null;
  if (
    !target ||
    !origin ||
    target.origin !== origin.origin ||
    isSharedBrowserTarget(target) ||
    !/^https?:$/.test(origin.protocol) ||
    target.username ||
    target.password
  ) {
    return null;
  }
  return target;
}

function fetchSeoContractTarget(target: URL): Promise<Response> {
  return nativeFetch(target, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(30_000),
  });
}

/** The SEO contract reads public documents from its explicit origin. */
export function fetchSeoContractPage(path: string): Promise<Response> {
  const target = seoContractTarget(path);
  if (!target || !isPublicDocumentPath(target.pathname)) {
    return abortTest(
      "SEO_CONTRACT_ORIGIN permits public document GET requests only.",
    );
  }
  return fetchSeoContractTarget(target);
}

function isApiRoutePath(pathname: string): boolean {
  try {
    return /^\/api(?:\/|$)/i.test(decodeURIComponent(pathname));
  } catch {
    return true;
  }
}

/**
 * Redirect checks follow a fixed list of known public URLs. Some of them have
 * an `api` path segment (`/en-GLOBAL/docs/api`) that the generic document
 * check refuses. This transport also permits exactly the listed paths; every
 * other path still has to pass `fetchSeoContractPage`, and `/api/*` routes are
 * refused even when listed.
 */
export function createSeoContractRedirectTransport(
  allowedPaths: readonly string[],
): (path: string) => Promise<Response> {
  for (const path of allowedPaths) {
    if (
      !path.startsWith("/") ||
      path.startsWith("//") ||
      isApiRoutePath(path)
    ) {
      return abortTest(
        "SEO contract redirect allowlist holds page paths only.",
      );
    }
  }
  const allowed = new Set(allowedPaths);
  return (path) => {
    const target = seoContractTarget(path);
    if (
      target &&
      allowed.has(`${target.pathname}${target.search}`) &&
      !isApiRoutePath(target.pathname)
    ) {
      return fetchSeoContractTarget(target);
    }
    return fetchSeoContractPage(path);
  };
}
