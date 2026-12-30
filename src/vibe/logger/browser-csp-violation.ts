import { getCurrentOrigin, getCurrentUrl } from "next-vibe/ui/lib/location";

import { recordApplicationScriptPolicyBlock } from "./browser-script-load";
import { OperationalOutcome } from "./operational-outcomes";
import {
  describeUrl,
  isApplicationBundlePath,
  navigationTimingEvidence,
  resourceScheme,
} from "./resource-diagnostics";
import type { EndpointLogger } from "./types";

// Keep the full URL in memory only. Cross-origin CSP events can expose only
// the origin, which cannot identify a particular failed image.
const imagePolicyBlocks: { url: string; at: number }[] = [];

export function imagePolicyBlockAt(
  src: string | null,
  failedAt: number | null,
  maxOffsetMs: number,
): { offsetMs: number } | null {
  if (!src || failedAt === null || !URL.canParse(src, getCurrentUrl())) {
    return null;
  }
  const url = new URL(src, getCurrentUrl());
  url.hash = "";
  const block = imagePolicyBlocks.findLast(
    (candidate) =>
      candidate.url === url.href &&
      Math.abs(candidate.at - failedAt) <= maxOffsetMs,
  );
  return block ? { offsetMs: Math.round(block.at - failedAt) } : null;
}

/** CSP reports keywords as well as URLs. Resolve URLs without logging data payloads. */
export function describeCspViolation(
  event: Pick<
    SecurityPolicyViolationEvent,
    | "blockedURI"
    | "sourceFile"
    | "lineNumber"
    | "columnNumber"
    | "disposition"
    | "effectiveDirective"
    | "originalPolicy"
    | "statusCode"
  >,
): {
  blocked: string | null;
  file: string | null;
  line: number;
  column: number;
  policyDisposition: SecurityPolicyViolationEvent["disposition"];
  blockedApplicationBundle: boolean;
  sourceApplicationBundle: boolean;
  policySourceDirective: string | null;
  policyListsSelf: boolean;
  policyBlocksAllSources: boolean;
  policyHasNonceOrHash: boolean;
  policyUsesStrictDynamic: boolean;
  documentStatus: number | null;
} {
  const keyword = [
    "inline",
    "eval",
    "wasm-eval",
    "trusted-types-policy",
    "trusted-types-sink",
  ].find((value) => value === event.blockedURI);
  const scheme = keyword
    ? null
    : (/^[a-z][a-z0-9+.-]*:/i.exec(event.blockedURI)?.[0].toLowerCase() ??
      resourceScheme(event.blockedURI));
  const blocked =
    keyword ??
    (scheme === "http:" || scheme === "https:"
      ? describeUrl(event.blockedURI)
      : scheme);
  const file = describeUrl(event.sourceFile);
  const directives = event.originalPolicy
    .split(";")
    .map((directive) => directive.trim().toLowerCase().split(/\s+/));
  const sourceDirectives =
    event.effectiveDirective === "script-src-elem" ||
    event.effectiveDirective === "script-src-attr"
      ? [event.effectiveDirective, "script-src", "default-src"]
      : event.effectiveDirective === "script-src"
        ? ["script-src", "default-src"]
        : [];
  const matched = sourceDirectives
    .map((name) => directives.find(([directive]) => directive === name))
    .find((directive) => directive !== undefined);
  const [policySourceDirective = null, ...sources] = matched ?? [];
  return {
    blocked,
    file,
    line: event.lineNumber,
    column: event.columnNumber,
    policyDisposition: event.disposition,
    blockedApplicationBundle: isApplicationBundlePath(blocked),
    sourceApplicationBundle: isApplicationBundlePath(file),
    policySourceDirective,
    policyListsSelf: sources.includes("'self'"),
    policyBlocksAllSources:
      matched !== undefined &&
      (sources.length === 0 ||
        (sources.length === 1 && sources[0] === "'none'")),
    policyHasNonceOrHash: sources.some((source) =>
      /^'(?:nonce|sha256|sha384|sha512)-/.test(source),
    ),
    policyUsesStrictDynamic: sources.includes("'strict-dynamic'"),
    documentStatus: event.statusCode > 0 ? event.statusCode : null,
  };
}

export function handleCspViolation(
  logger: EndpointLogger,
  event: SecurityPolicyViolationEvent,
): void {
  const at = performance.now();
  recordApplicationScriptPolicyBlock(event, getCurrentOrigin(), at);
  if (
    event.isTrusted &&
    event.disposition === "enforce" &&
    event.effectiveDirective === "img-src" &&
    URL.canParse(event.blockedURI)
  ) {
    const url = new URL(event.blockedURI);
    if (url.origin === getCurrentOrigin()) {
      url.hash = "";
      imagePolicyBlocks.push({ url: url.href, at });
      if (imagePolicyBlocks.length > 8) {
        imagePolicyBlocks.shift();
      }
    }
  }
  const details = {
    source: "securitypolicyviolation",
    directive: event.effectiveDirective,
    ...describeCspViolation(event),
    browserTransportDetail: navigationTimingEvidence(),
  };
  const outcome = cspViolationOutcome(details.policyDisposition);
  if (outcome !== null) {
    logger.info(outcome, details);
    return;
  }
  logger.warn(`CSP blocked ${event.effectiveDirective}`, details);
}

/**
 * A report-only policy blocks nothing: the browser loaded and ran the
 * resource and only reported what an enforced policy would have stopped.
 * Prod 2026-12-19 05:37Z (dQWuD8RYO6UYw7xX and 6 sibling groups, 63
 * reports): one Windows Chrome tab on /story reported `script-src 'none'`
 * report-only violations for every app chunk while the page ran. We send no
 * Content-Security-Policy, so the policy came from the visitor's side (an
 * extension, proxy or tooling). Enforced violations stay warnings: those
 * did block a resource.
 */
export function cspViolationOutcome(
  disposition: SecurityPolicyViolationEvent["disposition"],
): typeof OperationalOutcome.CSP_REPORT_ONLY_VIOLATION | null {
  return disposition === "report"
    ? OperationalOutcome.CSP_REPORT_ONLY_VIOLATION
    : null;
}
