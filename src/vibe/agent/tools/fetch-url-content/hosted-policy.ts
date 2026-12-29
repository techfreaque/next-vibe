import { coreEnv } from "next-vibe/core/env";
import { isPrivateAddress } from "next-vibe/core/utils/ssrf-guard";
import { VibeMode } from "next-vibe/env/env-util";

import { fetchUrlRejection } from "./public-url";

// Match URL components, never incident targets or query values containing keys.
type HostedFetchRule =
  | "sensitive-surface"
  | "keyed-database-rest"
  | "cron"
  | "private-or-internal"
  | "recon"
  | "person-profiling";

interface HostRule {
  label: HostedFetchRule;
  host?: RegExp;
  path?: RegExp;
  queryKey?: RegExp;
}

const HOSTED_RULES: HostRule[] = [
  {
    label: "sensitive-surface",
    host: /(?:^|[.-])(?:auth|admin|internal|staging|stage|k8s|kube|kubernetes|dev-api|qa-api|sso|oauth|keycloak)(?:[.-]|$)/,
    path: /(?:^|\/)(?:auth|admin|internal|staging|k8s|kubernetes|wp-admin|wp-login\.php|login|signin|sign-in|oauth2?|sso|saml|token)(?:\/|;|$)/,
  },
  {
    label: "keyed-database-rest",
    path: /(?:^|\/)(?:rest\/v\d+|postgrest)(?:\/|;|$)/,
    queryKey: /^(?:apikey|api[_-]key|key|access[_-]token|token|supabasekey)$/i,
  },
  {
    label: "cron",
    host: /(?:^|[.-])cronjobs?(?:[.-]|$)/,
    path: /(?:^|\/)(?:cron|cronjobs?|wp-cron\.php)(?:\/|;|$)/,
  },
  {
    label: "private-or-internal",
    host: /(?:^|\.)(?:localhost|local|internal|lan|home\.arpa|metadata|instance-data)$/,
  },
  {
    label: "recon",
    path: /(?:^|\/)(?:\.env(?:\.[\w-]+)?|\.git(?:-credentials)?|\.svn|\.hg|server-status|server-info|phpinfo(?:\.php)?|actuator|debug\/pprof|cgi-bin|elmah\.axd|trace\.axd)(?:\/|;|$)/,
  },
  {
    label: "person-profiling",
    host: /(?:^|[.-])(?:people-?search|person-?search|people-?finder(?:s)?|person-?lookup|reverse-?lookup|background-?check(?:s)?|profile-?aggregator|whitepages|truepeoplesearch|fastpeoplesearch|spokeo|beenverified|intelius|truthfinder|instantcheckmate|radaris|pipl|peoplesmart|usphonebook|thatsthem|peekyou)(?:[.-]|$)/,
    path: /(?:^|\/)(?:people-search|person-search|people-lookup|person-lookup|reverse-phone-lookup|background-check)(?:\/|;|$)/,
  },
];

const FIRST_PARTY_SUFFIXES = ["unbottled.ai", "next-vibe.dev"];

export function isHostedFetch(): boolean {
  return coreEnv.NEXT_PUBLIC_VIBE_MODE === VibeMode.CLOUD;
}

function normalizedPath(url: URL): string {
  // Decode octets separately so malformed escapes cannot hide valid ones.
  const path = url.pathname.replace(/%[a-f\d]{2}/gi, (octet) =>
    String.fromCharCode(Number.parseInt(octet.slice(1), 16)),
  );
  return path
    .toLowerCase()
    .replaceAll("\\", "/")
    .replace(/\/{2,}/g, "/");
}

export function classifyHostedFetch(value: string): HostedFetchRule | null {
  const url = URL.parse(value);
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const path = normalizedPath(url);
  const firstParty = FIRST_PARTY_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`),
  );
  if (fetchUrlRejection(value) === "private-target" || isPrivateAddress(host)) {
    return "private-or-internal";
  }
  if (url.username || url.password) {
    return "sensitive-surface";
  }
  for (const {
    label,
    host: hostPattern,
    path: pathPattern,
    queryKey,
  } of HOSTED_RULES) {
    if (label === "sensitive-surface" && firstParty) {
      continue;
    }
    if (
      (hostPattern?.test(host) || pathPattern?.test(path)) &&
      (!queryKey ||
        [...url.searchParams.keys()].some((key) => queryKey.test(key)))
    ) {
      return label;
    }
  }
  return null;
}

export function hostedFetchBlock(url: string): HostedFetchRule | null {
  return isHostedFetch() ? classifyHostedFetch(url) : null;
}
