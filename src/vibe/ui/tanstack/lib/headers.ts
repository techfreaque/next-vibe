/**
 * TanStack Start shim for `next/headers`.
 *
 * Next.js `cookies()` and `headers()` read from an async request context.
 * In TanStack Start / Vite SSR, the request is available via `getRequest()`.
 *
 * Read ops use the incoming request cookies.
 * Write ops (set/delete) call TanStack's setCookie/deleteCookie to write
 * Set-Cookie headers on the response.
 *
 * Like Next.js, writes made earlier in the same request are visible to later
 * `cookies()` reads (a deleted cookie reads as missing, a set cookie reads its
 * new value). Without this, code that clears a cookie and then reads it
 * behaved differently on the two frameworks.
 */

import {
  deleteCookie,
  getRequest,
  setCookie,
} from "@tanstack/start-server-core";

// ── Types matching next/headers public surface ──────────────────────────────

interface RequestCookie {
  name: string;
  value: string;
}

interface CookieSetOptions {
  name?: string;
  value?: string;
  httpOnly?: boolean;
  path?: string;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  maxAge?: number;
  expires?: Date;
  domain?: string;
}

interface ReadonlyRequestCookies {
  get(name: string): RequestCookie | undefined;
  getAll(): RequestCookie[];
  has(name: string): boolean;
  set(name: string, value: string, options?: CookieSetOptions): void;
  set(options: CookieSetOptions & { name: string; value: string }): void;
  delete(name: string | { name: string }): void;
}

interface ReadonlyHeaders {
  get(name: string): string | null;
  has(name: string): boolean;
  getAll(name: string): string[];
  forEach(fn: (value: string, key: string) => void): void;
  entries(): IterableIterator<[string, string]>;
  keys(): IterableIterator<string>;
  values(): IterableIterator<string>;
}

// ── cookies() ───────────────────────────────────────────────────────────────

function parseCookieHeader(header: string): RequestCookie[] {
  return header.split(";").flatMap((part) => {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      return [];
    }
    return [
      {
        name: trimmed.slice(0, eq).trim(),
        value: trimmed.slice(eq + 1).trim(),
      },
    ];
  });
}

/** Per-request cookie writes (value, or null for a delete), keyed by Request. */
const requestCookieWrites = new WeakMap<Request, Map<string, string | null>>();

function currentRequest(): Request | undefined {
  try {
    return getRequest();
  } catch {
    // Outside request context
    return undefined;
  }
}

function recordCookieWrite(
  req: Request | undefined,
  name: string,
  value: string | null,
): void {
  if (!req) {
    return;
  }
  const writes =
    requestCookieWrites.get(req) ?? new Map<string, string | null>();
  writes.set(name, value);
  requestCookieWrites.set(req, writes);
}

export async function cookies(): Promise<ReadonlyRequestCookies> {
  const req = currentRequest();
  const cookieList: RequestCookie[] = req
    ? parseCookieHeader(req.headers.get("cookie") ?? "")
    : [];

  const map = new Map(cookieList.map((c) => [c.name, c]));
  const writes = req ? requestCookieWrites.get(req) : undefined;
  if (writes) {
    for (const [name, value] of writes) {
      if (value === null) {
        map.delete(name);
      } else {
        map.set(name, { name, value });
      }
    }
  }

  return {
    get(name: string) {
      return map.get(name);
    },
    getAll() {
      return [...map.values()];
    },
    has(name: string) {
      return map.has(name);
    },
    set(
      nameOrOptions:
        | string
        | (CookieSetOptions & { name: string; value: string }),
      value?: string,
      options?: CookieSetOptions,
    ) {
      const name =
        typeof nameOrOptions === "string" ? nameOrOptions : nameOrOptions.name;
      const val =
        typeof nameOrOptions === "string" ? (value ?? "") : nameOrOptions.value;
      const opts = typeof nameOrOptions === "string" ? options : nameOrOptions;
      setCookie(name, val, {
        httpOnly: opts?.httpOnly,
        path: opts?.path ?? "/",
        secure: opts?.secure,
        sameSite: opts?.sameSite,
        maxAge: opts?.maxAge,
        expires: opts?.expires,
        domain: opts?.domain,
      });
      map.set(name, { name, value: val });
      recordCookieWrite(req, name, val);
    },
    delete(nameOrOptions: string | { name: string }) {
      const name =
        typeof nameOrOptions === "string" ? nameOrOptions : nameOrOptions.name;
      deleteCookie(name);
      map.delete(name);
      recordCookieWrite(req, name, null);
    },
  };
}

// ── getPathname() ────────────────────────────────────────────────────────────

export async function getPathname(): Promise<string> {
  try {
    const req = getRequest();
    if (req) {
      return new URL(req.url).pathname;
    }
  } catch {
    // Outside request context
  }
  return "";
}

// ── headers() ───────────────────────────────────────────────────────────────

export async function headers(): Promise<ReadonlyHeaders> {
  let reqHeaders: Headers = new Headers();
  try {
    const req = getRequest();
    if (req) {
      reqHeaders = req.headers;
    }
  } catch {
    // Outside request context - return empty headers
  }

  return {
    get(name: string) {
      return reqHeaders.get(name);
    },
    has(name: string) {
      return reqHeaders.has(name);
    },
    getAll(name: string) {
      return [reqHeaders.get(name) ?? ""].filter(Boolean);
    },
    forEach(fn: (value: string, key: string) => void) {
      reqHeaders.forEach(fn);
    },
    entries() {
      return reqHeaders.entries();
    },
    keys() {
      return reqHeaders.keys();
    },
    values() {
      return reqHeaders.values();
    },
  };
}
