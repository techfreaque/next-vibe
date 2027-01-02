/**
 * Source attribution for uncaught browser errors, with the exact messages
 * from the prod error log (2026-11-25 07:03-07:09 UTC).
 */

import { describe, expect, it } from "bun:test";

import {
  ANDROID_WEBVIEW_HOST_INJECTOR,
  classifyErrorSource,
  type ErrorSourceInput,
  errorSourceTag,
  isForeignErrorSource,
  serverRenderErrorEvidence,
} from "./error-source";

const pageOrigin = "https://unbottled.ai";
const pageUrl = "https://unbottled.ai/en-US/threads/private";

it("keeps the digest of a Suspense boundary the server did not finish (prod rqkt0h1u1WSc1q2v)", () => {
  const error = new Error("Minified React error #419; visit react.dev");
  expect(
    serverRenderErrorEvidence(Object.assign(error, { digest: "2951" })),
  ).toEqual({ digest: "2951", serverRenderDigestStatus: "numeric" });
  expect(
    serverRenderErrorEvidence(Object.assign(error, { digest: undefined })),
  ).toEqual({ serverRenderDigestStatus: "empty" });
});

it("distinguishes Flight error value shapes without retaining redirect data", () => {
  const message = "Minified React error #441; see the React error decoder";
  expect(
    serverRenderErrorEvidence(
      Object.assign(new Error(message), { digest: "112233" }),
    ),
  ).toEqual({ digest: "112233", serverRenderDigestStatus: "numeric" });
  expect(
    serverRenderErrorEvidence(
      Object.assign(new Error(message), { digest: undefined }),
    ),
  ).toEqual({ serverRenderDigestStatus: "empty" });
  expect(serverRenderErrorEvidence(new Error(message))).toEqual({
    serverRenderDigestStatus: "unattached",
  });
  expect(
    serverRenderErrorEvidence(
      Object.assign(new Error(message), {
        digest: "NEXT_REDIRECT;/private;307;",
      }),
    ),
  ).toEqual({ serverRenderDigestStatus: "redacted" });
  expect(
    serverRenderErrorEvidence(
      Object.assign(new Error("Other error"), { digest: "112233" }),
    ),
  ).toBeUndefined();
});

function classify(
  message: string,
  extra: Pick<
    ErrorSourceInput,
    | "filename"
    | "lineno"
    | "navigationUrl"
    | "stack"
    | "iosBrave"
    | "iosChrome"
    | "iosGlassiu"
    | "xIosEmbeddedBrowser"
    | "chromeIosGoogleTranslateFrame"
  > = {},
): ReturnType<typeof classifyErrorSource> {
  return classifyErrorSource({ message, pageOrigin, pageUrl, ...extra });
}

describe("classifyErrorSource", () => {
  it("classifies the translator's own HTML request rejection when its frame is present (prod R6noDM31BKm-104y)", () => {
    const stack = `@${pageUrl}:513:352\nEi@${pageUrl}:203:221\n@${pageUrl}:204:338`;
    const props = {
      stack,
      iosChrome: true,
      chromeIosGoogleTranslateFrame: "present" as const,
    };
    const report = classify("Error: Ma", props);
    expect(report.errorSource).toBe("third-party-script");
    expect(report.chromeIosTranslationFailure).toBe("translate-html-request");
    // Without the frame marker: attributed, but still the error it was.
    expect(
      classify("Error: Ma", { stack, iosChrome: true })
        .chromeIosTranslationFailure,
    ).toBeUndefined();
    expect(
      classify("Error: Ma", {
        ...props,
        chromeIosGoogleTranslateFrame: "seen-on-document",
      }).chromeIosTranslationFailure,
    ).toBeUndefined();
    // A frame of ours in the stack: never the translator's own promise.
    const withApp = classify("Error: Ma", {
      ...props,
      stack: `${stack}\nrender@${pageOrigin}/_next/static/chunks/app.js:1:19`,
    });
    expect(withApp.chromeIosTranslationFailure).toBeUndefined();
    expect(withApp.chromeIosTranslateHtmlRejected).toBeUndefined();
  });

  it("attributes a Chrome iOS HTML translation rejection without a DOM marker", () => {
    const stack = `@${pageUrl}:520:352\nEi@${pageUrl}:203:221\n@${pageUrl}:204:338`;
    const props = { stack, iosChrome: true };
    const report = classify("Error: Ma", props);
    expect(report.chromeIosTranslateHtmlRejected).toBe(true);
    expect(report.chromeIosTranslationFailure).toBeUndefined();
    expect(classify("Ma", props).chromeIosTranslateHtmlRejected).toBe(true);
    expect(
      classify("Ma", { ...props, chromeIosGoogleTranslateFrame: "seen-on-document" })
        .chromeIosGoogleTranslateFrame,
    ).toBe("seen-on-document");
    expect(errorSourceTag(report)).toContain("Google Translate for Chrome iOS");
    expect(classify("Error: Ma", { stack }).errorSource).toBe("inline-or-unknown");
    expect(classify("Error: Na", props).errorSource).toBe("inline-or-unknown");
    expect(
      classify("Error: Ma", { ...props, stack: stack.replace(":203:221", ":203:222") })
        .errorSource,
    ).toBe("inline-or-unknown");
    expect(
      classify("Error: Ma", {
        ...props,
        stack: `${stack}\nrender@${pageOrigin}/_next/static/chunks/app.js:1:19`,
      }).chromeIosTranslateHtmlRejected,
    ).toBeUndefined();
    expect(
      classify("Error: Ma", {
        ...props,
        stack: stack.replaceAll(pageUrl, `${pageOrigin}/en-US/story`),
      }).chromeIosTranslateHtmlRejected,
    ).toBeUndefined();
    // WebKit omits query strings from injected document stack frames (prod xYVp8X7MKZgjbvuY).
    const withQuery = classifyErrorSource({
      message: "Error: Ma",
      pageOrigin,
      pageUrl: `${pageOrigin}/en-GLOBAL/story?utm_source=x`,
      stack: `@${pageOrigin}/en-GLOBAL/story:520:352\nEi@${pageOrigin}/en-GLOBAL/story:203:221\n@${pageOrigin}/en-GLOBAL/story:204:338`,
      iosChrome: true,
    });
    expect(withQuery.errorSource).toBe("third-party-script");
    expect(withQuery.chromeIosTranslateHtmlRejected).toBe(true);
    // Client-side navigation after the translator script loaded on navigationUrl.
    const afterNav = classifyErrorSource({
      message: "Error: Ma",
      pageOrigin,
      pageUrl,
      navigationUrl: `${pageOrigin}/en-GLOBAL/story?ref=1`,
      stack: `@${pageOrigin}/en-GLOBAL/story:520:352\nEi@${pageOrigin}/en-GLOBAL/story:203:221\n@${pageOrigin}/en-GLOBAL/story:204:338`,
      iosChrome: true,
    });
    expect(afterNav.errorSource).toBe("third-party-script");
    expect(afterNav.chromeIosTranslateHtmlRejected).toBe(true);
  });

  it("attributes the menu timeout only with the Glassiu host and document-only stack", () => {
    const message = "sparkGM timeout: GM.registerMenuCommand";
    const stack = `@${pageUrl}:18:27`;
    const result = classify(message, { stack, iosGlassiu: true });
    expect(result.injectedBy).toBe("Glassiu iOS userscript bridge");
    expect(errorSourceTag(result)).toBe(
      "[injected-global: sparkGM (Glassiu iOS)]",
    );
    expect(classify(message, { stack }).injectedBy).toBeNull();
    expect(
      classify(message, {
        stack: `@${pageOrigin}/_next/static/chunks/app.js:1:27`,
        iosGlassiu: true,
      }).errorSource,
    ).toBe("our-bundle");
    expect(
      classify(message, {
        stack: `${stack}\nrender@${pageOrigin}/_next/static/chunks/app.js:1:27`,
        iosGlassiu: true,
      }).injectedBy,
    ).toBeNull();
  });

  it("attributes only the observed Chrome iOS translator stack shapes", () => {
    const startup = {
      message: "ra",
      filename: pageUrl,
      stack: `uh@\nth@\nYr@\nAs@\n@\n@\nanonymous@\n@${pageUrl}:415:45`,
      kind: "startup" as const,
    };
    const rejection = {
      message: "TypeError: undefined is not an object (evaluating 'a.L')",
      filename: "",
      stack: "@\n@\n@\nEi@\n@\n@\nPromise@[native code]\nHi@\nNx@\n@\n@\n@\n@",
      kind: "rejection" as const,
    };
    const recursion = {
      message: "Maximum call stack size exceeded.",
      filename: "undefined",
      stack: `@\n@\n@\n${"Dk@\nBk@\n".repeat(30)}Dk@\n`,
      kind: "recursion" as const,
    };

    const navigationRejections = [
      {
        message: "Error: Na",
        filename: "",
        stack: "@\nEi@\n@",
        kind: "rejection" as const,
      },
      {
        message: "Error: Ma`prod",
        filename: "",
        stack: `${"@\nEi@\n@\n@\nPromise@[native code]\nHi@\n".repeat(3)}Nx@\n@\n@\n@\n@`,
        kind: "rejection" as const,
      },
    ];
    const navigationRecursion = {
      ...recursion,
      stack: `@\n${recursion.stack}`,
    };
    // The next translator release renamed its minified functions (prod
    // 2026-12-17 17:45-20:28 UTC); the frame layout stayed the same.
    const renamedRelease = [
      {
        ...startup,
        stack: `xh@\nwh@\nhs@\nKs@\n@\n@\nanonymous@\n@${pageUrl}:415:45`,
      },
      {
        ...recursion,
        filename: `${pageOrigin}/en-GLOBAL/threads/incognito/undefined`,
        stack: `@\n@\n@\n@\n${"Fk@\nDk@\n".repeat(30)}`.trimEnd(),
      },
      // Prod npXqkDXmnlWLczMo 2027-01-02 and 3sVbAL4xU-72hLYv 2026-12-14: the
      // stack limit hit elsewhere, leaving five and one anonymous frames.
      {
        ...recursion,
        filename: `${pageOrigin}/en-GLOBAL/threads/incognito/undefined`,
        stack: `@\n@\n@\n@\n@\n${"Ck@\nAk@\n".repeat(47)}Ck@`,
      },
      {
        ...recursion,
        stack: `@\n${"Bk@\nDk@\n".repeat(49)}`.trimEnd(),
      },
      {
        ...recursion,
        filename: `${pageOrigin}/en-GLOBAL/story/undefined`,
        stack: `@\n@\n${"Ck@\nAk@\n".repeat(49)}`.trimEnd(),
      },
      {
        message: "Error: Ma",
        filename: "",
        stack: "@\nHi@\n@",
        kind: "rejection" as const,
      },
    ];

    for (const { message, filename, stack, kind } of [
      startup,
      rejection,
      recursion,
      ...navigationRejections,
      navigationRecursion,
      ...renamedRelease,
    ]) {
      const report = classify(message, {
        filename,
        stack,
        chromeIosGoogleTranslateFrame: "present",
      });
      expect(report.errorSource).toBe("third-party-script");
      expect(report.chromeIosTranslationFailure).toBe(kind);
      expect(errorSourceTag(report)).toContain(
        "Google Translate for Chrome iOS",
      );
      expect(
        classify(message, { filename, stack }).chromeIosTranslationFailure,
      ).toBeUndefined();
      expect(
        classify(message, {
          filename,
          stack: `${stack}\nrender@${pageOrigin}/_next/static/chunks/app.js:1:19`,
          chromeIosGoogleTranslateFrame: "present",
        }).chromeIosTranslationFailure,
      ).toBeUndefined();
      expect(
        classify(message, {
          filename,
          stack,
          chromeIosGoogleTranslateFrame: "seen-on-document",
        }).chromeIosGoogleTranslateFrame,
      ).toBe("seen-on-document");
      expect(
        classify(message, {
          filename: `${pageOrigin}/_next/static/chunks/app.js`,
          stack,
          chromeIosGoogleTranslateFrame: "present",
        }).chromeIosTranslationFailure,
      ).toBeUndefined();
    }
  });

  it("names the failed check when a Chrome iOS translator message stays unattributed", () => {
    const signup = `${pageOrigin}/en-GLOBAL/user/signup`;
    const stack = `uh@\nth@\nes@\nHs@\n@\n@\nanonymous@\n@${signup}:415:45`;
    const missed = classify("ra", { filename: signup, stack, iosChrome: true });
    expect(missed.errorSource).toBe("inline-or-unknown");
    expect(missed.chromeIosTranslatorMiss).toBe(
      "frame:absent;eventFile:page-origin;startupShape:match;startupUrl:same-as-event;stackLines:8",
    );
    const attributed = classify("ra", {
      filename: signup,
      stack,
      iosChrome: true,
      chromeIosGoogleTranslateFrame: "present",
    });
    expect(attributed.chromeIosTranslationFailure).toBe("startup");
    expect(attributed.chromeIosTranslatorMiss).toBeUndefined();
    expect(
      classify("unrelated", { filename: signup, stack, iosChrome: true })
        .chromeIosTranslatorMiss,
    ).toBeUndefined();
  });

  it("keeps recursion through our own frames or a single function unattributed", () => {
    const base = { filename: "undefined", chromeIosGoogleTranslateFrame: "present" as const };
    expect(
      classify("Maximum call stack size exceeded.", {
        ...base,
        stack: `@\n@\n@\n${"Fk@\n".repeat(60)}`,
      }).chromeIosTranslationFailure,
    ).toBeUndefined();
    expect(
      classify("Maximum call stack size exceeded.", {
        ...base,
        stack: `@\n@\n@\n${`Fk@${pageOrigin}/_next/static/chunks/app.js:1:2\nDk@${pageOrigin}/_next/static/chunks/app.js:1:9\n`.repeat(30)}`,
      }).chromeIosTranslationFailure,
    ).toBeUndefined();
    expect(
      classify("Maximum call stack size exceeded.", {
        ...base,
        stack: `@\n@\n@\n${"renderNode@\nvisitChild@\n".repeat(30)}`,
      }).chromeIosTranslationFailure,
    ).toBeUndefined();
  });

  it("reports Chrome iOS translation evidence for stackless error events", () => {
    for (const message of [
      "Error: ra",
      "RangeError: Maximum call stack size exceeded.",
    ]) {
      const report = classify(message, {
        filename: pageUrl,
        iosChrome: true,
        chromeIosGoogleTranslateFrame: "seen-on-document",
      });
      expect(report.errorSource).toBe("inline-or-unknown");
      expect(report.chromeIosTranslationFailure).toBeUndefined();
      expect(report.chromeIosTranslatorMiss).toBe(
        "frame:seen-on-document;eventFile:page-origin;startupShape:no;startupUrl:none;stackLines:0",
      );
    }
  });

  it("attributes the Firefox-compatible reader global to the observed Brave host", () => {
    const message =
      "undefined is not an object (evaluating 'window.__firefox__.reader')";
    const stack = `global code@${pageUrl}:1:19`;
    const brave = classify(message, {
      iosBrave: true,
      filename: pageUrl,
      stack,
    });
    expect(brave.injectedBy).toBe("Brave for iOS reader script");
    expect(errorSourceTag(brave)).toBe(
      "[injected-global: __firefox__ (Brave iOS reader)]",
    );
    expect(
      errorSourceTag(
        classify("Can't find variable: __firefox__", {
          iosBrave: true,
          filename: pageUrl,
          stack: `global code@${pageUrl}:1:12`,
        }),
      ),
    ).toBe(errorSourceTag(brave));
    const firefox = classify(message, { filename: pageUrl, stack });
    expect(firefox.injectedBy).toContain("Firefox for iOS");
    expect(errorSourceTag(firefox)).toBe("[injected-global: __firefox__]");
  });

  it("keeps the generic global group when Brave's reader frame is unverified", () => {
    const message =
      "undefined is not an object (evaluating 'window.__firefox__.reader')";
    const stack = `global code@${pageUrl}:1:19`;
    for (const location of [
      {},
      { filename: `${pageOrigin}/en-US/story`, stack },
      {
        filename: pageUrl,
        stack: `${stack}\nrender@${pageOrigin}/_next/static/chunks/app.js:1:19`,
      },
    ]) {
      const result = classify(message, { iosBrave: true, ...location });
      expect(result.injectedBy).toContain("Firefox-compatible reader global");
      expect(errorSourceTag(result)).toBe("[injected-global: __firefox__]");
    }
  });

  it("attributes a Brave reader error across two URLs belonging to the same document", () => {
    const original = `${pageOrigin}/en-US/threads/incognito/new`;
    const message =
      "undefined is not an object (evaluating 'window.__firefox__.reader')";
    const report = classify(message, {
      iosBrave: true,
      filename: pageUrl,
      stack: `global code@${original}:1:19`,
      navigationUrl: original,
    });
    expect(errorSourceTag(report)).toContain("Brave iOS reader");
  });

  it("attributes a Brave reader error when the page URL has a query string that WebKit omits from the stack (prod _gwY5d082o2dCh37)", () => {
    const threadPath = `${pageOrigin}/en-GLOBAL/threads/private/76945e42-a45f-4300-83b1-df3ae865af9b`;
    const message =
      "undefined is not an object (evaluating 'window.__firefox__.reader')";
    const report = classifyErrorSource({
      message,
      filename: `${threadPath}?message=123`,
      stack: `global code@${threadPath}:1:19`,
      pageOrigin,
      pageUrl: `${threadPath}?message=123`,
      navigationUrl: `${threadPath}?message=123`,
      iosBrave: true,
    });
    expect(report.injectedBy).toBe("Brave for iOS reader script");
    expect(errorSourceTag(report)).toBe(
      "[injected-global: __firefox__ (Brave iOS reader)]",
    );
  });

  it("tags iOS Firefox reader-mode scripts as injected-global", () => {
    for (const message of [
      "undefined is not an object (evaluating 'window.__firefox__.reader.checkReadability')",
      "Can't find variable: __firefox__",
      "undefined is not an object (evaluating 'window.__firefox__.refresh')",
    ]) {
      // iOS reports the page itself as the file of injected scripts
      const result = classify(message, { filename: pageUrl, lineno: 1 });
      expect(result.errorSource).toBe("injected-global");
      expect(result.injectedGlobal).toBe("__firefox__");
      expect(errorSourceTag(result)).toBe("[injected-global: __firefox__]");
    }
  });

  it("names the script of an automated browser that hides itself", () => {
    const result = classifyErrorSource({
      message: "Cannot redefine property: webdriver",
      stack:
        "TypeError: Cannot redefine property: webdriver\n    at Object.defineProperty (<anonymous>)\n    at <anonymous>:1:14\n    at <anonymous>:1:397",
      filename: "https://unbottled.ai/en-GLOBAL/story",
      lineno: 1,
      pageOrigin: "https://unbottled.ai",
    });
    expect(result.errorSource).toBe("injected-global");
    expect(result.injectedGlobal).toBe("webdriver");
  });

  it("tags wallet and Dark Reader globals as injected-global", () => {
    const wallet = classify(
      "undefined is not an object (evaluating 'window.ethereum.selectedAddress')",
      { filename: pageUrl, lineno: 3 },
    );
    expect(wallet.errorSource).toBe("injected-global");
    expect(wallet.injectedGlobal).toBe("ethereum");

    const darkReader = classify("Can't find variable: DarkReader");
    expect(darkReader.errorSource).toBe("injected-global");
    expect(darkReader.injectedGlobal).toBe("DarkReader");
  });

  it("attributes a missing inline WebView bridge without hiding bundle failures", () => {
    const message = "WebViewJavascriptBridge is not defined";
    const inline = classify(message, {
      filename: pageUrl,
      lineno: 1,
      stack:
        "ReferenceError: WebViewJavascriptBridge is not defined\n    at <anonymous>:1:5803",
    });
    expect(errorSourceTag(inline)).toBe(
      "[injected-global: WebViewJavascriptBridge]",
    );
    expect(
      classify("Can't find variable: WebViewJavascriptBridge", {
        filename: pageUrl,
        lineno: 1,
      }).injectedBy,
    ).toBe("In-app browser WebView bridge");
    expect(
      classify(message, {
        filename: pageUrl,
        stack:
          "ReferenceError: WebViewJavascriptBridge is not defined\n    at f (https://unbottled.ai/_next/static/chunks/app.js:1:100)",
      }).errorSource,
    ).toBe("our-bundle");
  });

  it("attributes Android WebView host helpers only when every frame is evaluated code", () => {
    // prod CfqKplnloSywa4zA / Bv_Mwc5RPWrPTGEG 2026-12-18 (Android 15 WebView)
    const autoFill = classify("xbrowser is not defined", {
      filename: pageUrl,
      lineno: 1,
      stack:
        "ReferenceError: xbrowser is not defined\n    at execute_auto_fill (<anonymous>:1:226)",
    });
    expect(autoFill.errorSource).toBe("injected-global");
    expect(errorSourceTag(autoFill)).toBe("[injected-global: xbrowser]");
    expect(autoFill.injectedBy).toBe(ANDROID_WEBVIEW_HOST_INJECTOR);

    const css = classify("swbrowser is not defined", {
      filename: pageUrl,
      lineno: 1,
      stack:
        "ReferenceError: swbrowser is not defined\n    at needInjectCss (<anonymous>:1:1410)\n    at <anonymous>:1:1669",
    });
    expect(css.injectedGlobal).toBe("swbrowser");

    expect(
      classify("swbrowser is not defined", {
        filename: pageUrl,
        stack:
          "ReferenceError: swbrowser is not defined\n    at f (https://unbottled.ai/_next/static/chunks/app.js:1:100)",
      }).errorSource,
    ).toBe("our-bundle");
    expect(
      classify("swbrowser is not defined", { filename: pageUrl, lineno: 1 })
        .errorSource,
    ).toBe("inline-or-unknown");
  });

  it("matches injected globals as whole identifiers only", () => {
    expect(classify("ethereumPrice is not defined").errorSource).not.toBe(
      "injected-global",
    );
  });

  it("attributes the Zalo bridge to evaluated code while keeping the same bundle error as ours", () => {
    const message = "zaloJSV2 is not defined";
    const result = classify(message, {
      filename: pageUrl,
      lineno: 1,
      stack: `ReferenceError: ${message}\n    at <anonymous>:1:2`,
    });
    expect(result.errorSource).toBe("injected-global");
    expect(result.injectedGlobal).toBe("zaloJSV2");
    expect(result.injectedBy).toBe("Zalo in-app browser (Android WebView bridge)");
    expect(
      classify(message, {
        filename: pageUrl,
        stack: `ReferenceError: ${message}\n    at f (${pageOrigin}/_next/static/chunks/app.js:1:100)`,
      }).errorSource,
    ).toBe("our-bundle");
  });

  it("attributes CONFIG only with the WebKit gap-filler caller stack", () => {
    const originalDocument = `${pageOrigin}/en-US/story`;
    const message = "Can't find variable: CONFIG";
    const frames = [
      `updateGapFiller@${originalDocument}:311:46`,
      `updateFooterPositions@${originalDocument}:449:18`,
    ];
    const result = classify(message, {
      filename: originalDocument,
      stack: [...frames, "@user-script:55:464:28"].join("\n"),
    });
    expect(result.errorSource).toBe("injected-global");
    expect(result.injectedBy).toBe("WebKit user script");
    expect(errorSourceTag(result)).toBe("[injected-global: CONFIG]");
    const xIos = classify(message, {
      filename: originalDocument,
      stack: [...frames, "@user-script:55:464:28"].join("\n"),
      xIosEmbeddedBrowser: true,
    });
    expect(xIos.injectedBy).toBe("X iOS embedded browser user script");
    expect(errorSourceTag(xIos)).toBe("[injected-global: CONFIG (X iOS)]");

    expect(
      classify(message, { stack: frames.join("\n") }).injectedBy,
    ).toBeNull();
    expect(
      classify(message, {
        filename: pageUrl,
        stack: [...frames, "@user-script:55:464:28"].join("\n"),
      }).injectedBy,
    ).toBeNull();
    expect(
      classify(message, {
        stack: [
          ...frames,
          "@user-script:55:464:28",
          `readConfig@${pageOrigin}/_next/static/chunks/app.js:1:20`,
        ].join("\n"),
      }).injectedBy,
    ).toBeNull();
    expect(
      classify(message, {
        stack: `readConfig@${pageOrigin}/_next/static/chunks/app.js:1:20\n@user-script:55:464:28`,
      }).errorSource,
    ).toBe("our-bundle");
    expect(
      classify("CONFIG is not defined", {
        stack: `ReferenceError: CONFIG is not defined\n    at readConfig (${pageOrigin}/_next/static/chunks/app.js:1:20)`,
      }).errorSource,
    ).toBe("our-bundle");
  });

  it("tags an opaque Script error. as opaque-cross-origin", () => {
    const result = classify("Script error.", { filename: "", lineno: 0 });
    expect(result.errorSource).toBe("opaque-cross-origin");
    expect(errorSourceTag(result)).toBe("[opaque-cross-origin]");
  });

  it("tags extension frames as browser-extension and names known extensions", () => {
    const unknown = classify("x is undefined", {
      stack:
        "TypeError: x is undefined\n    at f (chrome-extension://abcdefgh/content.js:10:5)",
    });
    expect(unknown.errorSource).toBe("browser-extension");
    expect(unknown.extensionOrigin).toBe("chrome-extension://abcdefgh");
    expect(unknown.extensionScheme).toBe("chrome-extension");
    expect(unknown.extensionUrlEvidence).toBe("stack-url");
    expect(unknown.extensionName).toBeNull();
    expect(errorSourceTag(unknown)).toBe(
      "[browser-extension: chrome-extension://abcdefgh]",
    );

    const metamask = classify("Failed to connect to MetaMask", {
      stack:
        "i: Failed to connect to MetaMask\n    at Object.connect (chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn/scripts/inpage.js:9:5361)",
    });
    expect(metamask.errorSource).toBe("browser-extension");
    expect(metamask.extensionScheme).toBe("chrome-extension");
    expect(metamask.extensionName).toBe("MetaMask");
    expect(errorSourceTag(metamask)).toBe(
      "[browser-extension: MetaMask (chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn)]",
    );

    const urbanVpn = classify("Cannot read properties of undefined", {
      stack:
        "TypeError: Cannot read properties of undefined\n    at h (chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js:1:761)",
    });
    expect(urbanVpn.extensionName).toBe("Urban VPN Proxy");
  });

  it("retains when a stackless extension error names its file", () => {
    const result = classify("Script error.", {
      filename:
        "moz-extension://12345678-2222-4333-8444-555555555555/content.js",
    });
    expect(result.errorSource).toBe("browser-extension");
    expect(result.extensionScheme).toBe("moz-extension");
    expect(result.extensionUrlEvidence).toBe("event-filename");
  });

  it("attributes our chunks to our-bundle and keeps their tag empty", () => {
    const chrome = classify("Cannot read properties of null", {
      filename: "https://unbottled.ai/_next/static/chunks/app-1234.js",
      lineno: 1,
      stack:
        "TypeError: Cannot read properties of null\n    at h (https://unbottled.ai/_next/static/chunks/app-1234.js:1:200)",
    });
    expect(chrome.errorSource).toBe("our-bundle");
    expect(errorSourceTag(chrome)).toBeNull();

    const safari = classify("null is not an object", {
      stack: "h@https://unbottled.ai/assets/index-abc.js:1:200",
    });
    expect(safari.errorSource).toBe("our-bundle");
  });

  it("preserves the dev origin port and scoped package paths in stack frames", () => {
    const devPageOrigin = "http://localhost:3000";
    const script = `${devPageOrigin}/node_modules/@tanstack/react-router/dist/index.js`;
    const stack = `Error: broken\n    at render (${script}:3121:51)`;
    expect(
      classifyErrorSource({ message: "broken", stack, pageOrigin: devPageOrigin }),
    ).toMatchObject({
      errorSource: "our-bundle",
      topFrameUrl: script,
    });
    expect(
      classifyErrorSource({
        message: "broken",
        stack,
        pageOrigin: "http://localhost:3002",
      }).errorSource,
    ).toBe("third-party-script");
  });

  it("separates third-party scripts and inline/unknown", () => {
    expect(
      classify("boom", {
        filename: "https://cdn.example.com/widget.js",
        lineno: 4,
      }).errorSource,
    ).toBe("third-party-script");
    expect(classify("boom", { filename: pageUrl, lineno: 4 }).errorSource).toBe(
      "inline-or-unknown",
    );
    expect(classify("boom").errorSource).toBe("inline-or-unknown");
  });

  it("recognises foreign classes from metadata values", () => {
    expect(isForeignErrorSource("injected-global")).toBe(true);
    expect(isForeignErrorSource("opaque-cross-origin")).toBe(true);
    expect(isForeignErrorSource("browser-extension")).toBe(true);
    expect(isForeignErrorSource("our-bundle")).toBe(false);
    expect(isForeignErrorSource("inline-or-unknown")).toBe(false);
    expect(isForeignErrorSource("made-up")).toBe(false);
    expect(isForeignErrorSource(undefined)).toBe(false);
  });
});
