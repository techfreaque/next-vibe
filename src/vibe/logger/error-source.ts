/**
 * Source attribution for uncaught browser errors. Pure (no DOM access) so it
 * runs in tests and on the server alike.
 *
 * In-app browsers, iOS Firefox reader mode, wallet extensions and Dark Reader
 * inject scripts into our page; their failures reach window.onerror like
 * ours. They are always reported (never dropped or downgraded), tagged with
 * an `errorSource` so a triager sees at a glance they are not our bundle, and
 * grouped into one error_logs row per class instead of one per route.
 */

export const ERROR_SOURCES = [
  /** Top frame is one of our script chunks (same origin). */
  "our-bundle",
  /** A chrome-/moz-/safari-extension:// frame or file, or only WebKit user scripts. */
  "browser-extension",
  /** The message names a global that only an injected script defines. */
  "injected-global",
  /** "Script error." with no file/line: a cross-origin script hid its detail. */
  "opaque-cross-origin",
  /** A cross-origin script that reported in full (crossorigin attribute). */
  "third-party-script",
  /** Inline script, page document, or no usable location. */
  "inline-or-unknown",
] as const;

export type ErrorSource = (typeof ERROR_SOURCES)[number];

/**
 * Classes that are never our code: their reports group across routes (the
 * route stays on the row as metadata, it just doesn't split the fingerprint).
 */
export const FOREIGN_ERROR_SOURCES: ReadonlySet<ErrorSource> = new Set([
  "browser-extension",
  "injected-global",
  "opaque-cross-origin",
]);

/** True for an `errorSource` metadata value naming a foreign class. */
export function isForeignErrorSource(value: string | undefined): boolean {
  return FOREIGN_ERROR_SOURCES.has(
    ERROR_SOURCES.find((source) => source === value) ?? "our-bundle",
  );
}

export function scriptProxyFromFrame(
  topFrameUrl: string | null | undefined,
): "hammerhead" | "rewritten-script-url" | null {
  if (!topFrameUrl) {
    return null;
  }
  try {
    const { pathname } = new URL(topFrameUrl);
    if (pathname === "/rh-svc/hammerhead") {
      return "hammerhead";
    }
    // Proxies can encode the original script behind a session and resource
    // descriptor, sometimes rewriting the embedded protocol too.
    return /^\/[^/!]+!s![\w-]+\/(?:https?|_\w+):\/\//i.test(pathname)
      ? "rewritten-script-url"
      : null;
  } catch {
    return null;
  }
}

/** A bounded diagnostic for extension errors that have distinct causes. */
export function browserExtensionFailureKind(message: string): string | null {
  if (
    /Cannot read properties of (?:undefined|null) \(reading ['"]onMessage['"]\)/i.test(
      message,
    )
  ) {
    return "runtime-on-message-unavailable";
  }
  if (/\bExtension context invalidated\b/i.test(message)) {
    return "extension-context-invalidated";
  }
  return null;
}

/**
 * Globals that only injected scripts define, with who injects them. Matched
 * as a whole identifier in the error message. Keep this list small: only
 * names seen in our prod error log or documented injectors.
 */
export const INJECTED_GLOBALS: readonly {
  readonly name: string;
  readonly injector: string;
}[] = [
  {
    name: "__firefox__",
    injector: "Firefox for iOS (reader mode / page scripts)",
  },
  { name: "__gCrWeb", injector: "Chrome for iOS (WKWebView bridge)" },
  { name: "ethereum", injector: "crypto wallet extension (window.ethereum)" },
  { name: "DarkReader", injector: "Dark Reader extension" },
  {
    name: "webkit.messageHandlers",
    injector: "iOS in-app browser (WKWebView)",
  },
  {
    // Our code never names it: a script that hides an automated browser
    // defined it a second time (prod o2e2Z_EHQNAZubU7).
    name: "webdriver",
    injector: "automated browser that hides itself",
  },
];

/**
 * Well-known browser extension IDs seen in prod error logs or widely installed
 * browser tooling. Used only for human-readable attribution alongside the raw
 * `extensionOrigin` (never to suppress or drop a report).
 */
export const KNOWN_BROWSER_EXTENSIONS: Readonly<Record<string, string>> = {
  nkbihfbeogaeaoehlefnkodbefgpgknn: "MetaMask",
  eppiocemhmnlbhjplcgkofciiegomcon: "Urban VPN Proxy",
  bfnaelmomeimhlpmgjnjophhpkkoljpa: "Phantom",
  acmacodkjbdgmoleebolmdjonilkdbch: "Rabby Wallet",
  hnfanknocfeofbddgcijnmhnfnkdnaad: "Coinbase Wallet",
  kbfnbcaeplbcioakkpcpgfkobkghlhen: "Grammarly",
  nngceckbapebfimnlniiiahkandclblb: "Bitwarden",
  aeblfdkhhhdcdjpifhhbdiojplfjncoa: "1Password",
  hdokiejnpimakedhajhdlcegeplioahd: "LastPass",
  eimadpbcbfnmbkopoojfekhnkhdbieeh: "Dark Reader",
  cfhdojbkjhnklbpkdaibdccddilifddb: "Adblock Plus",
  cjpalhdlnbpafiamejdnhcphjbkeiagm: "uBlock Origin",
};

export interface ErrorSourceInput {
  message: string;
  /** ErrorEvent.filename (may be empty). */
  filename?: string | null;
  /** ErrorEvent.lineno (0 when unknown). */
  lineno?: number | null;
  stack?: string | null;
  /** Origin of the page (e.g. "https://unbottled.ai"). */
  pageOrigin: string;
  /** Full URL of the current page, to recognise inline/document frames. */
  pageUrl?: string | null;
  /** Original HTML document URL, before client-side navigation. */
  navigationUrl?: string | null;
  iosBrave?: boolean;
  iosGlassiu?: boolean;
  xIosEmbeddedBrowser?: boolean;
  iosChrome?: boolean;
  chromeIosGoogleTranslateFrame?: "present" | "seen-on-document";
}

type ChromeIosTranslationFailure =
  | "startup"
  | "rejection"
  | "recursion"
  | "translate-html-request";

export interface ErrorSourceResult {
  errorSource: ErrorSource;
  /** The injected global the message names (injected-global only). */
  injectedGlobal: string | null;
  /** Who injects it, human-readable (injected-global only). */
  injectedBy: string | null;
  /** Extension origin (browser-extension only). */
  extensionOrigin: string | null;
  /** Extension URL scheme (e.g. "chrome-extension", "moz-extension"). */
  extensionScheme: string | null;
  /** Which event field supplied the extension URL. */
  extensionUrlEvidence: "stack-url" | "event-filename" | null;
  /** Human-readable extension name when the ID is known (browser-extension only). */
  extensionName: string | null;
  /** Top stack frame URL (or the event file) the classification used. */
  topFrameUrl: string | null;
  /** Confirmed Chrome iOS page translator script signature. */
  chromeIosTranslationFailure?: ChromeIosTranslationFailure;
  /** Document frames matched the Google Translate HTML request rejection. */
  chromeIosTranslateHtmlRejected?: true;
  /** Whether the translator frame is still present in this document. */
  chromeIosGoogleTranslateFrame?: ErrorSourceInput["chromeIosGoogleTranslateFrame"];
  /**
   * Chrome iOS error with a known translator message that matched no
   * translator signature: which check failed, so the row explains itself.
   */
  chromeIosTranslatorMiss?: string;
}

/**
 * WebKit names scripts that the browser app or an extension put into the page
 * `user-script:<number>`. A script of the page never has such a location (prod
 * 3Z3S3ncvm0N5YFg5: the ad blocker of Aloha Browser for iOS).
 */
export const WEBKIT_USER_SCRIPT_SCHEME = "user-script";
const WEBKIT_USER_SCRIPT_FRAME =
  /^[^@()]*@user-script:\d{1,8}:\d{1,8}:\d{1,8}$/;

/** Every frame is such a script: nothing of ours called it. */
export function isUserScriptOnlyStack(stack: string): boolean {
  return stack
    .trim()
    .split("\n")
    .every((line) => WEBKIT_USER_SCRIPT_FRAME.test(line.trim()));
}

const EXTENSION_URL =
  /(((?:chrome|moz|safari|safari-web|ms-browser)-extension):\/\/([^/\s)]+))/;
/** First extension origin in a stack or resource URL. */
export function extensionOrigin(stack: string | undefined): string | null {
  return EXTENSION_URL.exec(stack ?? "")?.[1] ?? null;
}

/** First http(s) URL with :line:col in a V8 / JSC / SpiderMonkey stack. */
const STACK_FRAME_URL = /(https?:\/\/[^\s()]+?):\d+(?::\d+)?(?=[\s)]|$)/;
const SCRIPT_PATH =
  /(?:^\/_next\/|^\/@fs\/|^\/@vite\/|^\/@id\/|^\/node_modules\/|^\/src\/|\.(?:m?js|tsx?|jsx)$)/;
const MISSING_WEBVIEW_BRIDGE =
  /^(?:WebViewJavascriptBridge is not defined|Can't find variable: WebViewJavascriptBridge)$/;
export const X_IOS_CONFIG_INJECTOR = "X iOS embedded browser user script";
const WEBKIT_GAP_FILLER_STACK =
  /^updateGapFiller@(https?:\/\/[^\s]+):\d+:\d+\r?\nupdateFooterPositions@\1:\d+:\d+\r?\n@user-script:\d+:\d+:\d+\s*$/;
export const BRAVE_IOS_READER_INJECTOR = "Brave for iOS reader script";
const BRAVE_IOS_READER_ERRORS = new Set([
  "undefined is not an object (evaluating 'window.__firefox__.reader')",
  "Can't find variable: __firefox__",
]);
const WEBKIT_GLOBAL_DOCUMENT_FRAME =
  /^global code@(https?:\/\/[^\s]+):\d+:\d+\s*$/;
const GLASSIU_USERSCRIPT_INJECTOR = "Glassiu iOS userscript bridge";
const GLASSIU_MENU_TIMEOUT = "sparkGM timeout: GM.registerMenuCommand";
const WEBKIT_ANONYMOUS_DOCUMENT_FRAME = /^@(https?:\/\/[^\s]+):\d+:\d+\s*$/;
// Google Translate ships minified builds whose function names change between
// releases (TE_20261214 used uh/th/Yr/As and Dk/Bk, the next one xh/wh/hs/Ks
// and Fk/Dk, Ei/Hi). The shapes below match the frame layout with any short
// minified name: URL-less frames only exist for injected or evaluated code,
// so none of these shapes can come from our bundle.
const MIN_NAME = "[A-Za-z_$][\\w$]{0,2}";
const CHROME_IOS_TRANSLATOR_STARTUP = new RegExp(
  `^(?:${MIN_NAME}@\\r?\\n){4}@\\r?\\n@\\r?\\nanonymous@\\r?\\n@(https?:\\/\\/[^\\s]+):\\d+:\\d+\\s*$`,
);
const CHROME_IOS_TRANSLATOR_REJECTION = new RegExp(
  `^@\\r?\\n@\\r?\\n@\\r?\\n${MIN_NAME}@\\r?\\n@\\r?\\n@\\r?\\nPromise@\\[native code\\]\\r?\\n${MIN_NAME}@\\r?\\n${MIN_NAME}@(?:\\r?\\n@){4}\\s*$`,
);
const CHROME_IOS_TRANSLATOR_NESTED_REJECTION = new RegExp(
  `^(?:@\\r?\\n${MIN_NAME}@\\r?\\n@\\r?\\n@\\r?\\nPromise@\\[native code\\]\\r?\\n${MIN_NAME}@\\r?\\n){3}${MIN_NAME}@(?:\\r?\\n@){4}\\s*$`,
);
const CHROME_IOS_TRANSLATOR_SHORT_REJECTION = new RegExp(
  `^@\\r?\\n${MIN_NAME}@\\r?\\n@\\s*$`,
);
// Google Translate element TE_20261214 returns Error("Ma") when its
// translateHtml request fails. The localized module can shift the first
// frame's line, but both generator frames and the call column stay fixed.
const CHROME_IOS_TRANSLATE_HTML_REJECTION =
  /^@(https?:\/\/[^\s]+):\d+:352\r?\nEi@\1:203:221\r?\n@\1:204:338\s*$/;
// Two minified functions calling each other until the stack overflows: the
// same pair alternates at least five times. The anonymous frames above it
// depend on where the stack limit hit (prod: 1 to 5), so they are not counted.
const CHROME_IOS_TRANSLATOR_RECURSION = new RegExp(
  `^@(?:\\r?\\n@)*\\r?\\n(${MIN_NAME})@\\r?\\n(?!\\1@)(${MIN_NAME})@(?:\\r?\\n\\1@\\r?\\n\\2@){4,}(?:\\r?\\n\\1@)?\\s*$`,
);
const TRANSLATOR_PROPERTY_ERROR =
  "undefined is not an object (evaluating 'a.L')";

/**
 * The Google Translate element's short coded rejection: `Error: Ma` (its
 * translateHtml request failed) or `Error: Na`, raised from three minified
 * frames (`@ / Ei@ / @`). Chrome for iOS reports the frames with the
 * document URL; the Google app for iOS reports them unlocated (prod
 * ryE7AyVewiMC6493 12-19, cross-realm Error on a translated-ltr page).
 * Our bundles never throw these codes.
 */
export function isGoogleTranslateShortRejection(
  message: string,
  stack: string,
): boolean {
  return (
    (message === "Error: Na" || message === "Error: Ma") &&
    CHROME_IOS_TRANSLATOR_SHORT_REJECTION.test(stack)
  );
}

export function isChromeIosTranslationMessage(message: string): boolean {
  return (
    message === "ra" ||
    message === "Error: ra" ||
    message === "Maximum call stack size exceeded." ||
    message === "RangeError: Maximum call stack size exceeded." ||
    message === "Error: Na" ||
    message === "Error: Ma`prod" ||
    message === TRANSLATOR_PROPERTY_ERROR ||
    message === `TypeError: ${TRANSLATOR_PROPERTY_ERROR}`
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const INJECTED_GLOBAL_PATTERNS = INJECTED_GLOBALS.map((global) => ({
  ...global,
  pattern: new RegExp(`(?<![\\w$])${escapeRegExp(global.name)}(?![\\w$])`),
}));

/**
 * Friendly Social Browser (iOS) injects its media script under a per-install
 * numbered global, `window.__<n>_Friendly` (prod OEpaJOpmfZc7_xsf 2026-12-18:
 * `mediaPlayerBridge.resumePlayingInBackground` read before the host set it,
 * one document frame at 1:66 on /story). The app defines no such global.
 */
export const FRIENDLY_IOS_INJECTED_GLOBAL = "__<n>_Friendly";
/**
 * An Android in-app browser (WebView host app) evaluates its own auto-fill and
 * CSS-injection helpers in our page through evaluateJavascript and reads its
 * bridge global before it exists (prod CfqKplnloSywa4zA / Bv_Mwc5RPWrPTGEG
 * 2026-12-18: `execute_auto_fill` and `needInjectCss` at `<anonymous>:1:N` on
 * /story, Android 15 WebView "Version/4.0"). Neither global exists in our code.
 * Only attributed when every stack frame is evaluated code (`<anonymous>`), so a
 * bundle frame naming the same identifier stays ours.
 */
export const ANDROID_WEBVIEW_HOST_INJECTOR =
  "Android in-app browser WebView (host auto-fill / CSS script)";
const ANDROID_WEBVIEW_HOST_GLOBAL =
  /^(swbrowser|xbrowser|zaloJSV2) is not defined$/;
const EVALUATED_FRAME = /^\s*at (?:[\w$.]+ \()?<anonymous>:\d+:\d+\)?\s*$/;

function androidWebViewHostGlobal(
  message: string,
  stack: string,
): string | null {
  const name = ANDROID_WEBVIEW_HOST_GLOBAL.exec(message)?.[1];
  if (!name) {
    return null;
  }
  const frames = stack.split(/\r?\n/).filter((line) => /^\s*at /.test(line));
  return frames.length > 0 && frames.every((line) => EVALUATED_FRAME.test(line))
    ? name
    : null;
}

const FRIENDLY_IOS_GLOBAL = /(?<![\w$])__\d+_Friendly(?![\w$])/;

function findInjectedGlobal(
  message: string,
): (typeof INJECTED_GLOBALS)[number] | null {
  for (const global of INJECTED_GLOBAL_PATTERNS) {
    if (global.pattern.test(message)) {
      return global;
    }
  }
  if (FRIENDLY_IOS_GLOBAL.test(message)) {
    return {
      name: FRIENDLY_IOS_INJECTED_GLOBAL,
      injector: "Friendly Social Browser for iOS (media script)",
    };
  }
  return null;
}

function parseUrl(raw: string, base: string): URL | null {
  try {
    return new URL(raw, base);
  } catch {
    return null;
  }
}

function stripHash(url: string): string {
  const hash = url.indexOf("#");
  return hash === -1 ? url : url.slice(0, hash);
}

function stripQueryAndHash(url: string): string {
  const query = url.indexOf("?");
  const hash = url.indexOf("#");
  const cut = query === -1 ? hash : hash === -1 ? query : Math.min(query, hash);
  return cut === -1 ? url : url.slice(0, cut);
}

function chromeIosTranslationFailure(
  input: ErrorSourceInput,
  stack: string,
  filename: string,
): ChromeIosTranslationFailure | undefined {
  if (!input.chromeIosGoogleTranslateFrame) {
    return undefined;
  }
  const eventFile = filename ? parseUrl(filename, input.pageOrigin) : null;
  if (
    eventFile &&
    (eventFile.origin !== input.pageOrigin ||
      SCRIPT_PATH.test(eventFile.pathname))
  ) {
    return undefined;
  }
  if (input.message === "ra") {
    const startupFrame = CHROME_IOS_TRANSLATOR_STARTUP.exec(stack)?.[1];
    const documentUrl = startupFrame
      ? parseUrl(startupFrame, input.pageOrigin)
      : null;
    if (
      documentUrl?.origin === input.pageOrigin &&
      !SCRIPT_PATH.test(documentUrl.pathname) &&
      stripHash(documentUrl.href) === stripHash(eventFile?.href ?? "")
    ) {
      return "startup";
    }
  }
  if (
    ((input.message === TRANSLATOR_PROPERTY_ERROR ||
      input.message === `TypeError: ${TRANSLATOR_PROPERTY_ERROR}`) &&
      CHROME_IOS_TRANSLATOR_REJECTION.test(stack)) ||
    isGoogleTranslateShortRejection(input.message, stack) ||
    (input.message === "Error: Ma`prod" &&
      CHROME_IOS_TRANSLATOR_NESTED_REJECTION.test(stack))
  ) {
    return "rejection";
  }
  if (
    input.message === "Maximum call stack size exceeded." &&
    CHROME_IOS_TRANSLATOR_RECURSION.test(stack)
  ) {
    return "recursion";
  }
  return undefined;
}

/**
 * Why a Chrome iOS error carrying a translator message was not attributed to
 * the translator (prod DvcuL4txE3uSkOKp: a startup "ra" with the exact
 * startup stack and a translate frame marker on the row stayed
 * "inline-or-unknown"). Lists every input the signatures read.
 */
function chromeIosTranslatorMiss(
  input: ErrorSourceInput,
  stack: string,
  filename: string,
): string | undefined {
  if (!input.iosChrome || !isChromeIosTranslationMessage(input.message)) {
    return undefined;
  }
  const eventFile = filename ? parseUrl(filename, input.pageOrigin) : null;
  const startupFrame = CHROME_IOS_TRANSLATOR_STARTUP.exec(stack)?.[1];
  const startupUrl = startupFrame
    ? parseUrl(startupFrame, input.pageOrigin)
    : null;
  return [
    `frame:${input.chromeIosGoogleTranslateFrame ?? "absent"}`,
    `eventFile:${eventFile === null ? (filename ? "unparseable" : "none") : eventFile.origin === input.pageOrigin ? "page-origin" : "foreign-origin"}`,
    `startupShape:${startupFrame ? "match" : "no"}`,
    `startupUrl:${startupUrl === null ? "none" : stripHash(startupUrl.href) === stripHash(eventFile?.href ?? "") ? "same-as-event" : "differs"}`,
    `stackLines:${stack ? stack.split(/\r?\n/).length : 0}`,
  ].join(";");
}

/** Classify where an uncaught browser error came from. */
export function classifyErrorSource(
  input: ErrorSourceInput,
): ErrorSourceResult {
  const filename = input.filename ?? "";
  const stack = input.stack ?? "";
  const frameUrl = STACK_FRAME_URL.exec(stack)?.[1] ?? null;
  const topFrameUrl = frameUrl ?? (filename || null);
  const base: ErrorSourceResult = {
    errorSource: "inline-or-unknown",
    injectedGlobal: null,
    injectedBy: null,
    extensionOrigin: null,
    extensionScheme: null,
    extensionUrlEvidence: null,
    extensionName: null,
    topFrameUrl,
  };

  const extensionStackMatch = EXTENSION_URL.exec(stack);
  const extensionMatch = extensionStackMatch ?? EXTENSION_URL.exec(filename);
  if (extensionMatch?.[1]) {
    const scheme = extensionMatch[2] ?? null;
    const extensionId = extensionMatch[3]?.toLowerCase() ?? "";
    const extensionName = KNOWN_BROWSER_EXTENSIONS[extensionId] ?? null;
    return {
      ...base,
      errorSource: "browser-extension",
      extensionOrigin: extensionMatch[1],
      extensionScheme: scheme,
      extensionUrlEvidence: extensionStackMatch
        ? "stack-url"
        : "event-filename",
      extensionName,
    };
  }

  if (isUserScriptOnlyStack(stack)) {
    return {
      ...base,
      errorSource: "browser-extension",
      extensionOrigin: WEBKIT_USER_SCRIPT_SCHEME,
      extensionScheme: WEBKIT_USER_SCRIPT_SCHEME,
    };
  }

  if (
    input.iosChrome &&
    (input.message === "Ma" || input.message === "Error: Ma")
  ) {
    const frame = CHROME_IOS_TRANSLATE_HTML_REJECTION.exec(stack)?.[1];
    const documentUrl = frame ? parseUrl(frame, input.pageOrigin) : null;
    const documentPath = stripQueryAndHash(documentUrl?.href ?? "");
    const documentPaths = [input.pageUrl, input.navigationUrl]
      .map((url) => stripQueryAndHash(url ?? ""))
      .filter(Boolean);
    if (
      documentUrl?.origin === input.pageOrigin &&
      !SCRIPT_PATH.test(documentUrl.pathname) &&
      documentPaths.includes(documentPath)
    ) {
      return {
        ...base,
        errorSource: "third-party-script",
        chromeIosTranslateHtmlRejected: true,
        chromeIosGoogleTranslateFrame: input.chromeIosGoogleTranslateFrame,
        // The translator's own request promise: exactly its three inline
        // frames in this document (no frame of ours can follow, the pattern
        // is anchored) and its frame still in the page (prod
        // R6noDM31BKm-104y 12-19 19:10: Chrome iOS 156, visible, online,
        // zero application frames). Without the frame marker it stays the
        // error it was.
        ...(input.chromeIosGoogleTranslateFrame === "present"
          ? { chromeIosTranslationFailure: "translate-html-request" as const }
          : {}),
      };
    }
  }

  const translationFailure = chromeIosTranslationFailure(
    input,
    stack,
    filename,
  );
  if (translationFailure) {
    return {
      ...base,
      errorSource: "third-party-script",
      chromeIosTranslationFailure: translationFailure,
      chromeIosGoogleTranslateFrame: input.chromeIosGoogleTranslateFrame,
    };
  }
  const translatorMiss = chromeIosTranslatorMiss(input, stack, filename);
  if (translatorMiss) {
    base.chromeIosTranslatorMiss = translatorMiss;
  }

  if (input.iosGlassiu && input.message === GLASSIU_MENU_TIMEOUT) {
    const frame = WEBKIT_ANONYMOUS_DOCUMENT_FRAME.exec(stack)?.[1];
    const documentUrl = frame ? parseUrl(frame, input.pageOrigin) : null;
    const page = input.pageUrl
      ? parseUrl(input.pageUrl, input.pageOrigin)
      : null;
    if (
      documentUrl?.origin === input.pageOrigin &&
      !SCRIPT_PATH.test(documentUrl.pathname) &&
      stripHash(documentUrl.href) === stripHash(page?.href ?? "")
    ) {
      return {
        ...base,
        errorSource: "injected-global",
        injectedGlobal: "sparkGM",
        injectedBy: GLASSIU_USERSCRIPT_INJECTOR,
      };
    }
  }

  // Both functions report the original document URL even after client
  // navigation. The third frame identifies the WebKit user-script caller.
  if (input.message === "Can't find variable: CONFIG") {
    const gapFillerDocument = WEBKIT_GAP_FILLER_STACK.exec(stack)?.[1];
    if (gapFillerDocument) {
      const documentUrl = parseUrl(gapFillerDocument, input.pageOrigin);
      const eventUrl = filename ? parseUrl(filename, input.pageOrigin) : null;
      if (
        documentUrl?.origin === input.pageOrigin &&
        !SCRIPT_PATH.test(documentUrl.pathname) &&
        (!filename ||
          stripHash(eventUrl?.href ?? "") === stripHash(documentUrl.href))
      ) {
        return {
          ...base,
          errorSource: "injected-global",
          injectedGlobal: "CONFIG",
          injectedBy: input.xIosEmbeddedBrowser
            ? X_IOS_CONFIG_INJECTOR
            : "WebKit user script",
        };
      }
    }
  }

  // Before the location checks: iOS in-app scripts report the page URL (our
  // origin) as their file, so the location alone would look like ours.
  const webViewHostGlobal = androidWebViewHostGlobal(input.message, stack);
  if (webViewHostGlobal) {
    return {
      ...base,
      errorSource: "injected-global",
      injectedGlobal: webViewHostGlobal,
      injectedBy:
        webViewHostGlobal === "zaloJSV2"
          ? "Zalo in-app browser (Android WebView bridge)"
          : ANDROID_WEBVIEW_HOST_INJECTOR,
    };
  }

  const injected = findInjectedGlobal(input.message);
  if (injected) {
    let injectedBy = injected.injector;
    if (injected.name === "__firefox__" && input.iosBrave) {
      // The Firefox-compatible global by itself does not identify which
      // script accessed it. Brave's reader failure has one document frame.
      const documentFrame = WEBKIT_GLOBAL_DOCUMENT_FRAME.exec(stack)?.[1];
      const documentUrl = documentFrame
        ? parseUrl(documentFrame, input.pageOrigin)
        : null;
      const eventUrl = filename ? parseUrl(filename, input.pageOrigin) : null;
      const documentPath = stripQueryAndHash(documentUrl?.href ?? "");
      const eventPath = stripQueryAndHash(eventUrl?.href ?? "");
      const documentPaths = [input.pageUrl, input.navigationUrl]
        .map((url) => stripQueryAndHash(url ?? ""))
        .filter(Boolean);
      injectedBy =
        BRAVE_IOS_READER_ERRORS.has(input.message) &&
        documentUrl?.origin === input.pageOrigin &&
        !SCRIPT_PATH.test(documentUrl.pathname) &&
        (eventPath === documentPath ||
          (documentPaths.includes(documentPath) &&
            documentPaths.includes(eventPath)))
          ? BRAVE_IOS_READER_INJECTOR
          : "Brave for iOS (Firefox-compatible reader global)";
    }
    return {
      ...base,
      errorSource: "injected-global",
      injectedGlobal: injected.name,
      injectedBy,
    };
  }

  if (
    !filename &&
    !frameUrl &&
    !input.lineno &&
    /^script error\.?$/i.test(input.message.trim())
  ) {
    return { ...base, errorSource: "opaque-cross-origin" };
  }

  if (!topFrameUrl) {
    return base;
  }
  const url = parseUrl(topFrameUrl, input.pageOrigin);
  if (!url) {
    return base;
  }
  if (url.origin !== input.pageOrigin) {
    return { ...base, errorSource: "third-party-script" };
  }
  if (
    input.pageUrl &&
    stripHash(url.href) ===
      stripHash(parseUrl(input.pageUrl, input.pageOrigin)?.href ?? "")
  ) {
    // In-app hosts inject this native bridge into the document. An explicit
    // bundle or third-party frame still follows the normal location checks.
    if (MISSING_WEBVIEW_BRIDGE.test(input.message)) {
      return {
        ...base,
        errorSource: "injected-global",
        injectedGlobal: "WebViewJavascriptBridge",
        injectedBy: "In-app browser WebView bridge",
      };
    }
    return base;
  }
  return SCRIPT_PATH.test(url.pathname)
    ? { ...base, errorSource: "our-bundle" }
    : base;
}

/**
 * #441: a Flight error chunk. #419: the server did not finish a Suspense
 * boundary. React hangs the server's digest on both. A #419 with status
 * "empty" had no failing component: its document ended before the boundary.
 */
const SERVER_RENDER_ERROR = /^Minified React error #(?:419|441);/;

/** Record whether a masked Flight error can be joined to a server render row. */
export function serverRenderErrorEvidence(error: Error):
  | {
      digest?: string;
      serverRenderDigestStatus: "numeric" | "empty" | "unattached" | "redacted";
    }
  | undefined {
  if (!SERVER_RENDER_ERROR.test(error.message)) {
    return undefined;
  }
  // The decoder attaches the digest property for an error chunk. A serialized
  // Error value can produce the same message without attaching that property.
  if (!("digest" in error) || !Object.hasOwn(error, "digest")) {
    return { serverRenderDigestStatus: "unattached" };
  }
  const digest = error.digest;
  if (digest === undefined || digest === null || digest === "") {
    return { serverRenderDigestStatus: "empty" };
  }
  if (typeof digest === "string" && /^\d{1,12}$/.test(digest)) {
    return { digest, serverRenderDigestStatus: "numeric" };
  }
  // Non-numeric values can carry redirect paths.
  return { serverRenderDigestStatus: "redacted" };
}

/** "Uncaught error [injected-global: __firefox__]: ..." style message tag. */
export function errorSourceTag(result: ErrorSourceResult): string | null {
  switch (result.errorSource) {
    case "injected-global": {
      const name = result.injectedGlobal ?? "?";
      if (result.injectedBy === X_IOS_CONFIG_INJECTOR) {
        return `[injected-global: ${name} (X iOS)]`;
      }
      if (result.injectedBy === BRAVE_IOS_READER_INJECTOR) {
        return `[injected-global: ${name} (Brave iOS reader)]`;
      }
      if (result.injectedBy === GLASSIU_USERSCRIPT_INJECTOR) {
        return `[injected-global: ${name} (Glassiu iOS)]`;
      }
      return `[injected-global: ${name}]`;
    }
    case "browser-extension": {
      const origin = result.extensionOrigin ?? "?";
      return result.extensionName
        ? `[browser-extension: ${result.extensionName} (${origin})]`
        : `[browser-extension: ${origin}]`;
    }
    case "opaque-cross-origin":
      return "[opaque-cross-origin]";
    case "third-party-script":
      return result.chromeIosTranslationFailure ||
        result.chromeIosTranslateHtmlRejected
        ? "[third-party-script: Google Translate for Chrome iOS]"
        : null;
    case "our-bundle":
    case "inline-or-unknown":
      return null;
    default: {
      const exhaustive: never = result.errorSource;
      return exhaustive;
    }
  }
}
