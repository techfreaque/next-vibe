import { describe, expect, it } from "bun:test";

import {
  exceptionStackShape,
  isExtensionOnlyExceptionStack,
  isHostInjectedAnonymousExceptionStack,
  isWebKitInlineMediaPlaybackRejection,
} from "./browser-exception-stack";
import { classifyErrorSource } from "./error-source";
import {
  isBrowserTranslatorRecursionException,
  isForeignBrowserLanguage,
  isTranslatedPageHydrationMismatch,
  isTranslatorInjectedRejection,
  isAndroidWebViewInjectedElseSyntaxError,
  isHostWebViewBridgeException,
} from "./global-error-listeners";

const origin = "https://app.example.test";
const asset = "/_next/static/chunks/12345-e05d92542ca9524a.js";

describe("isWebKitInlineMediaPlaybackRejection", () => {
  it("recognizes the native iOS media tap and rejects an app caller or unrelated permission denial", () => {
    const stack = [
      "play@[native code]",
      "iOSInlineMediaControlsRecognizedTapGesture@",
      "_tapGestureRecognizerStateDidChange@",
      "gestureRecognizerStateDidChange@",
      "state@",
      "enterRecognizedState@",
      "touchesEnded@",
      "handleEvent@",
    ].join("\n");

    expect(isWebKitInlineMediaPlaybackRejection("NotAllowedError", stack)).toBe(true);
    expect(
      isWebKitInlineMediaPlaybackRejection(
        "NotAllowedError",
        `NotAllowedError: Playback denied\r\n${stack.replaceAll("\n", "\r\n")}`,
      ),
    ).toBe(true);
    expect(
      isWebKitInlineMediaPlaybackRejection(
        "NotAllowedError",
        `${stack}\nhandleEvent@${origin}${asset}:1:2`,
      ),
    ).toBe(false);
    expect(
      isWebKitInlineMediaPlaybackRejection("NotAllowedError", "play@[native code]"),
    ).toBe(false);
    expect(isWebKitInlineMediaPlaybackRejection("AbortError", stack)).toBe(false);
  });
});

describe("exceptionStackShape", () => {
  it("retains public same-origin positions past a truncated stack and drops private frame data", () => {
    const stack = [
      "Error: private browser payload",
      `first@https://private-host.example.test${asset}:2:24`,
      "at privateName (moz-extension://private-extension/user.js:9:15)",
      "nativeCall@[native code]",
      `privateSitePath@${origin}/accounts/private-id?token=private-query:3:7`,
      `at ${"x".repeat(1_100)} (https://private-host.example.test/file:2:48)`,
      `appMinified@${origin}${asset}?dpl=private-query#private-fragment:1:289`,
      `at moduleRead (${origin}${asset}:1:801)`,
      `skipUnhashed@${origin}/_next/static/chunks/private-name.js:2:90`,
    ].join("\n");
    const evidence = exceptionStackShape(stack, origin, [
      `${origin}/accounts/private-id?token=private-query#private-fragment`,
    ]);
    expect(evidence).toMatchObject({
      frameCount: 8,
      leadingFrameKinds: [
        "cross-origin",
        "extension",
        "native",
        "document",
        "cross-origin",
        "application-bundle",
      ],
      frameKinds: {
        "cross-origin": 2,
        extension: 1,
        native: 1,
        document: 1,
        "same-origin": 1,
        "application-bundle": 2,
      },
      bundlePositions: [
        { asset, line: 1, column: 289, frameIndex: 5 },
        { asset, line: 1, column: 801, frameIndex: 6 },
      ],
      repeatedFrames: null,
    });
    expect(JSON.stringify(evidence)).not.toContain("private");
    expect(JSON.stringify(evidence)).not.toContain("appMinified");
  });

  it("reports a repeated multi-frame cycle without treating nonconsecutive repeats as recursion", () => {
    const paired = [`at read (${origin}${asset}:1:92)`, `at parse (${origin}${asset}:1:56)`];
    const stack = [
      "RangeError: Maximum call stack size exceeded",
      "at setup (https://script.example.test/bootstrap.js:1:2)",
      ...paired,
      ...paired,
      ...paired,
      `at end (${origin}${asset}:1:12)`,
      paired[0],
    ].join("\n");
    const evidence = exceptionStackShape(stack, origin);
    expect(evidence.repeatedFrames).toEqual({ firstFrame: 1, period: 2, frames: 6 });
    expect(evidence.bundlePositions).toHaveLength(3);
  });

  it("caps report positions and stack work while distinguishing a missing stack", () => {
    const frames = Array.from({ length: 70 }, (_, index) => `@${origin}${asset}:1:${index}`);
    const evidence = exceptionStackShape(frames.join("\n"), origin);
    expect(evidence.frameCount).toBe(64);
    expect(evidence.bundlePositions).toHaveLength(6);
    expect(evidence.sampleCapped).toBe(true);
    expect(exceptionStackShape(undefined, origin)).toMatchObject({
      frameCount: 0,
      leadingFrameKinds: [],
      bundlePositions: [],
      sampleCapped: false,
    });
  });

  it("keeps WebKit masked and generated sources anonymous", () => {
    const stack = [
      "run@webkit-masked-url://private-host/secret-source:1:10",
      "at read (blob:https://private-host.example.test/private-id:3:8)",
      "at read (data:text/javascript,private-payload:2:7)",
    ].join("\n");
    const evidence = exceptionStackShape(stack, origin);
    expect(evidence.leadingFrameKinds).toEqual(["browser-masked", "generated", "generated"]);
    expect(JSON.stringify(evidence)).not.toContain("private");
  });
});

describe("isExtensionOnlyExceptionStack", () => {
  const extension = "chrome-extension://extension-id/content.js";
  const rejection = [
    "TypeError: Cannot read properties of undefined (reading 'M_ID')",
    `    at readState (${extension}:1:25)`,
    `    at ${extension}:1:40`,
  ].join("\n");

  it("recognizes located extension frames in V8 and WebKit or Gecko stacks", () => {
    expect(isExtensionOnlyExceptionStack(rejection)).toBe(true);
    expect(isExtensionOnlyExceptionStack("read@moz-extension://extension-id/content.js:9:15")).toBe(true);
    expect(isExtensionOnlyExceptionStack("read@safari-web-extension://extension-id/content.js:9:15")).toBe(true);
    // Minified custom Error subclasses in V8 (prod _qtcuGosDBxvzFpM: MetaMask `i: Failed to connect to MetaMask`).
    expect(
      isExtensionOnlyExceptionStack(
        `i: Failed to connect to MetaMask\n    at Object.connect (${extension}:9:5362)`,
      ),
    ).toBe(true);
    // A minified header followed by a non-extension frame stays false.
    expect(
      isExtensionOnlyExceptionStack(
        `i: Failed to connect to MetaMask\n    at Object.connect (${origin}${asset}:9:5362)`,
      ),
    ).toBe(false);
  });

  it("recognizes scripts the browser app put into the page (prod 3Z3S3ncvm0N5YFg5)", () => {
    const stack =
      "processSurveyResults@user-script:43:1148:18\n@user-script:43:1073:33";
    expect(isExtensionOnlyExceptionStack(stack)).toBe(true);
    const source = (withStack: string): string =>
      classifyErrorSource({
        message: "undefined is not an object (evaluating 'self.vAPI.messaging')",
        stack: withStack,
        pageOrigin: origin,
        pageUrl: `${origin}/threads`,
      }).errorSource;
    expect(source(stack)).toBe("browser-extension");
    // One frame of ours, or of the document, and it may be our failure.
    for (const own of [`${origin}${asset}:1:20`, `${origin}/threads:1:20`]) {
      const mixed = `${stack}\nrun@${own}`;
      expect(isExtensionOnlyExceptionStack(mixed)).toBe(false);
      expect(source(mixed)).not.toBe("browser-extension");
    }
  });

  it("accepts a userscript manager's eval loader frames below userscript frames", () => {
    // Prod C2Jfoxm_: W.A.R. Links Checker userscript in a userscript manager.
    const script =
      "chrome-extension://dhdgffkkebhmkfjojejmpbldmpobfkfo/userscript.html?name=Links-Checker.user.js&id=1b25fb57";
    const userscript = [
      "SyntaxError: Failed to execute 'evaluate' on 'Document': not a valid XPath expression.",
      `    at processContainers (${script}:2172:40)`,
      `    at HTMLDocument.check_all_links (${script}:5000:4)`,
      `    at Object.fireWith [as resolveWith] (${script}:4:17783)`,
      "    at At (<anonymous>:10:89)",
      "    at t.<computed> (<anonymous>:82:84)",
      "    at <anonymous>:32:194",
    ].join("\n");
    expect(isExtensionOnlyExceptionStack(userscript)).toBe(true);
    // The same eval frames under an ordinary extension script stay errors.
    expect(
      isExtensionOnlyExceptionStack(`${rejection}\n    at At (<anonymous>:10:89)`),
    ).toBe(false);
    // An app frame anywhere keeps it an error.
    expect(
      isExtensionOnlyExceptionStack(
        `${userscript}\n    at send (${origin}${asset}:1:300)`,
      ),
    ).toBe(false);
  });

  it("accepts a leading builtin frame that only an extension frame called", () => {
    const phantom = [
      "TypeError: Cannot redefine property: ethereum",
      "    at Object.defineProperty (<anonymous>)",
      `    at t.inject (${extension}:76:5259)`,
      `    at RF.window.addEventListener.once (${extension}:76:9179)`,
    ].join("\n");
    expect(isExtensionOnlyExceptionStack(phantom)).toBe(true);
    expect(
      isExtensionOnlyExceptionStack(
        `defineProperty@[native code]\nread@moz-extension://extension-id/content.js:9:15`,
      ),
    ).toBe(true);
  });

  it("keeps a builtin between extension and app frames, or without any extension frame", () => {
    for (const stack of [
      `Error: x\n    at t.inject (${extension}:1:2)\n    at Array.map (<anonymous>)\n    at ${extension}:1:40`,
      "Error: x\n    at Object.defineProperty (<anonymous>)",
      `Error: x\n    at Object.defineProperty (<anonymous>)\n    at send (${origin}${asset}:1:300)`,
    ]) {
      expect(isExtensionOnlyExceptionStack(stack)).toBe(false);
    }
  });

  it("preserves errors with app, inline, native, misleading, or omitted frames", () => {
    for (const stack of [
      `${rejection}\n    at send (${origin}${asset}:1:300)`,
      `${rejection}\n    at <anonymous>:1:300`,
      `${rejection}\nsend@[native code]`,
      `Error: failed to load ${extension}`,
      `Error: failure\n    at eval (eval at send (${origin}${asset}:1:24), ${extension}:1:40)`,
      `Error: failure\n    at send (${origin}/bridge.js?source=${extension}:1:25)`,
      undefined,
    ]) {
      expect(isExtensionOnlyExceptionStack(stack)).toBe(false);
    }
    expect(isExtensionOnlyExceptionStack(Array(65).fill(rejection.split("\n")[1]).join("\n"))).toBe(false);
  });
});

describe("isHostInjectedAnonymousExceptionStack and isHostWebViewBridgeException", () => {
  const pageUrl = `${origin}/fr-FR/threads/private/123`;

  it("matches Chromium anonymous and WebKit line-1 document WebViewJavascriptBridge stacks", () => {
    const chromiumStack = [
      "ReferenceError: WebViewJavascriptBridge is not defined",
      "    at <anonymous>:1:5803",
      "    at <anonymous>:1:6423",
    ].join("\n");
    const webkitStack = `global code@${pageUrl}:1:5803`;

    expect(isHostInjectedAnonymousExceptionStack(chromiumStack, [pageUrl])).toBe(true);
    expect(isHostInjectedAnonymousExceptionStack(webkitStack, [pageUrl])).toBe(true);

    const attributed = classifyErrorSource({
      message: "WebViewJavascriptBridge is not defined",
      filename: pageUrl,
      lineno: 1,
      stack: chromiumStack,
      pageOrigin: origin,
      pageUrl,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        attributed,
        stack: chromiumStack,
        documentUrls: [pageUrl],
      }),
    ).toBe(true);
  });

  it("attributes Brave iOS Night Mode errors only for the injected document script", () => {
    const errorMessage = "Can't find variable: DarkReader";
    const stack = `global code@${pageUrl}:1:11`;
    const params = {
      isTrusted: true,
      fromDocument: true,
      errorName: "ReferenceError",
      errorMessage,
      attributed: classifyErrorSource({
        message: errorMessage,
        filename: pageUrl,
        lineno: 1,
        stack,
        pageOrigin: origin,
        pageUrl,
      }),
      stack,
      documentUrls: [pageUrl],
      userAgent: "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1 Brave",
    };
    expect(isHostWebViewBridgeException(params)).toBe(true);
    expect(isHostWebViewBridgeException({ ...params, userAgent: "Safari/604.1" })).toBe(false);
    expect(isHostWebViewBridgeException({
      ...params,
      stack: `${stack}\nf@${origin}${asset}:1:1`,
    })).toBe(false);
  });

  it("preserves errors with bundle, script, extension, missing, or untrusted context", () => {
    const appStack = [
      "ReferenceError: WebViewJavascriptBridge is not defined",
      `    at f (${origin}${asset}:1:100)`,
    ].join("\n");
    const mixedStack = [
      "ReferenceError: WebViewJavascriptBridge is not defined",
      "    at <anonymous>:1:5803",
      `    at send (${origin}${asset}:1:300)`,
    ].join("\n");
    const evalFromAppStack = [
      "ReferenceError: WebViewJavascriptBridge is not defined",
      `    at eval (eval at send (${origin}${asset}:1:24), <anonymous>:1:10)`,
    ].join("\n");
    const otherDocWebkitStack = `global code@${origin}/other-page:1:10`;

    for (const stack of [
      appStack,
      mixedStack,
      evalFromAppStack,
      otherDocWebkitStack,
      "",
      undefined,
    ]) {
      expect(isHostInjectedAnonymousExceptionStack(stack, [pageUrl])).toBe(false);
    }

    const attributed = classifyErrorSource({
      message: "WebViewJavascriptBridge is not defined",
      filename: pageUrl,
      lineno: 1,
      stack: "ReferenceError: WebViewJavascriptBridge is not defined\n    at <anonymous>:1:5803",
      pageOrigin: origin,
      pageUrl,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: false,
        fromDocument: true,
        errorName: "ReferenceError",
        attributed,
        stack: "ReferenceError: WebViewJavascriptBridge is not defined\n    at <anonymous>:1:5803",
        documentUrls: [pageUrl],
      }),
    ).toBe(false);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        attributed,
        stack: "ReferenceError: WebViewJavascriptBridge is not defined\n    at <anonymous>:1:5803",
        documentUrls: [pageUrl],
      }),
    ).toBe(false);
  });

  it("matches proven X for iOS WKUserScript CONFIG and scrollEventHandler bridge exceptions (prod OL4I_ri5_w5e_FM4, -by4LTMNgIR-BBBf)", () => {
    const xIosUa =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_16 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/20H392 Twitter for iPhone/12.51";
    const storyUrl = `${origin}/id-ID/story`;
    const configStack = [
      `updateGapFiller@${storyUrl}:311:46`,
      `updateFooterPositions@${storyUrl}:449:18`,
      "@user-script:8:464:28",
    ].join("\n");
    const configAttributed = classifyErrorSource({
      message: "Can't find variable: CONFIG",
      filename: storyUrl,
      lineno: 311,
      stack: configStack,
      pageOrigin: origin,
      pageUrl: storyUrl,
      xIosEmbeddedBrowser: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        errorMessage: "Can't find variable: CONFIG",
        attributed: configAttributed,
        stack: configStack,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(true);

    const scrollMessage =
      "undefined is not an object (evaluating 'window.webkit.messageHandlers.scrollEventHandler.postMessage')";
    const scrollStack = [
      `sendScrollEvent@${storyUrl}:20:57`,
      `@${storyUrl}:42:28`,
    ].join("\n");
    const scrollAttributed = classifyErrorSource({
      message: scrollMessage,
      filename: storyUrl,
      lineno: 20,
      stack: scrollStack,
      pageOrigin: origin,
      pageUrl: storyUrl,
      xIosEmbeddedBrowser: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: scrollMessage,
        attributed: scrollAttributed,
        stack: scrollStack,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(true);
    // WebKit's `error.message` can stop at the missing object (prod
    // -by4LTMNgIR-BBBf) while the window message names the handler call.
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage:
          "undefined is not an object (evaluating 'window.webkit.messageHandlers')",
        attributed: scrollAttributed,
        stack: scrollStack,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(true);
    // WeChat's own bridge call, same failure (prod -by4LTMNgIR-BBBf 01-01).
    const weChatMessage =
      "undefined is not an object (evaluating 'window.webkit.messageHandlers.transHandler.postMessage')";
    const weChatStack = [
      `postMessage@${storyUrl}:22:52`,
      `sendPack@${storyUrl}:47:25`,
      `@${storyUrl}:17:18`,
    ].join("\n");
    const weChat = {
      isTrusted: true,
      fromDocument: true,
      errorName: "TypeError",
      errorMessage: weChatMessage,
      attributed: classifyErrorSource({
        message: weChatMessage,
        filename: storyUrl,
        lineno: 22,
        stack: weChatStack,
        pageOrigin: origin,
        pageUrl: storyUrl,
        xIosEmbeddedBrowser: false,
      }),
      stack: weChatStack,
      documentUrls: [storyUrl],
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 27_3_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.81(0x18005139) NetType/4G Language/zh_CN",
    };
    expect(isHostWebViewBridgeException(weChat)).toBe(true);
    expect(
      isHostWebViewBridgeException({
        ...weChat,
        stack: `${weChatStack}\nf@${origin}${asset}:1:10`,
      }),
    ).toBe(false);
    // Keep Safari and app-bundle stacks at error level.
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: scrollMessage,
        attributed: scrollAttributed,
        stack: `${scrollStack}\nf@${origin}${asset}:1:10`,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(false);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: scrollMessage,
        attributed: scrollAttributed,
        stack: scrollStack,
        documentUrls: [storyUrl],
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1",
      }),
    ).toBe(false);

    // X for iOS 16 reports the page document URL instead of `@user-script:...`
    // on the 3rd frame of `CONFIG` and on `currentInset` (prod gjnYfA_NoA6mhhOH,
    // 8W0MHpD2z1hY3Zce).
    const ios16ConfigStack = [
      `updateGapFiller@${storyUrl}:311:46`,
      `updateFooterPositions@${storyUrl}:449:18`,
      `@${storyUrl}:464:28`,
    ].join("\n");
    const ios16ConfigAttributed = classifyErrorSource({
      message: "Can't find variable: CONFIG",
      filename: storyUrl,
      lineno: 311,
      stack: ios16ConfigStack,
      pageOrigin: origin,
      pageUrl: `${origin}/en-GLOBAL/user/referral`,
      xIosEmbeddedBrowser: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        errorMessage: "Can't find variable: CONFIG",
        attributed: ios16ConfigAttributed,
        stack: ios16ConfigStack,
        documentUrls: [`${origin}/en-GLOBAL/user/referral`, storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(true);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        errorMessage: "Can't find variable: CONFIG",
        attributed: ios16ConfigAttributed,
        stack: ios16ConfigStack,
        documentUrls: [storyUrl],
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_16 like Mac OS X) AppleWebKit/605.1.15 Version/16.6 Mobile/15E148 Safari/604.1",
      }),
    ).toBe(false);

    // The script keeps the URL the document had at injection; after client
    // navigation neither the current nor the navigation URL matches it
    // (prod OL4I_ri5_w5e_FM4 2026-12-17).
    const navigatedAttributed = classifyErrorSource({
      message: "Can't find variable: CONFIG",
      filename: storyUrl,
      lineno: 311,
      stack: configStack,
      pageOrigin: origin,
      pageUrl: `${origin}/en-GLOBAL/user/signup`,
      navigationUrl: `${origin}/en-GLOBAL/threads/incognito/new`,
      xIosEmbeddedBrowser: true,
    });
    const navigated = {
      isTrusted: true,
      fromDocument: false,
      errorName: "ReferenceError",
      errorMessage: "Can't find variable: CONFIG",
      attributed: navigatedAttributed,
      stack: configStack,
      documentUrls: [
        `${origin}/en-GLOBAL/user/signup`,
        `${origin}/en-GLOBAL/threads/incognito/new`,
      ],
      userAgent: xIosUa,
    };
    expect(isHostWebViewBridgeException(navigated)).toBe(true);
    expect(
      isHostWebViewBridgeException({
        ...navigated,
        stack: `${configStack}\nf@${origin}${asset}:1:10`,
      }),
    ).toBe(false);
    expect(
      isHostWebViewBridgeException({ ...navigated, isTrusted: false }),
    ).toBe(false);
    expect(
      isHostWebViewBridgeException({
        ...navigated,
        attributed: classifyErrorSource({
          message: "Can't find variable: CONFIG",
          filename: `${origin}${asset}`,
          stack: configStack,
          pageOrigin: origin,
          pageUrl: `${origin}/en-GLOBAL/user/signup`,
          xIosEmbeddedBrowser: true,
        }),
      }),
    ).toBe(false);

    const ios16InsetStack = [
      `init@${storyUrl}:486:29`,
      `global code@${storyUrl}:503:7`,
    ].join("\n");
    const ios16InsetAttributed = classifyErrorSource({
      message: "Can't find variable: currentInset",
      filename: storyUrl,
      lineno: 486,
      stack: ios16InsetStack,
      pageOrigin: origin,
      pageUrl: storyUrl,
      xIosEmbeddedBrowser: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        errorMessage: "Can't find variable: currentInset",
        attributed: ios16InsetAttributed,
        stack: ios16InsetStack,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(true);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "ReferenceError",
        errorMessage: "Can't find variable: currentInset",
        attributed: ios16InsetAttributed,
        stack: `${ios16InsetStack}\nf@${origin}${asset}:1:10`,
        documentUrls: [storyUrl],
        userAgent: xIosUa,
      }),
    ).toBe(false);

    const braveMessage =
      "undefined is not an object (evaluating 'window.__firefox__.reader')";
    const braveStack = `global code@${storyUrl}:1:19`;
    const braveAttributed = classifyErrorSource({
      message: braveMessage,
      filename: storyUrl,
      lineno: 1,
      stack: braveStack,
      pageOrigin: origin,
      pageUrl: storyUrl,
      iosBrave: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: braveMessage,
        attributed: braveAttributed,
        stack: braveStack,
        documentUrls: [storyUrl],
      }),
    ).toBe(true);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: braveMessage,
        attributed: braveAttributed,
        stack: `${braveStack}\nf@${origin}${asset}:1:10`,
        documentUrls: [storyUrl],
      }),
    ).toBe(false);
    // Brave for iOS also injects non-reader `window.__firefox__.<helper>`
    // scripts (e.g. `refresh_youtube_quality_<nonce>`, prod _gwY5d082o2dCh37).
    const braveYoutubeMessage =
      "undefined is not an object (evaluating 'window.__firefox__.refresh_youtube_quality_C18D0354EECC44FDB2C9D035F93241DD')";
    const braveYoutubeAttributed = classifyErrorSource({
      message: braveYoutubeMessage,
      filename: storyUrl,
      lineno: 1,
      stack: braveStack,
      pageOrigin: origin,
      pageUrl: storyUrl,
      iosBrave: true,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: braveYoutubeMessage,
        attributed: braveYoutubeAttributed,
        stack: braveStack,
        documentUrls: [storyUrl],
      }),
    ).toBe(true);
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: braveYoutubeMessage,
        attributed: braveYoutubeAttributed,
        stack: `${braveStack}\nf@${origin}${asset}:1:10`,
        documentUrls: [storyUrl],
      }),
    ).toBe(false);
  });
});

describe("Brave for iOS reader failures (prod 9E610KoucEvEmM8Z)", () => {
  const pageUrl = `${origin}/en-GLOBAL/story/self-host`;
  const documentStack = `global code@${pageUrl}:1:19`;
  const cases = [
    { message: "undefined is not an object (evaluating 'window.__firefox__.reader')" },
    { message: "Can't find variable: __firefox__" },
  ];
  const classify = (message: string, stack: string): boolean => {
    const attributed = classifyErrorSource({
      message,
      filename: pageUrl,
      lineno: 1,
      stack,
      pageOrigin: origin,
      pageUrl,
      iosBrave: true,
    });
    return isHostWebViewBridgeException({
      isTrusted: true,
      fromDocument: true,
      errorName: message.startsWith("Can't") ? "ReferenceError" : "TypeError",
      errorMessage: message,
      attributed,
      stack,
      documentUrls: [pageUrl],
    });
  };

  it("classifies the document-only Brave reader read as a host bridge exception", () => {
    for (const { message } of cases) {
      expect(classify(message, documentStack)).toBe(true);
    }
  });

  it("classifies the Brave reader read when the document URL has a query string omitted from the WebKit stack (prod _gwY5d082o2dCh37)", () => {
    const queryUrl = `${pageUrl}?message=abc`;
    for (const { message } of cases) {
      const attributed = classifyErrorSource({
        message,
        filename: queryUrl,
        lineno: 1,
        stack: documentStack,
        pageOrigin: origin,
        pageUrl: queryUrl,
        navigationUrl: queryUrl,
        iosBrave: true,
      });
      expect(
        isHostWebViewBridgeException({
          isTrusted: true,
          fromDocument: true,
          errorName: message.startsWith("Can't")
            ? "ReferenceError"
            : "TypeError",
          errorMessage: message,
          attributed,
          stack: documentStack,
          documentUrls: [queryUrl],
        }),
      ).toBe(true);
    }
  });

  it("keeps it an error when an app frame is in the stack", () => {
    for (const { message } of cases) {
      expect(
        classify(message, `${documentStack}\nf@${origin}${asset}:1:10`),
      ).toBe(false);
      expect(
        classify(message, `f@${origin}${asset}:1:10\n${documentStack}`),
      ).toBe(false);
    }
  });

  it("keeps it an error when an extension frame is in the stack", () => {
    for (const { message } of cases) {
      expect(
        classify(
          message,
          `${documentStack}\nf@safari-web-extension://abc/content.js:1:10`,
        ),
      ).toBe(false);
    }
  });

  it("keeps it an error without Brave for iOS attribution", () => {
    const message = cases[0]?.message ?? "";
    const attributed = classifyErrorSource({
      message,
      filename: pageUrl,
      lineno: 1,
      stack: documentStack,
      pageOrigin: origin,
      pageUrl,
      iosBrave: false,
    });
    expect(
      isHostWebViewBridgeException({
        isTrusted: true,
        fromDocument: true,
        errorName: "TypeError",
        errorMessage: message,
        attributed,
        stack: documentStack,
        documentUrls: [pageUrl],
      }),
    ).toBe(false);
  });
});

describe("isBrowserTranslatorRecursionException", () => {
  const doc = `${origin}/en-GLOBAL/threads/incognito/new`;
  const recursion = Array.from(
    { length: 60 },
    (_, i) => `${i % 2 === 0 ? "Ck" : "Ak"}@${doc}:235:${i % 2 === 0 ? 427 : 70}`,
  ).join("\n");
  const base = {
    isTrusted: true,
    errorName: "RangeError",
    errorMessage: "Maximum call stack size exceeded.",
    stack: recursion,
    translatedClass: true,
    extensionMarkers: "googleTranslateFrame",
  };

  it("matches an overflow made only of repeated injected document frames on a translated page", () => {
    expect(isBrowserTranslatorRecursionException(base)).toBe(true);
  });

  it("keeps overflows with bundle frames, untranslated pages and other errors", () => {
    expect(
      isBrowserTranslatorRecursionException({
        ...base,
        stack: `${recursion}\nrender@${origin}${asset}:1:20`,
      }),
    ).toBe(false);
    expect(
      isBrowserTranslatorRecursionException({
        ...base,
        translatedClass: false,
        extensionMarkers: "",
      }),
    ).toBe(false);
    expect(isBrowserTranslatorRecursionException({ ...base, isTrusted: false })).toBe(false);
    expect(isBrowserTranslatorRecursionException({ ...base, errorName: "TypeError" })).toBe(false);
  });
});

describe("isTranslatedPageHydrationMismatch", () => {
  const msg = "Minified React error #418; visit https://react.dev/errors/418 for the full message or use the non-minified dev environment";
  it("matches text-mismatch hydration errors only on translated pages", () => {
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: true, fontWrapperCount: 0, extensionMarkers: "" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 12, extensionMarkers: "fontWrappers" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "" })).toBe(false);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: "Minified React error #185; x", translatedClass: true, fontWrapperCount: 3, extensionMarkers: "" })).toBe(false);
  });
  it("matches in-place page translators without class or font wrappers", () => {
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "msTranslator" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "grammarly,yandexTranslate" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "quarkTranslate" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "grammarly,darkReader" })).toBe(false);
    // Yandex Browser's built-in translator: no marker, only <html lang> rewritten.
    const plain = { errorMessage: msg, translatedClass: false, fontWrapperCount: 0, extensionMarkers: "" };
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: "ru", pathname: "/en-GLOBAL/threads/private/new" })).toBe(true);
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: "en", pathname: "/en-GLOBAL/threads/private/new" })).toBe(false);
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: "de-DE", pathname: "/de-DE/story" })).toBe(false);
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: "hi-IN", pathname: "/hi-IN" })).toBe(false);
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: "ru", pathname: "/" })).toBe(false);
    expect(isTranslatedPageHydrationMismatch({ ...plain, htmlLang: null, pathname: "/en-US/story" })).toBe(false);
  });
});

describe("isTranslatorInjectedRejection", () => {
  const stack = `@${origin}/en-GLOBAL/user/settings:508:420\nDi@${origin}/en-GLOBAL/user/settings:202:221`;
  it("matches inline document-only stacks on translated pages", () => {
    expect(isTranslatorInjectedRejection({ stack, translatedClass: true, fontWrapperCount: 0 })).toBe(true);
    expect(isTranslatorInjectedRejection({ stack, translatedClass: false, fontWrapperCount: 0 })).toBe(false);
    expect(isTranslatorInjectedRejection({ stack: `${stack}\nf@${origin}${asset}:1:2`, translatedClass: true, fontWrapperCount: 4 })).toBe(false);
  });

  it("matches the Google app's unlocated translate-element rejection only on a translated page (prod ryE7AyVewiMC6493)", () => {
    const unlocated = "@\nEi@\n@";
    expect(isTranslatorInjectedRejection({ stack: unlocated, translatedClass: true, fontWrapperCount: 0, summary: "Error: Ma" })).toBe(true);
    expect(isTranslatorInjectedRejection({ stack: unlocated, translatedClass: true, fontWrapperCount: 0, summary: "Error: Na" })).toBe(true);
    // Untranslated page, another message or another shape stay errors.
    expect(isTranslatorInjectedRejection({ stack: unlocated, translatedClass: false, fontWrapperCount: 0, summary: "Error: Ma" })).toBe(false);
    expect(isTranslatorInjectedRejection({ stack: unlocated, translatedClass: true, fontWrapperCount: 0, summary: "Error: boom" })).toBe(false);
    expect(isTranslatorInjectedRejection({ stack: "@\nEi@\n@\nf@\n@", translatedClass: true, fontWrapperCount: 0, summary: "Error: Ma" })).toBe(false);
  });
});

describe("isForeignBrowserLanguage", () => {
  it("is true when the visitor's language differs from the page's", () => {
    expect(isForeignBrowserLanguage("zh-CN", "/en-GLOBAL/threads/incognito/new")).toBe(true);
    expect(isForeignBrowserLanguage("ja", "/en-GLOBAL/story")).toBe(true);
    expect(
      isTranslatedPageHydrationMismatch({
        errorMessage: "Minified React error #418; visit https://react.dev/errors/418",
        translatedClass: false,
        fontWrapperCount: 0,
        extensionMarkers: "",
        htmlLang: "en",
        pathname: "/en-GLOBAL/story",
        browserLanguage: "zh-CN",
      }),
    ).toBe(true);
  });

  it("stays false for the page's own language and unknown input", () => {
    expect(isForeignBrowserLanguage("en-GB", "/en-GLOBAL/story")).toBe(false);
    expect(isForeignBrowserLanguage("de-AT", "/de-DE/story")).toBe(false);
    expect(isForeignBrowserLanguage(null, "/en-GLOBAL/story")).toBe(false);
    expect(isForeignBrowserLanguage("zh-CN", "/story")).toBe(false);
  });
});

describe("Friendly Social Browser injected media script", () => {
  it("attributes the numbered Friendly global and keeps app frames errors", () => {
    const storyUrl = `${origin}/en-GB/story`;
    const message =
      "undefined is not an object (evaluating 'window.__24059_Friendly.mediaPlayerBridge.resumePlayingInBackground')";
    const stack = `@${storyUrl}:1:66`;
    const attributed = classifyErrorSource({
      message,
      filename: storyUrl,
      lineno: 1,
      stack,
      pageOrigin: origin,
      pageUrl: storyUrl,
    });
    expect(attributed.errorSource).toBe("injected-global");
    const params = {
      isTrusted: true,
      fromDocument: true,
      errorName: "TypeError",
      errorMessage: message,
      attributed,
      stack,
      documentUrls: [storyUrl],
    };
    expect(isHostWebViewBridgeException(params)).toBe(true);
    expect(
      isHostWebViewBridgeException({
        ...params,
        stack: `${stack}\nf@${origin}${asset}:1:10`,
      }),
    ).toBe(false);
    expect(
      isHostWebViewBridgeException({ ...params, errorName: "RangeError" }),
    ).toBe(false);
  });

  it("classifies Android WebView evaluateJavascript 'Unexpected token else' when no inline script has else at that column", () => {
    const base = {
      isTrusted: true,
      fromDocument: true,
      errorName: "SyntaxError",
      errorMessage: "Unexpected token 'else'",
      lineno: 1,
      colno: 219,
      userAgent:
        "Mozilla/5.0 (Linux; Android 16; SM-X216B Build/BP2A.250605.031.A3; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/159.0.8154.107 Safari/537.36",
      stack: "SyntaxError: Unexpected token 'else'",
      inlineElse: {
        inlineScriptCount: 59,
        inlineScriptsWithElseAtColumn: 0,
      },
    };
    expect(isAndroidWebViewInjectedElseSyntaxError(base)).toBe(true);
    // Reject if any inline script actually has `else` at that column.
    expect(
      isAndroidWebViewInjectedElseSyntaxError({
        ...base,
        inlineElse: { inlineScriptCount: 59, inlineScriptsWithElseAtColumn: 1 },
      }),
    ).toBe(false);
    // Reject outside Android WebView.
    expect(
      isAndroidWebViewInjectedElseSyntaxError({
        ...base,
        userAgent:
          "Mozilla/5.0 (Linux; Android 16; SM-X216B) AppleWebKit/537.36 Chrome/159.0.0.0 Safari/537.36",
      }),
    ).toBe(false);
    // Reject if stack carries any frame.
    expect(
      isAndroidWebViewInjectedElseSyntaxError({
        ...base,
        stack: `SyntaxError: Unexpected token 'else'\n    at ${origin}${asset}:1:219`,
      }),
    ).toBe(false);
  });
});
