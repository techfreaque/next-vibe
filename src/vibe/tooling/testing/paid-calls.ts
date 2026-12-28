// Testing infrastructure - messages are for the developer running the suites

/**
 * The one switch for tests that spend money. Off by default: naming a folder
 * or a suite never reaches a paid provider, it replays recordings.
 */
export const TEST_PAID_SWITCH = "VIBE_TEST_ALLOW_PAID";

/**
 * Header value of a browser suite without recordings: its server-side calls to
 * providers are refused, public pages still load.
 */
export const E2E_NO_PAID_SCOPE = "e2e:no-paid";

/** True when whoever started this test process allowed paid provider calls. */
export function testPaidCallsAllowed(): boolean {
  return process.env[TEST_PAID_SWITCH] === "1";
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
  return `[paid calls] ${method} ${url.origin}${url.pathname} would reach a provider account. Tests replay recordings; to make or record real calls on purpose, start the run with ${TEST_PAID_SWITCH}=1.`;
}
