// Shared by Bun tests and standalone Node smoke scripts. Errors never echo URLs.
import { isIPv4 } from "node:net";

const productionDomain = "unbottled.ai";
// Public edges and WireGuard addresses from ha/README.md.
const productionIps = [
  "72.61.156.49",
  "179.198.214.41",
  "10.88.0.1",
  "10.88.0.2",
];
const productionHosts = new Set([
  ...productionIps,
  ...productionIps.map((ip) => new URL(`http://[::ffff:${ip}]`).hostname),
]);
const productionHostPatterns = [
  productionDomain,
  `*.${productionDomain}`,
  `${productionDomain}.`,
  `*.${productionDomain}.`,
  ...productionHosts,
];
const productionDatabases = new Set([
  "postgres",
  "unbottled",
  "unbottled_prod",
  "prod",
  "production",
]);
const targetVariables = [
  "BASE_URL",
  "API_BASE_URL",
  "E2E_BASE_URL",
  "NEXT_PUBLIC_APP_URL",
  "PLAYWRIGHT_TEST_BASE_URL",
  "SMOKE_BASE_URL",
  "TEST_SERVER_URL",
];

/**
 * @param {string} reason
 * @returns {never}
 */
export function abortTest(reason) {
  // oxlint-disable-next-line restricted/no-throw -- stop test infrastructure before any I/O
  throw new Error(`[test production guard] ${reason}`);
}

/** @param {string} host */
function localhost(host) {
  return (
    host === "localhost" ||
    host === "localhost." ||
    host === "[::1]" ||
    (host.startsWith("127.") && isIPv4(host))
  );
}

/** @param {URL} url */
export function isProductionTarget(url) {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  return (
    host === productionDomain ||
    host.endsWith(`.${productionDomain}`) ||
    productionHosts.has(host)
  );
}

/** @param {string} value */
function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/**
 * @param {string} value
 * @param {string} setting
 * @param {boolean} [loopbackOnly]
 */
export function assertTestTarget(value, setting, loopbackOnly = false) {
  const target = parseUrl(value);
  if (
    !target ||
    (target.protocol !== "http:" && target.protocol !== "https:") ||
    target.username ||
    target.password
  ) {
    abortTest(`${setting} must be an HTTP(S) URL without credentials.`);
  }
  if (isProductionTarget(target)) {
    abortTest(`${setting} targets production. Use Atlas or a disposable test server.`);
  }
  if (loopbackOnly && !localhost(target.hostname)) {
    abortTest(`${setting} must use a loopback address.`);
  }
}

/**
 * @param {string | undefined} value
 * @param {string} setting
 */
export function assertTestDatabase(value, setting) {
  if (value === undefined || value === "") {
    return;
  }
  const url = parseUrl(value);
  if (
    url?.protocol === "file:" &&
    !url.hostname &&
    !url.pathname.startsWith("//")
  ) {
    return;
  }
  if (
    !url ||
    (url.protocol !== "postgres:" && url.protocol !== "postgresql:") ||
    !localhost(url.hostname.toLowerCase()) ||
    // Both node-postgres and libpq accept parameters that can override the
    // authority or select a service. Require the target to be in the URL itself.
    ["host", "hostaddr", "dbname", "database", "service"].some((key) =>
      url.searchParams.has(key),
    )
  ) {
    abortTest(`${setting} must use a local PGlite path or loopback PostgreSQL URL.`);
  }
  const database = decodeDatabaseName(url);
  if (!database || database.includes("\0") || productionDatabases.has(database.toLowerCase())) {
    abortTest(`${setting} must explicitly name a dedicated test database.`);
  }
}

/** @param {URL} url */
function decodeDatabaseName(url) {
  try {
    return decodeURIComponent(url.pathname.slice(1));
  } catch {
    return "";
  }
}

/** @param {Record<string, string | undefined>} [env] */
export function assertTestEnvironment(env = process.env) {
  if (env["NODE_ENV"] === "production" && env["VIBE_TEST_ALLOW_PRODUCTION"] !== "1") {
    abortTest("NODE_ENV=production requires VIBE_TEST_ALLOW_PRODUCTION=1.");
  }
  for (const setting of ["DATABASE_URL", "HERMES_DATABASE_URL"]) {
    assertTestDatabase(env[setting], setting);
  }
  for (const setting of targetVariables) {
    const target = env[setting];
    if (target) {
      assertTestTarget(target, setting);
    }
  }
}

// Chromium applies these rules at connection time, including after redirects.
// The route guard also covers literal IPs and provides an immediate block.
export const chromiumProductionBlockArgs = [
  "--no-proxy-server",
  `--host-resolver-rules=${productionHostPatterns.map((host) => `MAP ${host} ~NOTFOUND`).join(",")}`,
];

export const productionCdpRequestPatterns = productionHostPatterns.flatMap(
  (host) => [{ urlPattern: `*://${host}/*` }, { urlPattern: `*://${host}:*/*` }],
);

/**
 * @param {import("playwright").BrowserContext} context
 */
export async function protectTestBrowserContext(context) {
  await context.route(isProductionTarget, (route) => route.abort("blockedbyclient"));
  await context.routeWebSocket(isProductionTarget, (socket) =>
    socket.close({ code: 1008, reason: "Test production guard" }),
  );
}
