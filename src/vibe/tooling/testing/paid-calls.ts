// Testing infrastructure - messages are for the developer running the suites
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The one switch for tests that spend money. Off by default: tests replay
 * recordings, and a missing one fails. Its value is the one test file under
 * src/ that may call providers and add the recordings it is missing. 2027-01-01:
 * with "1", a trial from .tmp/ bought 266 threads into the committed folder.
 */
export const TEST_PAID_SWITCH = "VIBE_TEST_ALLOW_PAID";

export const HOW_TO_RECORD = `${TEST_PAID_SWITCH}=<path of the test file under src/>`;

const SOURCE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/**
 * Header value of a browser suite without recordings: its server-side calls to
 * providers are refused, public pages still load.
 */
export const E2E_NO_PAID_SCOPE = "e2e:no-paid";

/**
 * True only in the test file the switch names. A value that cannot name one is
 * refused instead of being ignored, so nobody believes a run records.
 */
export function testPaidCallsAllowed(
  testFile = Bun.main,
  value = process.env[TEST_PAID_SWITCH],
): boolean {
  if (!value) {
    return false;
  }
  const named = resolve(SOURCE_DIR, "..", value);
  if (named.startsWith(`${SOURCE_DIR}${sep}`)) {
    return named === testFile;
  }
  const reason =
    value === "1"
      ? "is no longer accepted: it let every test of a run spend money"
      : "is no file under src/: a test outside it never calls a provider, and trials run through the app";
  // oxlint-disable-next-line restricted-syntax -- a test run that asks for the wrong thing fails
  throw new Error(
    `[paid calls] ${TEST_PAID_SWITCH}=${value} ${reason}. Use ${HOW_TO_RECORD}.`,
  );
}

const CREDENTIAL_HEADER =
  /^(authorization|x-api-key|api-key|xi-api-key|x-subscription-token|x-goog-api-key)$/i;
const CREDENTIAL_PARAM = /^(key|api_?key|token|access_token)$/i;

/**
 * A provider bills a request that carries our account or submits work. A plain
 * GET of a public address is neither.
 */
export function isPaidRequest(
  url: URL,
  method: string,
  headers: Headers,
): boolean {
  if (!/^https?:$/.test(url.protocol) || isNoProvider(url.hostname)) {
    return false;
  }
  return (
    !/^(GET|HEAD|OPTIONS)$/i.test(method) ||
    [...headers.keys()].some((name) => CREDENTIAL_HEADER.test(name)) ||
    [...url.searchParams.keys()].some((name) => CREDENTIAL_PARAM.test(name))
  );
}

/** This machine, or a name reserved for tests that never resolves (RFC 2606). */
function isNoProvider(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "[::1]" ||
    /\.(localhost|local|test|invalid|example)$/.test(hostname) ||
    hostname.startsWith("127.")
  );
}

export function paidCallRefusal(method: string, url: URL): string {
  return `[paid calls] ${method} ${url.origin}${url.pathname} would reach a provider account. Tests replay recordings; to make or record real calls on purpose, start that one file with ${HOW_TO_RECORD}.`;
}
