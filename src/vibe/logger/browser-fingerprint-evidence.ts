import {
  BRAVE_IOS_READER_INJECTOR,
  browserExtensionFailureKind,
  isForeignErrorSource,
  X_IOS_CONFIG_INJECTOR,
} from "./error-source";
import { MESSAGE_GIVEN_BACK } from "./error-monitor/client-log/constants";
import {
  type FingerprintField,
  fingerprintField,
  fingerprintFields,
  normalizeEndpointTemplate,
} from "./fingerprint-identity";
import type { LoggerMetadata } from "./types";

// "<path>/<METHOD>" (per endpoint) or "<METHOD> request" (network loss,
// one class across endpoints since 2026-11-30).
const BROWSER_TRANSPORT =
  /^\[client\] Endpoint transport failed: (?:[\w./[\]-]+\/(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)|(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) request)$/;
const BROWSER_CALL_FAILED =
  /^\[client\] Endpoint call failed: [\w./[\]-]+\/(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/;
const NON_JSON_RESPONSE = "[client] callApi: non-JSON response";
const RESOURCE_LOAD_PREFIX = "[client] Resource failed to load: ";
const CLIENT_UNCAUGHT_PREFIX = "[client] Uncaught error";
const CLIENT_REJECTION_PREFIX = "[client] Unhandled promise rejection";

interface BrowserFailureEvidenceRule {
  matches: (message: string) => boolean;
  evidence: (
    field: (key: string) => FingerprintField,
  ) => FingerprintField[] | undefined;
}

// Keep the first matching rule even when the report has insufficient evidence.
const browserFailureEvidenceRules: readonly BrowserFailureEvidenceRule[] = [
  {
    matches: (message) => BROWSER_TRANSPORT.test(message),
    evidence: (field) => {
      const kind = field("networkFailureKind");
      if (field("responseReceived") !== false || typeof kind !== "string") {
        return undefined;
      }
      return [
        kind,
        field("failurePhase"),
        field("preRequestFailure"),
        field("keepalive"),
        field("hiddenTabRecovered") === true,
        field("leadNetworkPattern") === "per-request-rotation",
      ];
    },
  },
  {
    // A hub that answered had the line and still missed the message: another
    // fault than a dead line. Route, timings and counts vary per person.
    matches: (message) => message === `[client] ${MESSAGE_GIVEN_BACK}`,
    evidence: (field) => {
      const answers = field("questionsAnswered");
      return typeof answers === "number"
        ? [field("operation"), answers > 0]
        : undefined;
    },
  },
  {
    matches: (message) => BROWSER_CALL_FAILED.test(message),
    evidence: (field) => {
      const kind = field("networkFailureKind");
      if (field("failurePhase") !== "response-body") {
        return undefined;
      }
      if (typeof kind === "string") {
        return [kind, "response-body", field("status"), field("keepalive")];
      }
      const key = field("errorKey");
      return field("responseReceived") === true && typeof key === "string"
        ? [
            "response",
            key,
            field("status"),
            field("causeKey"),
            field("responseTypeMissing") === true,
          ]
        : undefined;
    },
  },
  {
    matches: (message) => message === NON_JSON_RESPONSE,
    evidence: (field) => {
      const endpoint = normalizeEndpointTemplate(field("endpoint"));
      const status = field("status");
      const contentType = field("contentType");
      return endpoint && typeof status === "number"
        ? [
            endpoint,
            status,
            typeof contentType === "string"
              ? (contentType.split(";", 1)[0]?.trim().toLowerCase() ?? null)
              : null,
            field("responseType"),
            field("proxyTimingStage"),
            field("haUpstreamObserved") === true,
            field("hasVibeCors") === true,
            field("networkFilter"),
            field("redirected") === true,
          ]
        : undefined;
    },
  },
  {
    matches: (message) => message.startsWith(RESOURCE_LOAD_PREFIX),
    evidence: (field) => {
      const tag = field("tag");
      const failureKind = field("resourceFailureKind");
      if (typeof tag !== "string" || typeof failureKind !== "string") {
        return undefined;
      }
      const applicationBundle = field("applicationBundle") === true;
      const resourceOrigin = field("resourceOrigin");
      const responseStatus = field("responseStatus");
      const resourceOwner = field("resourceOwner");
      if (tag === "link" && resourceOwner === "Google Translate") {
        return [
          tag,
          resourceOwner,
          failureKind,
          responseStatus,
          field("responseSource"),
        ];
      }
      // A genuinely broken non-bundle same-origin asset (HTTP 4xx/5xx) keeps its
      // path so missing static images or broken media routes stay distinct.
      const brokenSameOriginAsset =
        !applicationBundle &&
        resourceOrigin === "same-origin" &&
        typeof responseStatus === "number" &&
        responseStatus >= 400
          ? (field("imageUrl") ?? field("resource"))
          : null;
      return [
        tag,
        applicationBundle,
        resourceOrigin,
        failureKind,
        responseStatus,
        field("responseSource"),
        field("recoveredLater"),
        field("recheckInterruptedBy"),
        field("foreignElement") === true,
        brokenSameOriginAsset,
      ];
    },
  },
];

export function browserFailureEvidenceRule(
  message: string,
): BrowserFailureEvidenceRule | undefined {
  return browserFailureEvidenceRules.find((rule) => rule.matches(message));
}

/**
 * Group foreign-source uncaught errors and unhandled rejections (browser
 * extensions, injected globals, opaque cross-origin scripts) by their
 * attributed source class instead of splitting one row per user extension ID,
 * minified error class name, or browser-specific error wording. Every report
 * is still persisted with its full metadata and stack trace.
 */
export function foreignSourceEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
): FingerprintField[] | undefined {
  if (
    !message.startsWith(CLIENT_UNCAUGHT_PREFIX) &&
    !message.startsWith(CLIENT_REJECTION_PREFIX)
  ) {
    return undefined;
  }
  const fields = fingerprintFields(metadata);
  const field = (key: string): FingerprintField =>
    fingerprintField(fields.get(key));
  const errorSource = field("errorSource");
  const translationFailure = field("chromeIosTranslationFailure");
  if (
    errorSource === "third-party-script" &&
    (translationFailure === "startup" ||
      translationFailure === "rejection" ||
      translationFailure === "recursion" ||
      translationFailure === "translate-html-request")
  ) {
    return ["browser-translator", "google", "chrome-ios", translationFailure];
  }
  if (typeof errorSource !== "string" || !isForeignErrorSource(errorSource)) {
    return undefined;
  }
  const source =
    field("source") ??
    (message.startsWith(CLIENT_REJECTION_PREFIX)
      ? "unhandledrejection"
      : "window.onerror");
  if (errorSource === "browser-extension") {
    const scheme =
      field("extensionScheme") ??
      ((): string | null => {
        const origin = field("extensionOrigin");
        if (typeof origin !== "string") {
          return null;
        }
        const colon = origin.indexOf("://");
        return colon > 0 ? origin.slice(0, colon) : null;
      })();
    // A known extension keeps its own row (MetaMask vs Urban VPN stay
    // distinguishable); unknown ids collapse per scheme so one row per user
    // extension cannot pile up.
    const identity = [
      "browser-extension",
      source,
      field("extensionName") ?? scheme,
    ];
    const failure = browserExtensionFailureKind(message);
    return failure ? [...identity, failure] : identity;
  }
  if (errorSource === "injected-global") {
    const global = field("injectedGlobal");
    const injector = field("injectedBy");
    const identity = ["injected-global", source, global];
    if (
      (global === "CONFIG" && injector === X_IOS_CONFIG_INJECTOR) ||
      (global === "__firefox__" && injector === BRAVE_IOS_READER_INJECTOR)
    ) {
      return [...identity, injector];
    }
    return identity;
  }
  // The hint is a small closed set of likely causes; keep it in the key so a
  // missing-CORS script is never merged with a WebView/extension injection.
  return ["opaque-cross-origin", source, field("opaqueErrorHint")];
}

/**
 * Web Storage disabled by the browser (src/vibe/ui/web/lib/storage.ts): one
 * row per environment (named in the message), area and failure kind. The
 * route and the first key that touched storage are per page view and stay
 * only on the stored sample.
 */
const STORAGE_DISABLED =
  /^\[client\] \[storage\] (localStorage|sessionStorage) disabled by the browser \(([\w-]+)\)/;

export function storageDisabledEvidence(
  message: string,
  metadata: readonly LoggerMetadata[],
): FingerprintField[] | undefined {
  const match = STORAGE_DISABLED.exec(message);
  if (!match) {
    return undefined;
  }
  const fields = fingerprintFields(metadata);
  const field = (key: string): FingerprintField =>
    fingerprintField(fields.get(key));
  return [
    match[1] ?? null,
    match[2] ?? null,
    field("errorName"),
    field("disabledAreas"),
  ];
}
