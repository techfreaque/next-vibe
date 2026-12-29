// Shared by Bun tests and standalone Node smoke scripts. Errors never echo URLs.
import { isIPv4, Socket } from "node:net";
import { isMainThread } from "node:worker_threads";

const reservedDatabases = ["postgres", "prod", "production"];
const targetVariables = [
  "BASE_URL",
  "API_BASE_URL",
  "E2E_BASE_URL",
  "NEXT_PUBLIC_APP_URL",
  "PLAYWRIGHT_TEST_BASE_URL",
  "SMOKE_BASE_URL",
  "TEST_SERVER_URL",
];

/** Set by the preload, read by the worker threads of the same process. */
const GUARDED_PROCESS_VARIABLE = "VIBE_TEST_GUARDED";

// oxlint-disable-next-line typescript/unbound-method -- Reflect.apply supplies the original socket receiver.
const nativeSocketConnect = Socket.prototype.connect;
const sharedBrowserPorts = new Set(["9222"]);
let testPreloadInstalled = false;
/** @type {boolean | undefined} */
let bunTestRuntime;

function rememberConfiguredBrowserPort() {
  const port = Number.parseInt(
    process.env["CHROME_REMOTE_DEBUG_PORT"] ?? "",
    10,
  );
  if (port > 0 && port <= 65535) {
    sharedBrowserPorts.add(String(port));
  }
}

rememberConfiguredBrowserPort();

/** @param {() => void} installRequestGuard */
export function installTestPreload(installRequestGuard) {
  rememberConfiguredBrowserPort();
  validateTestEnvironment(process.env);
  installRequestGuard();
  // Playwright's direct CDP client uses Node HTTP and sockets rather than fetch.
  Socket.prototype.connect = function (...args) {
    const target = Array.isArray(args[0]) ? args[0][0] : args[0];
    const port =
      typeof target === "object" && target !== null && "port" in target
        ? target.port
        : target;
    const host =
      typeof target === "object" && target !== null && "host" in target
        ? target.host
        : args[1];
    if (typeof port === "number" || typeof port === "string") {
      if (sharedBrowserPorts.has(String(Number(port)))) {
        abortTest("Connections to the shared Chromium profile are blocked.");
      }
      if (
        Number(port) > 0 &&
        typeof host === "string" &&
        isExternalNightlyHost(host)
      ) {
        abortTest("Nightly e2e external sockets require a fixture.");
      }
    }
    return Reflect.apply(nativeSocketConnect, this, args);
  };
  testPreloadInstalled = true;
  process.env[GUARDED_PROCESS_VARIABLE] = "1";
}

/**
 * Bun processes a test starts inherit NODE_ENV=test, but only `bun test` in the
 * project root reads the preload of bunfig.toml. Pass it on, or a child script
 * is refused at its first database access.
 * @param {string} preloadPath
 */
export function passPreloadToChildProcesses(preloadPath) {
  const options = process.env["BUN_OPTIONS"] ?? "";
  // BUN_OPTIONS cannot quote a path: with a space in it children stay refused.
  if (!options.includes(preloadPath) && !/\s/.test(preloadPath)) {
    process.env["BUN_OPTIONS"] = `${options} --preload=${preloadPath}`.trim();
  }
}

function isBunTest() {
  if (!process.versions.bun) {
    return false;
  }
  if (bunTestRuntime !== undefined) {
    return bunTestRuntime;
  }
  const runner = process.getBuiltinModule("bun:test");
  if (!runner || !("test" in runner) || typeof runner.test !== "function") {
    return false;
  }
  try {
    // Bun exposes bun:test to scripts too. Calling test without arguments
    // checks the runner before validating the arguments or registering a test.
    Reflect.apply(runner.test, undefined, []);
    bunTestRuntime = true;
  } catch (error) {
    bunTestRuntime = !(
      error instanceof Error &&
      error.message.startsWith("Cannot use test outside of the test runner.")
    );
  }
  return bunTestRuntime;
}

/** Reject unguarded tests and report whether this process installed the preload. */
export function requireTestPreload() {
  if (testPreloadInstalled) {
    return true;
  }
  if (!isMainThread && process.env[GUARDED_PROCESS_VARIABLE] === "1") {
    // Bun runs no preload in a worker thread. The process it belongs to has
    // one, so check the settings this thread sees and let it work.
    validateTestEnvironment(process.env);
    testPreloadInstalled = true;
    return true;
  }
  if (process.env["NODE_ENV"] === "test" || isBunTest()) {
    abortTest(
      "Bun test preload is missing. Run bun test from the project root, or set Bun's --cwd to the project root.",
    );
  }
  return false;
}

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

/** @param {string} host */
function normalizeHost(host) {
  return host.toLowerCase().replace(/\.$/, "");
}

/** @param {Record<string, string | undefined>} env */
function productionHosts(env) {
  const hosts = new Set();
  for (const setting of ["NEXT_PUBLIC_APP_URL", "NEXT_PUBLIC_PROJECT_URL"]) {
    const url = parseUrl(env[setting] ?? "");
    if (url && !localhost(url.hostname)) {
      hosts.add(normalizeHost(url.hostname));
    }
  }
  for (const entry of (env["PRODUCTION_GUARD_HOSTS"] ?? "")
    .split(/[,\s]+/)
    .filter(Boolean)) {
    const url = parseUrl(`https://${entry}`);
    if (!url || !/^(?:[a-z\d.-]+|\[[a-f\d:.]+\])$/i.test(entry)) {
      abortTest(
        "PRODUCTION_GUARD_HOSTS must contain only hostnames or IP addresses.",
      );
    }
    hosts.add(normalizeHost(url.hostname));
  }
  for (const host of hosts) {
    if (isIPv4(host)) {
      hosts.add(new URL(`http://[::ffff:${host}]`).hostname);
    }
  }
  return hosts;
}

/** @param {string} host */
function isDomain(host) {
  return !isIPv4(host) && !host.startsWith("[");
}

/**
 * @param {URL} url
 * @param {Record<string, string | undefined>} [env]
 */
export function isProductionTarget(url, env = process.env) {
  const host = normalizeHost(url.hostname);
  for (const blocked of productionHosts(env)) {
    if (
      host === blocked ||
      (isDomain(blocked) && host.endsWith(`.${blocked}`))
    ) {
      return true;
    }
  }
  return false;
}

/** @param {URL} url */
export function isSharedBrowserTarget(url) {
  return sharedBrowserPorts.has(url.port);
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
 * @param {Record<string, string | undefined>} [env]
 */
export function assertTestTarget(
  value,
  setting,
  loopbackOnly = false,
  env = process.env,
) {
  const target = parseUrl(value);
  if (
    !target ||
    (target.protocol !== "http:" && target.protocol !== "https:") ||
    target.username ||
    target.password
  ) {
    abortTest(`${setting} must be an HTTP(S) URL without credentials.`);
  }
  if (isProductionTarget(target, env)) {
    abortTest(
      `${setting} targets production. Use Atlas or a disposable test server.`,
    );
  }
  if (isSharedBrowserTarget(target)) {
    abortTest(
      `${setting} targets the shared Chromium profile. Launch an isolated browser.`,
    );
  }
  if (loopbackOnly && !localhost(target.hostname)) {
    abortTest(`${setting} must use a loopback address.`);
  }
}

/**
 * @param {string | undefined} value
 * @param {string} setting
 * @param {Record<string, string | undefined>} [env]
 */
export function assertTestDatabase(value, setting, env = process.env) {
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
    abortTest(
      `${setting} must use a local PGlite path or loopback PostgreSQL URL.`,
    );
  }
  const database = decodeDatabaseName(url);
  const blocked = [
    ...reservedDatabases,
    ...(env["PRODUCTION_GUARD_DATABASES"] ?? "").toLowerCase().split(/[,\s]+/),
  ];
  if (
    !database ||
    database.includes("\0") ||
    blocked.includes(database.toLowerCase())
  ) {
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

/** @param {Record<string, string | undefined>} env */
function validateTestEnvironment(env) {
  if (
    env["NODE_ENV"] === "production" &&
    env["VIBE_TEST_ALLOW_PRODUCTION"] !== "1"
  ) {
    abortTest("NODE_ENV=production requires VIBE_TEST_ALLOW_PRODUCTION=1.");
  }
  productionHosts(env);
  for (const setting of ["DATABASE_URL", "HERMES_DATABASE_URL"]) {
    assertTestDatabase(env[setting], setting, env);
  }
  for (const setting of targetVariables) {
    const target = env[setting];
    if (target) {
      assertTestTarget(target, setting, false, env);
    }
  }
}

/** @param {Record<string, string | undefined>} [env] */
export function assertTestEnvironment(env = process.env) {
  if (!testPreloadInstalled && isBunTest()) {
    requireTestPreload();
  }
  validateTestEnvironment(env);
}

function productionHostPatterns() {
  return [...productionHosts(process.env)].flatMap((host) =>
    isDomain(host) ? [host, `*.${host}`, `${host}.`, `*.${host}.`] : [host],
  );
}

// Chromium applies these rules at connection time, including after redirects.
export function chromiumProductionBlockArgs() {
  const rules = [
    ...productionHostPatterns().map((host) => `MAP ${host} ~NOTFOUND`),
    ...[...sharedBrowserPorts].map((port) => `MAP *:${port} ~NOTFOUND`),
    ...(process.env["VIBE_E2E_BLOCK_EXTERNAL"] === "1"
      ? [
          "MAP * ~NOTFOUND",
          "EXCLUDE localhost",
          "EXCLUDE 127.*",
          "EXCLUDE [::1]",
        ]
      : []),
  ];
  return [
    "--no-proxy-server",
    ...(rules.length ? [`--host-resolver-rules=${rules.join(",")}`] : []),
  ];
}

export function productionCdpRequestPatterns() {
  const production = productionHostPatterns().flatMap((host) => [
    { urlPattern: `*://${host}/*` },
    { urlPattern: `*://${host}:*/*` },
  ]);
  return [
    ...production,
    ...[...sharedBrowserPorts].map((port) => ({
      urlPattern: `*://*:${port}/*`,
    })),
  ];
}

/** @param {URL} url */
function isBlockedBrowserTarget(url) {
  return (
    isProductionTarget(url) ||
    isSharedBrowserTarget(url) ||
    isExternalNightlyTarget(url)
  );
}

/** @param {URL} url */
export function isExternalNightlyTarget(url) {
  return (
    /^(?:https?|wss?):$/.test(url.protocol) &&
    isExternalNightlyHost(url.hostname)
  );
}

/** @param {string} host */
function isExternalNightlyHost(host) {
  return (
    process.env["VIBE_E2E_BLOCK_EXTERNAL"] === "1" &&
    !localhost(host.toLowerCase()) &&
    host !== "::1"
  );
}

/** @param {import("playwright").BrowserContext} context */
export async function protectTestBrowserContext(context) {
  await context.route(isBlockedBrowserTarget, (route) =>
    route.abort("blockedbyclient"),
  );
  await context.routeWebSocket(isBlockedBrowserTarget, (socket) =>
    socket.close({ code: 1008, reason: "Test production guard" }),
  );
}
