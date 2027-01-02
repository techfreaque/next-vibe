/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";

import {
  isForeignProxyUnreachableWebVitalsResponse,
  isForeignProxyRateLimitResponse,
} from "../unified-ui/hooks/call-api-report-policy";
import {
  describeExternalImageFallback,
  externalImageFallbackDecodedAfterDetach,
  hasVisibleExternalImageFallback,
  recordExternalImageFallback,
} from "./client-context";
import { classifyErrorSource } from "./error-source";
import type { EndpointLogger, LoggerMetadata } from "./types";
import {
  browserStackEvidence,
  isAndroidWebViewAssetLoaderOpaqueScriptError,
  braveWalletInjectionMismatches,
  isBraveWalletInjectionException,
  isInjectedSnippetHelperException,
  isCrossRealmMaskedExtensionRejection,
  isMaskedExtensionApiRejection,
  recordChromeIosTranslatorFailure,
  isCrawlerSkippedImageResource,
  isForeignCrossOriginScriptResource,
  extensionWrappedFetchFailure,
  isGatewayOutsideOurEdges,
  isForeignProxyRateLimitedResource,
  isForeignSourcelessImage,
  isForeignSourcelessMedia,
  isGoogleTranslateOpaqueScriptError,
  isUndecodablePickedMedia,
  isHandledExternalImagePreviewFallback,
  isHiddenAbortedEdgeImage,
  isHiddenAbortedEdgeImagePreload,
  isExternalImageBlockedByClient,
  isSameOriginImageBlockedByClient,
  isHiddenUnansweredExternalImageCopy,
  isHiddenDecodedExternalImageFallback,
  isHiddenUnansweredSameOriginImage,
  isHostInjectedOpaqueScriptError,
  isIosBraveOpaqueScriptError,
  isMqqBrowserInjectedOpaqueScriptError,
  isPagehideCancelledResource,
  chunkRetryRefused,
  isPagehideDuringWebpackChunkRetry,
  isRecoveredSameOriginEdgeImage,
  isRetryablePublicEdgeImageBody,
  isTranslatedPageHydrationMismatch,
  isTranslatorDisabledRejection,
  parseNextRedirectFlightError,
  shouldLogResourceFailureAsInfo,
} from "./global-error-listeners";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "./operational-outcomes";
import { describeUrl } from "./resource-diagnostics";

it("distinguishes extension, application, native, and repeating frames", () => {
  expect(
    browserStackEvidence(
      [
        "RangeError: fixture",
        "    at recurse (https://example.test/_next/static/chunks/test.js:1:20)",
        "    at recurse (https://example.test/_next/static/chunks/test.js:1:20)",
        "probe@chrome-extension://fixture/script.js:1:5",
        "map@[native code]",
        "after@https://example.test/page:12:8",
      ].join("\n"),
    ),
  ).toEqual({
    applicationFrames: 2,
    extensionFrames: 1,
    nativeFrames: 1,
    otherFrames: 1,
    longestRepeatedFrame: 2,
  });
});

describe("isPagehideCancelledResource", () => {
  it("recognizes browser-aborted subresources when pagehide interrupts loading", () => {
    expect(
      isPagehideCancelledResource({
        responseSource: "never-sent",
        responseStatus: 0,
        resourceTimingPhase: "no-request-start",
      }),
    ).toBe(true);
    expect(
      isPagehideCancelledResource({
        responseSource: null,
        responseStatus: 0,
        resourceTimingPhase: "opaque",
      }),
    ).toBe(true);
    expect(
      isPagehideCancelledResource({
        responseSource: null,
        responseStatus: null,
        resourceTimingPhase: "unavailable",
      }),
    ).toBe(true);
  });

  it("keeps real HTTP asset errors as warnings even if pagehide interrupts recheck", () => {
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 404,
        resourceTimingPhase: "response",
      }),
    ).toBe(false);
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 502,
        resourceTimingPhase: "response",
      }),
    ).toBe(false);
  });
});

describe("isCrawlerSkippedImageResource", () => {
  const skippedByCrawler = {
    tag: "img",
    browserAutomation: "other-crawler",
    responseSource: "never-sent",
    responseStatus: 0,
    resourceTimingPhase: "no-request-start",
    nearbyAssetResponses: 99,
    nearbyAssetHttpErrors: 0,
  };

  it("counts unsent image fetches by declared crawlers when other page assets loaded cleanly", () => {
    expect(isCrawlerSkippedImageResource(skippedByCrawler)).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.CRAWLER_IMAGE_SKIPPED),
    ).toBe(true);
  });

  it("keeps human browsers, scripts, HTTP errors, and pages with asset errors at warning", () => {
    expect(
      isCrawlerSkippedImageResource({
        ...skippedByCrawler,
        browserAutomation: null,
      }),
    ).toBe(false);
    expect(
      isCrawlerSkippedImageResource({ ...skippedByCrawler, tag: "script" }),
    ).toBe(false);
    expect(
      isCrawlerSkippedImageResource({
        ...skippedByCrawler,
        responseSource: "edge",
        responseStatus: 404,
        resourceTimingPhase: "response",
      }),
    ).toBe(false);
    expect(
      isCrawlerSkippedImageResource({
        ...skippedByCrawler,
        nearbyAssetResponses: 0,
      }),
    ).toBe(false);
    expect(
      isCrawlerSkippedImageResource({
        ...skippedByCrawler,
        nearbyAssetHttpErrors: 1,
      }),
    ).toBe(false);
  });
});

describe("isForeignCrossOriginScriptResource", () => {
  const foreignAdblockScript = {
    tag: "script",
    applicationBundle: false,
    foreignElement: true,
    resourceOrigin: "cross-origin",
    resourceExtensionOrigin: null,
  };

  it("counts foreign cross-origin and extension-scheme injected scripts", () => {
    expect(isForeignCrossOriginScriptResource(foreignAdblockScript)).toBe(true);
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        resourceOrigin: null,
        resourceExtensionOrigin: "chrome-extension://example",
      }),
    ).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.FOREIGN_SCRIPT_LOAD_FAILED),
    ).toBe(true);
  });

  it("counts a foreign stylesheet whose template name was never filled in", () => {
    const pulltab = {
      ...foreignAdblockScript,
      tag: "link",
      resourceOrigin: "same-origin",
      resource: "/pt-BR/threads/incognito/__PULLTAB_CSS_URL__",
    };
    expect(isForeignCrossOriginScriptResource(pulltab)).toBe(true);
    expect(
      isForeignCrossOriginScriptResource({ ...pulltab, foreignElement: false }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        ...pulltab,
        resource: "/pt-BR/threads/incognito/missing.css",
      }),
    ).toBe(false);
  });

  it("counts a chunk of another bundle asked for at our site root", () => {
    const rootChunk = {
      ...foreignAdblockScript,
      resourceOrigin: "same-origin",
      resource: "/static/chunks/602.01f3c8ec.js",
      scriptWebpackManaged: false,
    };
    expect(isForeignCrossOriginScriptResource(rootChunk)).toBe(true);
    // Our own loader with a lost path prefix stays a warning.
    for (const own of [
      { scriptWebpackManaged: true },
      { foreignElement: false },
      { applicationBundle: true },
      { resource: "/vibe-frame/vibe-frame.js" },
    ]) {
      expect(isForeignCrossOriginScriptResource({ ...rootChunk, ...own })).toBe(
        false,
      );
    }
  });

  it("keeps same-origin, React-rendered, application-bundle, and non-script failures at warning", () => {
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        resourceOrigin: "same-origin",
      }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        foreignElement: false,
      }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        applicationBundle: true,
      }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        tag: "img",
      }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        ...foreignAdblockScript,
        resourceOrigin: null,
        resourceExtensionOrigin: null,
      }),
    ).toBe(false);
  });
});

describe("isIosBraveOpaqueScriptError", () => {
  const baseOpaqueDiag: NonNullable<
    Parameters<typeof isIosBraveOpaqueScriptError>[0]["opaqueDiag"]
  > = {
    opaqueErrorHint: "ios-brave-webkit",
    crossOriginScripts: "",
    crossOriginScriptsWithoutCors: "",
    crossOriginIframes: "",
    isEmbeddedDocument: false,
  };
  const iosBraveOpaqueSample: Parameters<
    typeof isIosBraveOpaqueScriptError
  >[0] = {
    isTrusted: true,
    message: "Script error.",
    filename: "",
    lineno: 0,
    colno: 0,
    hasErrorObject: false,
    errorSource: "opaque-cross-origin",
    opaqueDiag: baseOpaqueDiag,
    opaqueScriptTiming: {
      crossOriginScript: null,
      nonHttpScript: null,
    },
    scriptElementLoads: [{ kind: "application-bundle" }],
    executingScript: null,
  };

  it("counts verified iOS Brave WebKit opaque injected script errors with zero cross-origin scripts", () => {
    expect(isIosBraveOpaqueScriptError(iosBraveOpaqueSample)).toBe(true);
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.IOS_BRAVE_OPAQUE_SCRIPT_ERROR,
      ),
    ).toBe(true);
  });

  it("counts a muted error on any browser when the page runs no cross-origin script", () => {
    // Prod 9719fca2: VivoBrowser 31 / Android 16, only our bundle loaded.
    const vivoDiag: typeof baseOpaqueDiag = {
      ...baseOpaqueDiag,
      opaqueErrorHint: "extension-or-content-script",
    };
    const vivo: typeof iosBraveOpaqueSample = {
      ...iosBraveOpaqueSample,
      opaqueDiag: vivoDiag,
    };
    expect(isHostInjectedOpaqueScriptError(vivo)).toBe(true);
    expect(isIosBraveOpaqueScriptError(vivo)).toBe(false);
    expect(
      isHostInjectedOpaqueScriptError({
        ...vivo,
        opaqueDiag: { ...vivoDiag, crossOriginIframes: "https://x.example" },
      }),
    ).toBe(false);
    expect(
      isHostInjectedOpaqueScriptError({
        ...vivo,
        scriptElementLoads: [{ kind: "cross-origin" }],
      }),
    ).toBe(false);
    expect(
      isHostInjectedOpaqueScriptError({ ...vivo, opaqueScriptTiming: null }),
    ).toBe(false);
  });

  it("counts opaque Script errors from Google Translate injected scripts only when no other cross-origin scripts exist (prod dakEG_-nzvpXye-m)", () => {
    const gtBase = {
      ...iosBraveOpaqueSample,
      opaqueDiag: {
        ...baseOpaqueDiag,
        crossOriginScripts:
          "https://translate.google.com, https://translate.googleapis.com",
        crossOriginScriptsWithoutCors:
          "https://translate.google.com, https://translate.googleapis.com",
        sameOriginScriptsWithoutCors: 0,
        opaqueErrorHint: "cross-origin-script-without-cors" as const,
      },
      translatedClass: false,
      fontWrapperCount: 142,
      extensionMarkers: "fontWrappers",
    };
    expect(isGoogleTranslateOpaqueScriptError(gtBase)).toBe(true);
    // Before any text is translated, with no markers on the page.
    expect(
      isGoogleTranslateOpaqueScriptError({
        ...gtBase,
        fontWrapperCount: 0,
        extensionMarkers: "",
      }),
    ).toBe(true);
    expect(
      isGoogleTranslateOpaqueScriptError({
        ...gtBase,
        opaqueDiag: {
          ...gtBase.opaqueDiag,
          crossOriginScripts:
            "https://translate.google.com, https://cdn.example.com",
          crossOriginScriptsWithoutCors:
            "https://translate.google.com, https://cdn.example.com",
        },
      }),
    ).toBe(false);
    // One late chunk of our own is same-origin and can never be muted.
    expect(
      isGoogleTranslateOpaqueScriptError({
        ...gtBase,
        opaqueDiag: {
          ...gtBase.opaqueDiag,
          sameOriginScriptsWithoutCors: 1,
        },
      }),
    ).toBe(true);
    expect(
      isGoogleTranslateOpaqueScriptError({
        ...gtBase,
        executingScript: {
          kind: "cross-origin" as const,
          origin: "https://cdn.example.com",
          applicationAsset: null,
          cors: "unset" as const,
        },
      }),
    ).toBe(false);
  });

  it("counts MQQBrowser-injected qq.com executing scripts causing muted Script errors (prod dakEG_-nzvpXye-m)", () => {
    const mqqBase = {
      ...iosBraveOpaqueSample,
      userAgent:
        "Mozilla/5.0 (Linux; U; Android 14; zh-cn) AppleWebKit/537.36 Chrome/121.0.6167.71 MQQBrowser/20.8 Mobile Safari/537.36",
      opaqueDiag: {
        ...baseOpaqueDiag,
        crossOriginScripts: "https://bak.res.qq.com",
        crossOriginScriptsWithoutCors: "https://bak.res.qq.com",
        sameOriginScriptsWithoutCors: 0,
        opaqueErrorHint: "cross-origin-script-without-cors" as const,
      },
      executingScript: {
        kind: "cross-origin" as const,
        origin: "https://bak.res.qq.com",
        applicationAsset: null,
        cors: "unset" as const,
      },
    };
    expect(isMqqBrowserInjectedOpaqueScriptError(mqqBase)).toBe(true);
    expect(
      isMqqBrowserInjectedOpaqueScriptError({
        ...mqqBase,
        userAgent: "Mozilla/5.0 Chrome/158.0.0.0 Safari/537.36",
      }),
    ).toBe(false);
    expect(
      isMqqBrowserInjectedOpaqueScriptError({
        ...mqqBase,
        executingScript: {
          ...mqqBase.executingScript,
          origin: "https://cdn.example.com",
        },
      }),
    ).toBe(false);
    // A click handler has no current script (2027-01-01).
    const inCallback = { ...mqqBase, executingScript: null };
    expect(isMqqBrowserInjectedOpaqueScriptError(inCallback)).toBe(true);
    expect(
      isMqqBrowserInjectedOpaqueScriptError({
        ...inCallback,
        opaqueDiag: {
          ...mqqBase.opaqueDiag,
          crossOriginScripts:
            "https://bak.res.qq.com/, https://cdn.example.com",
        },
      }),
    ).toBe(false);
    expect(
      isMqqBrowserInjectedOpaqueScriptError({
        ...inCallback,
        opaqueDiag: {
          ...mqqBase.opaqueDiag,
          crossOriginIframes: "https://frame.example.com",
        },
      }),
    ).toBe(false);
  });

  it("counts foreign extension-injected <link> stylesheets and cross-origin pagehide cancellations (prod 1rX3uRnia1rh14_t, sA2x55jKgq-JrI2y)", () => {
    expect(
      isForeignCrossOriginScriptResource({
        tag: "link",
        applicationBundle: false,
        foreignElement: true,
        resourceOrigin: "cross-origin",
        resourceExtensionOrigin: "chrome-extension://abcdefghijklmnop",
      }),
    ).toBe(true);
    // Browser-injected `chrome://` stylesheets (e.g. Norton Neo, prod 1rX3uRnia1rh14_t).
    expect(
      isForeignCrossOriginScriptResource({
        tag: "link",
        applicationBundle: false,
        foreignElement: true,
        resourceOrigin: "cross-origin",
        resourceExtensionOrigin: null,
        resourceScheme: "chrome:",
      }),
    ).toBe(true);
    expect(
      isForeignCrossOriginScriptResource({
        tag: "link",
        applicationBundle: false,
        foreignElement: true,
        resourceOrigin: "cross-origin",
        resourceExtensionOrigin: null,
        resourceScheme: "https:",
      }),
    ).toBe(false);
    // Keep non-extension cross-origin <link> (e.g. external stylesheets) and
    // our own React-rendered <link> at warning level.
    expect(
      isForeignCrossOriginScriptResource({
        tag: "link",
        applicationBundle: false,
        foreignElement: true,
        resourceOrigin: "cross-origin",
        resourceExtensionOrigin: null,
      }),
    ).toBe(false);
    expect(
      isForeignCrossOriginScriptResource({
        tag: "link",
        applicationBundle: false,
        foreignElement: false,
        resourceOrigin: "cross-origin",
        resourceExtensionOrigin: "chrome-extension://abcdefghijklmnop",
      }),
    ).toBe(false);
    expect(
      isPagehideCancelledResource({
        responseSource: null,
        responseStatus: null,
        resourceTimingPhase: "cross-origin-timing-hidden",
      }),
    ).toBe(true);
  });

  it("keeps other browsers, cross-origin scripts, executing scripts, and untrusted or non-muted events as errors", () => {
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        opaqueDiag: {
          ...baseOpaqueDiag,
          opaqueErrorHint: "extension-or-content-script",
        },
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        opaqueDiag: {
          ...baseOpaqueDiag,
          crossOriginScripts: "https://cdn.example.com",
        },
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        opaqueDiag: {
          ...baseOpaqueDiag,
          isEmbeddedDocument: true,
        },
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        opaqueScriptTiming: null,
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        scriptElementLoads: [{ kind: "cross-origin" }],
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        executingScript: {
          kind: "application-bundle",
          origin: null,
          applicationAsset: "/_next/static/chunks/main.js",
          cors: "unset",
        },
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        isTrusted: false,
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        hasErrorObject: true,
      }),
    ).toBe(false);
    expect(
      isIosBraveOpaqueScriptError({
        ...iosBraveOpaqueSample,
        lineno: 1,
      }),
    ).toBe(false);
  });
});

describe("isBraveWalletInjectionException", () => {
  const sampleUrl = "https://unbottled.ai/en-GLOBAL/threads/incognito/123";
  const baseSample = {
    isTrusted: true,
    fromDocument: true,
    lineno: 1,
    colno: 16,
    filename: sampleUrl,
    errorName: "TypeError",
    errorMessage:
      "undefined is not an object (evaluating 'window.ethereum.emit')",
    errorStack: `global code@${sampleUrl}:1:16`,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2.1 Mobile/15E148 Safari/604.1 Brave",
    maxTouchPoints: 5,
  };

  it("matches iOS Brave WebKit standalone window.ethereum.emit and selectedAddress injections", () => {
    expect(isBraveWalletInjectionException(baseSample)).toBe(true);
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        errorMessage:
          "undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')",
      }),
    ).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.BRAVE_WALLET_EXCEPTION),
    ).toBe(true);
  });

  it("matches when the event filename carries a query or hash the stack omits", () => {
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        filename: `${sampleUrl}?utm_source=x#top`,
        errorStack: `global code@${sampleUrl}:1:16`,
      }),
    ).toBe(true);
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        filename: sampleUrl,
        errorStack: `global code@${sampleUrl}?utm_source=x:1:16`,
      }),
    ).toBe(true);
  });

  it("names the failed predicates", () => {
    expect(braveWalletInjectionMismatches(baseSample)).toEqual([]);
    expect(
      braveWalletInjectionMismatches({
        ...baseSample,
        isTrusted: false,
        maxTouchPoints: 0,
        userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome/120.0 Safari/537.36",
      }),
    ).toEqual(["isTrusted", "userAgent"]);
  });

  it("rejects non-Brave browsers, app stacks, untrusted events, and unknown messages", () => {
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      }),
    ).toBe(false);
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        errorStack:
          "fn@https://unbottled.ai/_next/static/chunks/app.js:1:16\nglobal code@https://unbottled.ai/en-GLOBAL/threads/incognito/123:1:16",
      }),
    ).toBe(false);
    expect(
      isBraveWalletInjectionException({ ...baseSample, isTrusted: false }),
    ).toBe(false);
    expect(
      isBraveWalletInjectionException({ ...baseSample, fromDocument: false }),
    ).toBe(false);
    expect(
      isBraveWalletInjectionException({
        ...baseSample,
        errorMessage:
          "undefined is not an object (evaluating 'window.ethereum.request')",
      }),
    ).toBe(false);
  });
});

describe("isHiddenUnansweredSameOriginImage", () => {
  const unanswered = {
    tag: "img",
    visibilityAtFailure: "hidden" as const,
    resourceOrigin: "same-origin",
    responseSource: "never-sent",
    responseStatus: 0,
  };

  it("matches a same-origin image that got no answer while the tab was hidden", () => {
    expect(isHiddenUnansweredSameOriginImage(unanswered)).toBe(true);
    expect(
      isHiddenUnansweredSameOriginImage({
        ...unanswered,
        responseSource: null,
        responseStatus: null,
      }),
    ).toBe(true);
  });

  it("keeps visible, answered, cross-origin and non-image failures out", () => {
    expect(
      isHiddenUnansweredSameOriginImage({
        ...unanswered,
        visibilityAtFailure: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredSameOriginImage({
        ...unanswered,
        responseSource: "edge",
        responseStatus: 404,
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredSameOriginImage({
        ...unanswered,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredSameOriginImage({ ...unanswered, tag: "script" }),
    ).toBe(false);
  });
});

describe("isHiddenAbortedEdgeImage", () => {
  const hiddenEdgeImage = {
    tag: "img",
    visibilityAtFailure: "hidden" as const,
    resourceOrigin: "same-origin",
    responseSource: "edge",
    responseStatus: 200,
    responseMediaType: "image",
    nearbyAssetEdgeTransfers: 21,
    nearbyAssetHttpErrors: 0,
  };

  it("matches same-origin edge-200 images aborted mid-body while the tab is hidden on a healthy page", () => {
    expect(isHiddenAbortedEdgeImage(hiddenEdgeImage)).toBe(true);
    // _RNqESdwchrd2WRK: TwitterAndroid WebView publishes no content type
    expect(
      isHiddenAbortedEdgeImage({ ...hiddenEdgeImage, responseMediaType: null }),
    ).toBe(true);
  });

  it("keeps visible failures, HTTP errors, cross-origin assets, non-images, and unhealthy pages at warning", () => {
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        visibilityAtFailure: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        responseStatus: 503,
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        responseSource: "network",
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        responseMediaType: "text",
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        nearbyAssetEdgeTransfers: 0,
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        nearbyAssetHttpErrors: 1,
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        ...hiddenEdgeImage,
        tag: "script",
      }),
    ).toBe(false);
  });
});

it("retries public badges and header logos with a unique edge-200 body receipt", () => {
  const badge = {
    tag: "img",
    resource: "/images/badges/devtoollab.svg",
    resourceOrigin: "same-origin",
    responseSource: "edge",
    responseStatus: 200,
    responseMediaType: null,
    responseReadMs: 85_382,
    resourceTimingCandidateCount: 1,
    foreignElement: false,
    imageUsesSrcset: false,
    visibilityAtFailure: "visible" as const,
  };

  expect(isRetryablePublicEdgeImageBody(badge)).toBe(true);
  for (const resource of [
    "/images/unbottled-icon.png",
    "/images/unbottled-icon-white.png",
  ]) {
    expect(
      isRetryablePublicEdgeImageBody({
        ...badge,
        resource,
        responseMediaType: "image",
        responseReadMs: 25_273,
      }),
    ).toBe(true);
  }
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, visibilityAtFailure: "hidden" }),
  ).toBe(true);
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, visibilityAtFailure: null }),
  ).toBe(false);
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, resource: "/images/badges/:id" }),
  ).toBe(true);
  expect(isRetryablePublicEdgeImageBody({ ...badge, responseStatus: 503 })).toBe(
    false,
  );
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, responseMediaType: "html" }),
  ).toBe(false);
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, resourceTimingCandidateCount: 2 }),
  ).toBe(false);
  expect(
    isRetryablePublicEdgeImageBody({ ...badge, resource: "/api/attachment" }),
  ).toBe(false);
  expect(isRetryablePublicEdgeImageBody({ ...badge, imageUsesSrcset: true })).toBe(
    false,
  );
});

describe("isRecoveredSameOriginEdgeImage", () => {
  const truncatedAttachmentImage = {
    tag: "img",
    resourceOrigin: "same-origin",
    responseSource: "edge",
    responseStatus: 200,
    responseMediaType: "image",
    resourceFailureKind: "body-received",
  };

  it("matches same-origin edge-200 images truncated mid-body after a retry recovers them", () => {
    expect(isRecoveredSameOriginEdgeImage(truncatedAttachmentImage)).toBe(true);
  });

  it("keeps non-200, cross-origin, non-edge, non-image, and non-body failures at warning", () => {
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        responseStatus: 404,
      }),
    ).toBe(false);
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        responseSource: "network",
      }),
    ).toBe(false);
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        responseMediaType: "text",
      }),
    ).toBe(false);
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        resourceFailureKind: "http-error",
      }),
    ).toBe(false);
    expect(
      isRecoveredSameOriginEdgeImage({
        ...truncatedAttachmentImage,
        tag: "script",
      }),
    ).toBe(false);
  });
});

describe("external image preview fallback attribution", () => {
  it("registers the studio preview fallback as a client operational outcome", () => {
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.EXTERNAL_IMAGE_PREVIEW_FALLBACK,
      ),
    ).toBe(true);
  });

  it("counts a decoded copy whose element left with the page as handled", () => {
    // Prod 3A6zoOu_8NZ8t4sE 12-19: the badge host gave no answer for 5 s, the
    // badge swapped to its copy, the copy decoded, and the user had moved from
    // /story to a chat before the recheck.
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const originalImage = Object.getOwnPropertyDescriptor(
      globalThis,
      "HTMLImageElement",
    );
    Object.defineProperty(globalThis, "HTMLImageElement", {
      configurable: true,
      writable: true,
      value: dom.window.HTMLImageElement,
    });
    const external = "https://badges.example.com/badge.svg";
    const copy = "https://unbottled.example/images/badges/badge.svg";
    try {
      const wrapper = dom.window.document.createElement("span");
      const image = dom.window.document.createElement("img");
      wrapper.append(image);
      dom.window.document.body.append(wrapper);
      image.src = external;
      const failure = new dom.window.Event("error");
      image.dispatchEvent(failure);
      // The swap rendered before the fallback is recorded.
      image.src = copy;
      let decoded = false;
      Object.defineProperty(image, "currentSrc", { get: () => copy });
      Object.defineProperty(image, "complete", { get: () => decoded });
      Object.defineProperty(image, "naturalWidth", {
        get: () => (decoded ? 120 : 0),
      });
      recordExternalImageFallback(failure, wrapper, external);
      wrapper.remove();
      // Left before the copy loaded: nothing proves the badge would show.
      expect(externalImageFallbackDecodedAfterDetach(failure, external)).toBe(
        false,
      );
      expect(describeExternalImageFallback(failure, external)).toBe(
        "fallback-detached",
      );
      decoded = true;
      expect(externalImageFallbackDecodedAfterDetach(failure, external)).toBe(
        true,
      );
      expect(describeExternalImageFallback(failure, external)).toBe(
        "fallback-detached-copy-decoded",
      );
    } finally {
      if (originalImage) {
        Object.defineProperty(globalThis, "HTMLImageElement", originalImage);
      } else {
        Reflect.deleteProperty(globalThis, "HTMLImageElement");
      }
    }
  });

  it("recognizes only a connected visible fallback element linked to the same failure event", () => {
    const dom = new JSDOM("<!doctype html><html><body></body></html>");
    const originalGetComputedStyle = Object.getOwnPropertyDescriptor(
      globalThis,
      "getComputedStyle",
    );
    Object.defineProperty(globalThis, "getComputedStyle", {
      configurable: true,
      writable: true,
      value: dom.window.getComputedStyle.bind(dom.window),
    });
    const rectList = (count: number): DOMRectList => {
      const rects = Array.from({ length: count }, () => ({
        x: 0,
        y: 0,
        width: 120,
        height: 24,
        top: 0,
        right: 120,
        bottom: 24,
        left: 0,
        toJSON: (): Record<string, number> => ({}),
      }));
      return {
        length: rects.length,
        item: (index: number) => rects[index] ?? null,
        [Symbol.iterator]: function* (): ArrayIterator<DOMRect> {
          yield* rects;
        },
      };
    };
    const makeElement = (
      connected: boolean,
      rectCount: number,
      visibility: string,
    ): HTMLElement => {
      const el = dom.window.document.createElement("div");
      el.style.visibility = visibility;
      el.getClientRects = (): DOMRectList => rectList(rectCount);
      if (connected) {
        dom.window.document.body.append(el);
      }
      return el;
    };
    try {
      const visibleFailure = new dom.window.Event("error");
      const visibleFallback = makeElement(true, 1, "visible");
      recordExternalImageFallback(visibleFailure, visibleFallback);
      expect(hasVisibleExternalImageFallback(visibleFailure)).toBe(true);
      expect(describeExternalImageFallback(visibleFailure, null)).toBe(
        "visible",
      );
      visibleFallback.remove();
      // It was on screen when recorded: leaving the DOM before the recheck
      // (navigation, re-render) does not make the badge a failure.
      expect(hasVisibleExternalImageFallback(visibleFailure)).toBe(true);
      expect(describeExternalImageFallback(visibleFailure, null)).toBe(
        "fallback-detached-after-visible",
      );

      const unrecordedFailure = new dom.window.Event("error");
      expect(hasVisibleExternalImageFallback(unrecordedFailure)).toBe(false);
      expect(describeExternalImageFallback(unrecordedFailure, null)).toBe(
        "not-recorded",
      );

      const hiddenFailure = new dom.window.Event("error");
      recordExternalImageFallback(
        hiddenFailure,
        makeElement(true, 1, "hidden"),
      );
      expect(hasVisibleExternalImageFallback(hiddenFailure)).toBe(false);
      expect(describeExternalImageFallback(hiddenFailure, null)).toBe(
        "fallback-hidden",
      );

      const detachedFailure = new dom.window.Event("error");
      recordExternalImageFallback(
        detachedFailure,
        makeElement(false, 1, "visible"),
      );
      expect(hasVisibleExternalImageFallback(detachedFailure)).toBe(false);
      expect(describeExternalImageFallback(detachedFailure, null)).toBe(
        "fallback-detached",
      );

      const collapsedFailure = new dom.window.Event("error");
      recordExternalImageFallback(
        collapsedFailure,
        makeElement(true, 0, "visible"),
      );
      expect(hasVisibleExternalImageFallback(collapsedFailure)).toBe(false);
      expect(describeExternalImageFallback(collapsedFailure, null)).toBe(
        "fallback-without-layout-box",
      );
    } finally {
      if (originalGetComputedStyle) {
        Object.defineProperty(
          globalThis,
          "getComputedStyle",
          originalGetComputedStyle,
        );
      } else {
        Reflect.deleteProperty(globalThis, "getComputedStyle");
      }
    }
  });

  it("counts handled Studio preview fallbacks for external URLs and same-origin 404s only", () => {
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "https://external.example/missing.webp",
        responseStatus: 0,
        hasVisibleFallback: true,
      }),
    ).toBe(true);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id",
        responseStatus: 404,
        hasVisibleFallback: true,
      }),
    ).toBe(true);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id",
        responseStatus: 500,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id",
        responseStatus: 0,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/track",
        resourceSourceKind: "absolute",
        responseStatus: null,
        hasVisibleFallback: true,
      }),
    ).toBe(true);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/track",
        resourceSourceKind: "root-relative",
        responseStatus: null,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/track",
        resourceSourceKind: "absolute",
        responseStatus: 500,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/images/badges/example.svg",
        resourceSourceKind: "absolute",
        responseStatus: null,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id",
        resourceSourceKind: "absolute",
        responseStatus: 0,
        hasVisibleFallback: true,
      }),
    ).toBe(false);
    expect(
      isHandledExternalImagePreviewFallback({
        resource: "/api/en-GLOBAL/vibe/agent/chat/threads/files/:token/:id",
        responseStatus: 404,
        hasVisibleFallback: false,
      }),
    ).toBe(false);
  });

  it("recognizes a hidden tab external image fallback only when the swapped copy decoded (prod 3A6zoOu_8NZ8t4sE)", () => {
    const base = {
      completed: true,
      visibilityAtFailure: "hidden" as const,
      visibilityAtRecheck: "hidden" as const,
      imageHadLayoutBox: false,
      imageConnected: true,
      imageSourceChanged: true,
      imageDecoded: true,
      externalImageFallback: "fallback-without-layout-box",
    };
    expect(isHiddenDecodedExternalImageFallback(base)).toBe(true);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...base,
        visibilityAtRecheck: "visible",
      }),
    ).toBe(true);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...base,
        imageHadLayoutBox: true,
      }),
    ).toBe(false);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...base,
        visibilityAtFailure: "visible",
      }),
    ).toBe(true);
    expect(
      isHiddenDecodedExternalImageFallback({ ...base, imageDecoded: false }),
    ).toBe(false);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...base,
        imageSourceChanged: false,
      }),
    ).toBe(false);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...base,
        externalImageFallback: "not-recorded",
      }),
    ).toBe(false);
    // 3A6zoOu 12-18: the hotlink keeps its src and hides, a preloaded copy
    // decoded, the whole footer is display:none on the story home
    const siblingCopy = {
      ...base,
      visibilityAtFailure: "visible" as const,
      visibilityAtRecheck: "visible" as const,
      imageSourceChanged: false,
      imageDecoded: false,
      copyDecoded: true,
    };
    expect(isHiddenDecodedExternalImageFallback(siblingCopy)).toBe(true);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...siblingCopy,
        copyDecoded: false,
      }),
    ).toBe(false);
    expect(
      isHiddenDecodedExternalImageFallback({
        ...siblingCopy,
        imageHadLayoutBox: true,
      }),
    ).toBe(false);
  });

  it("counts Android WebViewAssetLoader opaque script errors when document.currentScript proves the origin (prod dakEG_-nzvpXye-m)", () => {
    const webViewOpaque = {
      isTrusted: true,
      hasErrorObject: false,
      message: "Script error.",
      filename: "",
      lineno: 0,
      colno: 0,
      errorSource: "opaque-cross-origin",
      executingScript: {
        kind: "cross-origin",
        cors: "unset",
        origin: "https://appassets.androidplatform.net/",
        applicationAsset: null,
      },
      userAgent:
        "Mozilla/5.0 (Linux; Android 16; Model Build/XYZ; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.0.0 Mobile Safari/537.36",
    };
    expect(isAndroidWebViewAssetLoaderOpaqueScriptError(webViewOpaque)).toBe(
      true,
    );
    expect(
      isAndroidWebViewAssetLoaderOpaqueScriptError({
        ...webViewOpaque,
        userAgent:
          "Mozilla/5.0 (Linux; diordnA 16; Model Build/XYZ; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.0.0 eliboM Safari/537.36",
      }),
    ).toBe(true);
    expect(
      isAndroidWebViewAssetLoaderOpaqueScriptError({
        ...webViewOpaque,
        userAgent:
          "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36",
      }),
    ).toBe(false);
    expect(
      isAndroidWebViewAssetLoaderOpaqueScriptError({
        ...webViewOpaque,
        executingScript: {
          ...webViewOpaque.executingScript,
          origin: "https://cdn.example.com/",
        },
      }),
    ).toBe(false);
    expect(
      isAndroidWebViewAssetLoaderOpaqueScriptError({
        ...webViewOpaque,
        executingScript: {
          ...webViewOpaque.executingScript,
          applicationAsset: "/_next/static/chunks/app.js",
        },
      }),
    ).toBe(false);
  });

  it("logs hidden-tab badge pagehide aborts at info without downgrading visible badge retries (prod HS_w2b5NhUmnSmV8)", () => {
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: true,
        retryablePublicImageBody: true,
        completed: false,
        hiddenAbortedEdgeImage: true,
      }),
    ).toBe(true);
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: true,
        retryablePublicImageBody: true,
        completed: true,
        hiddenAbortedEdgeImage: false,
      }),
    ).toBe(false);
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: true,
        retryablePublicImageBody: true,
        completed: true,
        hiddenAbortedEdgeImage: true,
      }),
    ).toBe(true);
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: true,
        retryablePublicImageBody: false,
        completed: true,
        hiddenAbortedEdgeImage: false,
      }),
    ).toBe(true);
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: false,
        retryablePublicImageBody: false,
        completed: false,
        hiddenAbortedEdgeImage: true,
      }),
    ).toBe(false);
    // Pagehide interrupting a visible badge recheck before the retry could run
    // (prod HS_w2b5NhUmnSmV8) logs at info when `isPagehideCancelledResource`
    // proved observedRecovery, while non-recovered aborts stay warnings.
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: true,
        retryablePublicImageBody: true,
        completed: false,
        hiddenAbortedEdgeImage: false,
      }),
    ).toBe(true);
    expect(
      shouldLogResourceFailureAsInfo({
        observedRecovery: false,
        retryablePublicImageBody: true,
        completed: false,
        hiddenAbortedEdgeImage: false,
      }),
    ).toBe(false);
  });

  it("keeps shipped public badge filenames identifiable instead of collapsing them to :id (prod W02o2NYy06N3aZDj)", () => {
    const dom = new JSDOM("<!doctype html><body></body>", {
      url: "https://example.com/en-GLOBAL/story",
    });
    const originalWindow = Object.getOwnPropertyDescriptor(
      globalThis,
      "window",
    );
    Object.defineProperty(globalThis, "window", {
      value: dom.window,
      configurable: true,
    });
    try {
      expect(describeUrl("/images/badges/devhub.svg")).toBe(
        "/images/badges/devhub.svg",
      );
      expect(describeUrl("/images/badges/anotherdirectory-light.svg")).toBe(
        "/images/badges/anotherdirectory-light.svg",
      );
      expect(describeUrl("/images/badges/launchnest-dark.svg")).toBe(
        "/images/badges/launchnest-dark.svg",
      );
    } finally {
      if (originalWindow) {
        Object.defineProperty(globalThis, "window", originalWindow);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      dom.window.close();
    }
  });
});

describe("isForeignSourcelessImage", () => {
  // Prod p60Y8g (2026-12-08): an extension's sidebar thumb with src="".
  const injectedThumb = {
    tag: "img",
    applicationBundle: false,
    foreignElement: true,
    resourceSourceKind: "empty",
  };

  it("counts an injected image that has no source", () => {
    expect(isForeignSourcelessImage(injectedThumb)).toBe(true);
    expect(
      isForeignSourcelessImage({
        ...injectedThumb,
        resourceSourceKind: "missing",
      }),
    ).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.FOREIGN_SOURCELESS_IMAGE),
    ).toBe(true);
  });

  it("keeps our images and any image with a real source at warning", () => {
    expect(
      isForeignSourcelessImage({ ...injectedThumb, foreignElement: false }),
    ).toBe(false);
    expect(
      isForeignSourcelessImage({
        ...injectedThumb,
        resourceSourceKind: "root-relative",
      }),
    ).toBe(false);
    expect(
      isForeignSourcelessImage({ ...injectedThumb, applicationBundle: true }),
    ).toBe(false);
    expect(isForeignSourcelessImage({ ...injectedThumb, tag: "script" })).toBe(
      false,
    );
  });
});

describe("isForeignSourcelessMedia", () => {
  // Prod Fa0WS7-2tahAki-N (2026-12-15): an extension's body > audio.audio-for-speech
  // with empty src, no selected source, NETWORK_NO_SOURCE, MEDIA_ERR_SRC_NOT_SUPPORTED.
  const injectedAudio = {
    tag: "audio",
    applicationBundle: false,
    foreignElement: true,
    resourceSourceKind: "empty",
    mediaSelectedSource: false,
    mediaNetworkState: 3,
    mediaErrorCode: 4,
    resourceTimingCandidateCount: 0,
  };

  it("counts an injected sourceless audio or video element with no network attempt", () => {
    expect(isForeignSourcelessMedia(injectedAudio)).toBe(true);
    expect(
      isForeignSourcelessMedia({
        ...injectedAudio,
        tag: "video",
        resourceSourceKind: "missing",
      }),
    ).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.FOREIGN_SOURCELESS_MEDIA),
    ).toBe(true);
  });

  it("keeps React-rendered media, sourced media, and network failures at warning", () => {
    expect(
      isForeignSourcelessMedia({ ...injectedAudio, foreignElement: false }),
    ).toBe(false);
    expect(
      isForeignSourcelessMedia({
        ...injectedAudio,
        resourceSourceKind: "root-relative",
      }),
    ).toBe(false);
    expect(
      isForeignSourcelessMedia({ ...injectedAudio, mediaSelectedSource: true }),
    ).toBe(false);
    expect(
      isForeignSourcelessMedia({ ...injectedAudio, mediaNetworkState: 2 }),
    ).toBe(false);
    expect(
      isForeignSourcelessMedia({ ...injectedAudio, mediaErrorCode: 2 }),
    ).toBe(false);
    expect(
      isForeignSourcelessMedia({
        ...injectedAudio,
        resourceTimingCandidateCount: 1,
      }),
    ).toBe(false);
    expect(isForeignSourcelessMedia({ ...injectedAudio, tag: "img" })).toBe(
      false,
    );
  });
});

describe("429 from a proxy outside our edge", () => {
  it("counts a same-origin asset 429 without our edge Server-Timing", () => {
    const envoyBadge: Parameters<typeof isForeignProxyRateLimitedResource>[0] =
      {
        resourceOrigin: "same-origin",
        responseStatus: 429,
        resourceTimingPhase: "response",
        edgeTimingNode: null,
        edgeRequestId: null,
        proxyTimingStage: null,
      };
    expect(
      isClientOperationalOutcome(OperationalOutcome.FOREIGN_PROXY_RATE_LIMITED),
    ).toBe(true);
    expect(isForeignProxyRateLimitedResource(envoyBadge)).toBe(true);
    expect(
      isForeignProxyRateLimitedResource({
        ...envoyBadge,
        edgeTimingNode: "s1",
      }),
    ).toBe(false);
    expect(
      isForeignProxyRateLimitedResource({
        ...envoyBadge,
        resourceOrigin: "cross-origin",
      }),
    ).toBe(false);
    expect(
      isForeignProxyRateLimitedResource({ ...envoyBadge, responseStatus: 503 }),
    ).toBe(false);
    expect(
      isForeignProxyRateLimitedResource({
        ...envoyBadge,
        resourceTimingPhase: "unavailable",
      }),
    ).toBe(false);
  });

  it("counts an API 429 from a foreign server header only", () => {
    const envoyApi: Parameters<typeof isForeignProxyRateLimitResponse>[0] = {
      status: 429,
      server: "envoy",
      contentType: null,
      responseType: "basic",
      poweredBy: null,
      servedBy: null,
      hasVibeCors: false,
      haUpstreamObserved: false,
      edgeRequestId: null,
      edgeTimingNode: null,
      proxyTimingStage: null,
      responseRequestId: null,
      via: null,
    };
    expect(isForeignProxyRateLimitResponse(envoyApi)).toBe(true);
    for (const ours of [
      { server: "Caddy" },
      { server: null },
      { via: "1.1 Caddy" },
      { edgeTimingNode: "s2" },
      { responseRequestId: "6926a399-c485-4235-9cfa-81585d62a2cf" },
      { hasVibeCors: true },
      { status: 503 },
    ] satisfies Partial<typeof envoyApi>[]) {
      expect(isForeignProxyRateLimitResponse({ ...envoyApi, ...ours })).toBe(
        false,
      );
    }
  });

  it("counts stackless translateDisabled rejections on translated pages only (prod 5HajmCRyOQwp4ypX)", () => {
    const translatedDom = {
      translatedClass: true,
      fontWrapperCount: 0,
      extensionMarkers: "",
      htmlLang: "en",
      pathname: "/en-GLOBAL/threads/incognito/new",
    };
    expect(
      isTranslatorDisabledRejection(
        {
          summary: "Error: translateDisabled",
          reasonType: "object",
          reasonStack: null,
        },
        translatedDom,
      ),
    ).toBe(true);
    expect(
      isTranslatorDisabledRejection(
        {
          summary: "Error: translateDisabled",
          reasonType: "object",
          reasonStack: null,
        },
        { ...translatedDom, translatedClass: false },
      ),
    ).toBe(false);
    expect(
      isTranslatorDisabledRejection(
        {
          summary: "Error: translateDisabled",
          reasonType: "object",
          reasonStack: "Error: translateDisabled\n at app.js:1:1",
        },
        translatedDom,
      ),
    ).toBe(false);
    expect(
      isTranslatedPageHydrationMismatch({
        errorMessage:
          "Minified React error #418; visit https://react.dev/errors/418",
        translatedClass: false,
        fontWrapperCount: 0,
        extensionMarkers: "",
        htmlLang: "en",
        pathname: "/en-GLOBAL/user/signup",
        inPlaceScriptTranslated: true,
      }),
    ).toBe(true);
  });

  it("requeues foreign proxy 504 HTML responses for analytics/web-vitals only (prod kRmoC-zzJUoQoJTQ)", () => {
    const proxyTimeout: Parameters<
      typeof isForeignProxyUnreachableWebVitalsResponse
    >[0] = {
      endpointPath: "analytics/web-vitals",
      method: "POST",
      status: 504,
      server: null,
      contentType: "text/html",
      responseType: "basic",
      hasVibeCors: false,
      haUpstreamObserved: false,
      edgeRequestId: null,
      edgeTimingNode: null,
      proxyTimingStage: null,
      responseRequestId: null,
      via: null,
      poweredBy: null,
      servedBy: null,
    };
    expect(isForeignProxyUnreachableWebVitalsResponse(proxyTimeout)).toBe(
      true,
    );
    for (const nonMatch of [
      { endpointPath: "credits", method: "GET" },
      { endpointPath: "vibe/agent/ai-stream/stream" },
      { status: 502 },
      { contentType: "application/json" },
      { status: 503, contentType: "text/plain", server: "Caddy" },
      { edgeTimingNode: "s1" },
      { edgeRequestId: "00000000-0000-4000-8000-000000000001" },
      { hasVibeCors: true },
      { via: "1.1 Caddy" },
    ] satisfies Partial<typeof proxyTimeout>[]) {
      expect(
        isForeignProxyUnreachableWebVitalsResponse({
          ...proxyTimeout,
          ...nonMatch,
        }),
      ).toBe(false);
    }
  });

  it("recognizes Next.js streamed NEXT_REDIRECT Flight control-flow errors without leaking paths (prod 8681kHU8rSGuFG-p)", () => {
    const redirectError = Object.assign(
      new Error(
        "Minified React error #441; visit https://react.dev/errors/441",
      ),
      { digest: "NEXT_REDIRECT;replace;/en-GLOBAL/;307;" },
    );
    expect(parseNextRedirectFlightError(redirectError)).toEqual({
      redirectType: "replace",
      redirectStatus: 307,
    });
    expect(
      isClientOperationalOutcome(OperationalOutcome.NEXT_REDIRECT_FLIGHT_ERROR),
    ).toBe(true);

    const numericError = Object.assign(
      new Error(
        "Minified React error #441; visit https://react.dev/errors/441",
      ),
      { digest: "123456789" },
    );
    expect(parseNextRedirectFlightError(numericError)).toBeNull();

    const notFoundError = Object.assign(
      new Error(
        "Minified React error #441; visit https://react.dev/errors/441",
      ),
      { digest: "NEXT_HTTP_ERROR_FALLBACK;404" },
    );
    expect(parseNextRedirectFlightError(notFoundError)).toBeNull();

    const otherReactError = Object.assign(
      new Error(
        "Minified React error #418; visit https://react.dev/errors/418",
      ),
      { digest: "NEXT_REDIRECT;replace;/en-GLOBAL/;307;" },
    );
    expect(parseNextRedirectFlightError(otherReactError)).toBeNull();
  });

  it("treats pagehide-aborted empty 200 edge bodies as pagehide cancellations (prod pjDooo7pwAvYtpTJ)", () => {
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 200,
        resourceTimingPhase: "response",
        encodedBodySize: 0,
        decodedBodySize: 0,
        nearbyAssetHttpErrors: 0,
      }),
    ).toBe(true);
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 200,
        resourceTimingPhase: "response",
        encodedBodySize: 120,
        decodedBodySize: 240,
        nearbyAssetHttpErrors: 0,
      }),
    ).toBe(false);
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 502,
        resourceTimingPhase: "response",
        encodedBodySize: 0,
        decodedBodySize: 0,
        nearbyAssetHttpErrors: 0,
      }),
    ).toBe(false);
  });

  it("treats hidden-tab aborted same-origin image preload links as info without hiding stylesheets or visible preloads (prod VwY53zrv-aAQO9Cu)", () => {
    const preload = {
      tag: "link",
      linkPreload: true,
      linkStylesheet: false,
      linkModulePreload: false,
      visibilityAtFailure: "hidden" as const,
      resourceOrigin: "same-origin",
      responseSource: "edge",
      responseStatus: 200,
      responseMediaType: "image",
      encodedBodySize: 0,
      decodedBodySize: 0,
      nearbyAssetEdgeTransfers: 1,
      nearbyAssetHttpErrors: 0,
    };
    expect(isHiddenAbortedEdgeImagePreload(preload)).toBe(true);
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        visibilityAtFailure: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImagePreload({ ...preload, linkStylesheet: true }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImagePreload({ ...preload, responseStatus: 404 }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImagePreload({ ...preload, encodedBodySize: 4096 }),
    ).toBe(false);
    // iOS WebKit cancels hidden `<link rel="preload" as="image">` with no
    // Resource Timing entry (prod tsBGFJXJp1j-Mw4A).
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        linkDestination: "image",
        responseSource: null,
        responseStatus: null,
        responseMediaType: null,
        encodedBodySize: null,
        decodedBodySize: null,
        nearbyAssetEdgeTransfers: null,
        nearbyAssetHttpErrors: null,
      }),
    ).toBe(true);
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        linkDestination: "style",
        responseSource: null,
        responseStatus: null,
        responseMediaType: null,
        encodedBodySize: null,
        decodedBodySize: null,
        nearbyAssetEdgeTransfers: null,
        nearbyAssetHttpErrors: null,
      }),
    ).toBe(false);
    // Long-suspended hidden Android Chrome `<link rel="preload" as="image">`
    // aborted right after edge 200 image delivery alongside an HTTP abort
    // (prod D6PaR8mWSP2iLkmB).
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        linkDestination: "image",
        encodedBodySize: 45_638,
        decodedBodySize: 45_638,
        durationMs: 65_739,
        hasNearbyHttpFailure: true,
      }),
    ).toBe(true);
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        linkDestination: "image",
        encodedBodySize: 45_638,
        decodedBodySize: 45_638,
        durationMs: 2_000,
        hasNearbyHttpFailure: true,
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImagePreload({
        ...preload,
        linkDestination: "image",
        encodedBodySize: 45_638,
        decodedBodySize: 45_638,
        durationMs: 65_739,
        hasNearbyHttpFailure: false,
      }),
    ).toBe(false);
  });

  it("matches long-suspended hidden edge-200 images whose ±15s nearby window has zero other assets (prod q-kQTvQms1zSwVHO)", () => {
    expect(
      isHiddenAbortedEdgeImage({
        tag: "img",
        visibilityAtFailure: "hidden",
        resourceOrigin: "same-origin",
        responseSource: "edge",
        responseStatus: 200,
        responseMediaType: "image",
        nearbyAssetEdgeTransfers: 0,
        nearbyAssetResponses: 0,
        nearbyAssetHttpErrors: 0,
        durationMs: 77_137,
      }),
    ).toBe(true);
    expect(
      isHiddenAbortedEdgeImage({
        tag: "img",
        visibilityAtFailure: "hidden",
        resourceOrigin: "same-origin",
        responseSource: "edge",
        responseStatus: 200,
        responseMediaType: "image",
        nearbyAssetEdgeTransfers: 0,
        nearbyAssetResponses: 3,
        nearbyAssetHttpErrors: 0,
        durationMs: 77_137,
      }),
    ).toBe(false);
    expect(
      isHiddenAbortedEdgeImage({
        tag: "img",
        visibilityAtFailure: "hidden",
        resourceOrigin: "same-origin",
        responseSource: "edge",
        responseStatus: 200,
        responseMediaType: "image",
        nearbyAssetEdgeTransfers: 0,
        nearbyAssetResponses: 0,
        nearbyAssetHttpErrors: 0,
        durationMs: 3_000,
      }),
    ).toBe(false);
  });

  it("treats pagehide during an unsettled webpack chunk retry on a 200 healthy page as observed recovery (prod zX-2eyQgK-hIXVuA)", () => {
    const base = {
      completed: false,
      webpackPagehide: true,
      hasPendingWebpackRetry: true,
      chunkRetryFailed: false,
      responseStatus: 200,
      nearbyAssetHttpErrors: 0,
    };
    expect(isPagehideDuringWebpackChunkRetry(base)).toBe(true);
    expect(
      isPagehideDuringWebpackChunkRetry({ ...base, chunkRetryFailed: true }),
    ).toBe(false);
    expect(
      isPagehideDuringWebpackChunkRetry({ ...base, responseStatus: 404 }),
    ).toBe(false);
    expect(
      isPagehideDuringWebpackChunkRetry({
        ...base,
        hasPendingWebpackRetry: false,
      }),
    ).toBe(false);
    expect(
      isPagehideDuringWebpackChunkRetry({ ...base, completed: true }),
    ).toBe(false);
  });
});

it("tells a retry the browser refused from one that was lost on the way (prod zX-2eyQgK-hIXVuA 12-28)", () => {
  const retry = {
    retryStartedAt: 1_000,
    retryFailure: {
      failedAt: 1_005,
      attempts: 1,
      failKind: "error",
      responseStatus: null,
      responseSource: null,
      resourceFailureKind: "no-resource-timing",
      transferSize: null,
      encodedBodySize: null,
    },
  };
  expect(chunkRetryRefused(retry)).toBe(true);
  expect(chunkRetryRefused(null)).toBe(false);
  expect(
    chunkRetryRefused({
      ...retry,
      retryFailure: { ...retry.retryFailure, failedAt: 1_400 },
    }),
  ).toBe(false);
  expect(
    chunkRetryRefused({
      ...retry,
      retryFailure: { ...retry.retryFailure, resourceFailureKind: "http-error" },
    }),
  ).toBe(false);
});

describe("isInjectedSnippetHelperException", () => {
  const sample = {
    isTrusted: true,
    errorName: "ReferenceError",
    errorMessage: "LIDNotifyId is not defined",
    errorStack:
      "ReferenceError: LIDNotifyId is not defined\n    at <anonymous>:1:1",
  };

  it("matches an evaluated snippet naming the injected helper", () => {
    expect(isInjectedSnippetHelperException(sample)).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.INJECTED_SNIPPET_EXCEPTION),
    ).toBe(true);
  });

  it("matches an obfuscated userscript helper (prod AzCI0xzoDybXLq7F)", () => {
    expect(
      isInjectedSnippetHelperException({
        isTrusted: true,
        errorName: "ReferenceError",
        errorMessage: "_0x26c802 is not defined",
        errorStack:
          "ReferenceError: _0x26c802 is not defined\n    at <anonymous>:1:202\n    at <anonymous>:1:342",
      }),
    ).toBe(true);
    // The same name thrown from one of our bundles stays an error.
    expect(
      isInjectedSnippetHelperException({
        isTrusted: true,
        errorName: "ReferenceError",
        errorMessage: "_0x26c802 is not defined",
        errorStack:
          "ReferenceError: _0x26c802 is not defined\n    at f (https://unbottled.ai/_next/static/chunks/a.js:1:2)",
      }),
    ).toBe(false);
  });

  it("rejects app frames, other globals and untrusted events", () => {
    expect(
      isInjectedSnippetHelperException({
        ...sample,
        errorStack: `${sample.errorStack}\n    at fn (https://unbottled.ai/_next/static/chunks/a.js:1:2)`,
      }),
    ).toBe(false);
    expect(
      isInjectedSnippetHelperException({
        ...sample,
        errorMessage: "foo is not defined",
      }),
    ).toBe(false);
    expect(
      isInjectedSnippetHelperException({ ...sample, isTrusted: false }),
    ).toBe(false);
  });

  it("matches a host bridge snippet that ran twice (prod OwcW58FOsTWrf_KA)", () => {
    const firefox = {
      isTrusted: true,
      errorName: "SyntaxError",
      errorMessage: "redeclaration of let JSInterface",
      errorStack: "@<anonymous code>:1:1\n",
    };
    expect(isInjectedSnippetHelperException(firefox)).toBe(true);
    expect(
      isInjectedSnippetHelperException({
        ...firefox,
        errorMessage: "Identifier 'JSInterface' has already been declared",
        errorStack:
          "SyntaxError: Identifier 'JSInterface' has already been declared\n    at <anonymous>:1:1",
      }),
    ).toBe(true);
    expect(
      isInjectedSnippetHelperException({
        ...firefox,
        errorMessage: "redeclaration of let appState",
      }),
    ).toBe(false);
    expect(
      isInjectedSnippetHelperException({
        ...firefox,
        errorStack:
          "@<anonymous code>:1:1\nfn@https://unbottled.ai/_next/static/chunks/a.js:1:2",
      }),
    ).toBe(false);
    expect(
      isInjectedSnippetHelperException({
        ...firefox,
        errorName: "ReferenceError",
      }),
    ).toBe(false);
  });
});

describe("isUndecodablePickedMedia", () => {
  it("takes the browser's codec verdict when it cancelled the download (prod IFGRtzNu7LN9zfCN)", () => {
    const cancelled = {
      tag: "video",
      resourceScheme: "https:",
      resourceOrigin: "same-origin",
      responseSource: null,
      decodedBodySize: 0,
      mediaErrorCode: 4,
      formatFallback: true,
      pickedFileSize: 30_088_402,
      mediaErrorMessage:
        "PipelineStatus::DEMUXER_ERROR_NO_SUPPORTED_STREAMS: FFmpegDemuxer: no supported streams",
    };
    expect(isUndecodablePickedMedia(cancelled)).toBe(true);
    // An error page or junk bytes, and a file nobody picked, stay warnings.
    expect(
      isUndecodablePickedMedia({
        ...cancelled,
        mediaErrorMessage:
          "PipelineStatus::DEMUXER_ERROR_COULD_NOT_OPEN: FFmpegDemuxer: open context failed",
      }),
    ).toBe(false);
    expect(
      isUndecodablePickedMedia({ ...cancelled, pickedFileSize: null }),
    ).toBe(false);
  });

  const local = {
    tag: "video",
    resourceScheme: "blob:",
    mediaErrorCode: 4,
    mediaErrorMessage: null,
    formatFallback: true,
    resourceOrigin: null,
    responseSource: null,
    decodedBodySize: null,
    pickedFileSize: null,
  };
  const stored = {
    ...local,
    resourceScheme: "https:",
    resourceOrigin: "same-origin",
    responseSource: "edge",
    decodedBodySize: 2254,
    pickedFileSize: 2254,
  };
  it("counts an upload that arrived whole and still does not decode", () => {
    expect(isUndecodablePickedMedia(stored)).toBe(true);
  });
  it.each([
    { decodedBodySize: 1024 },
    { decodedBodySize: null },
    { pickedFileSize: null },
    { responseSource: null },
    { resourceOrigin: "cross-origin" },
  ])("keeps the warning for a stored file with %j", (change) => {
    expect(isUndecodablePickedMedia({ ...stored, ...change })).toBe(false);
  });
  it("counts an undecodable local file on a player with a file-row fallback", () => {
    expect(isUndecodablePickedMedia(local)).toBe(true);
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.LOCAL_MEDIA_FORMAT_UNSUPPORTED,
      ),
    ).toBe(true);
  });
  it("keeps network media, other media errors and players without fallback as warnings", () => {
    expect(
      isUndecodablePickedMedia({ ...local, resourceScheme: "https:" }),
    ).toBe(false);
    expect(
      isUndecodablePickedMedia({ ...local, mediaErrorCode: 2 }),
    ).toBe(false);
    expect(
      isUndecodablePickedMedia({ ...local, formatFallback: false }),
    ).toBe(false);
    expect(isUndecodablePickedMedia({ ...local, tag: "img" })).toBe(
      false,
    );
  });
});

describe("recordChromeIosTranslatorFailure", () => {
  const messages: { message: string; context?: LoggerMetadata }[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      messages.push({ message, context });
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: () => undefined,
  };

  it("counts a Google Translate recursion and a rejection as outcomes naming the translator", () => {
    const recursion = classifyErrorSource({
      message: "Maximum call stack size exceeded.",
      filename: "undefined",
      stack: `@\n@\n@\n${"Dk@\nBk@\n".repeat(30)}Dk@\n`,
      pageOrigin: "https://unbottled.ai",
      chromeIosGoogleTranslateFrame: "present",
    });
    expect(
      recordChromeIosTranslatorFailure(logger, "window.onerror", recursion),
    ).toBe(true);
    expect(messages.at(-1)?.message).toBe(
      OperationalOutcome.TRANSLATOR_RECURSION_EXCEPTION,
    );
    expect(messages.at(-1)?.context).toMatchObject({
      translator: "google-translate-chrome-ios",
      failureKind: "recursion",
    });
  });

  it("leaves everything without the Google Translate evidence to the error path", () => {
    const plain = classifyErrorSource({
      message: "Maximum call stack size exceeded.",
      filename: "undefined",
      stack: `@\n@\n@\n${"Dk@\nBk@\n".repeat(30)}Dk@\n`,
      pageOrigin: "https://unbottled.ai",
    });
    const before = messages.length;
    expect(
      recordChromeIosTranslatorFailure(logger, "window.onerror", plain),
    ).toBe(false);
    expect(messages).toHaveLength(before);
  });
});

describe("isMaskedExtensionApiRejection", () => {
  const stack = [
    "R9@webkit-masked-url://hidden/:5988:216177",
    "async sendWithHealth@webkit-masked-url://hidden/",
  ].join("\n");

  it("matches an extension's own invalid browser API call with only masked frames", () => {
    expect(
      isMaskedExtensionApiRejection(
        "Error: Invalid call to menus.update(). Menu item not found.",
        stack,
      ),
    ).toBe(true);
  });

  it("rejects app frames and other messages", () => {
    expect(
      isMaskedExtensionApiRejection(
        "Invalid call to menus.update(). Menu item not found.",
        `${stack}\nfn@https://unbottled.ai/_next/static/chunks/a.js:1:2`,
      ),
    ).toBe(false);
    expect(isMaskedExtensionApiRejection("Failed to fetch", stack)).toBe(false);
    expect(
      isMaskedExtensionApiRejection("Invalid call to menus.update().", null),
    ).toBe(false);
  });
});

describe("isCrossRealmMaskedExtensionRejection", () => {
  // Prod ByZpizHdwZ6qLt8n (2026-12-16): iOS Safari isolated-world extension
  // TypeError (not instanceof page Error, reasonClass === "Error") with every
  // frame masked as webkit-masked-url://hidden/.
  const maskedStack = [
    "rJXHz@webkit-masked-url://hidden/:21577:37",
    "OqXog@webkit-masked-url://hidden/:21769:56",
    "@webkit-masked-url://hidden/:21936:57",
    "hJYpd@webkit-masked-url://hidden/:21499:33",
    "@webkit-masked-url://hidden/:21532:40",
  ].join("\n");

  it("matches a cross-realm Error whose every frame is webkit-masked-url://hidden/", () => {
    expect(
      isCrossRealmMaskedExtensionRejection({
        reasonClass: "Error",
        reasonStack: maskedStack,
      }),
    ).toBe(true);
  });

  it("rejects non-Error objects, missing stacks, and any non-masked frame", () => {
    expect(
      isCrossRealmMaskedExtensionRejection({
        reasonClass: "Object",
        reasonStack: maskedStack,
      }),
    ).toBe(false);
    expect(
      isCrossRealmMaskedExtensionRejection({
        reasonClass: "Error",
        reasonStack: null,
      }),
    ).toBe(false);
    expect(
      isCrossRealmMaskedExtensionRejection({
        reasonClass: "Error",
        reasonStack: `${maskedStack}\nfn@https://unbottled.ai/_next/static/chunks/app.js:1:2`,
      }),
    ).toBe(false);
    expect(
      isCrossRealmMaskedExtensionRejection({
        reasonClass: "Error",
        reasonStack: "rJXHz@webkit-masked-url://other/:1:2",
      }),
    ).toBe(false);
  });
});

describe("isGatewayOutsideOurEdges", () => {
  const base = {
    applicationBundle: true,
    resourceOrigin: "same-origin",
    responseStatus: 504,
    edgeRequestId: null,
    responseSource: null,
  };
  it("names a gateway answer our edges never signed", () => {
    expect(isGatewayOutsideOurEdges(base)).toBe(true);
    expect(isGatewayOutsideOurEdges({ ...base, responseStatus: 502 })).toBe(true);
  });
  it("keeps answers our edge signed, other statuses and foreign assets apart", () => {
    expect(isGatewayOutsideOurEdges({ ...base, edgeRequestId: "e1" })).toBe(false);
    expect(isGatewayOutsideOurEdges({ ...base, responseSource: "edge" })).toBe(false);
    expect(isGatewayOutsideOurEdges({ ...base, responseStatus: 404 })).toBe(false);
    expect(isGatewayOutsideOurEdges({ ...base, applicationBundle: false })).toBe(false);
    expect(isGatewayOutsideOurEdges({ ...base, resourceOrigin: "cross-origin" })).toBe(false);
  });
});

describe("extensionWrappedFetchFailure", () => {
  const stack = [
    "TypeError: Failed to fetch",
    "    at o (chrome-extension://hoklmmgfnpapgjgcpechhaamimifchmp/frame_ant/frame_ant.js:2:18187)",
    "    at window.fetch (chrome-extension://hoklmmgfnpapgjgcpechhaamimifchmp/frame_ant/frame_ant.js:2:18252)",
    "    at window.fetch (chrome-extension://oonoadkimgojccagjodobdhppfghhgkf/injected.js:71:28)",
    "    at B (https://unbottled.ai/_next/static/chunks/130824-5c55df55850cfbfb.js:1:28809)",
  ].join("\n");
  it("names the extension on top of a network failure its fetch wrapper forked", () => {
    expect(extensionWrappedFetchFailure("Failed to fetch", stack)).toEqual({
      extensionId: "hoklmmgfnpapgjgcpechhaamimifchmp",
      wrapperFrames: 2,
      failure: "network",
    });
  });
  it("knows a wrapper without a name by the page frame below it (prod XH1ur3gFKUN8mApe)", () => {
    const extension = [
      "TypeError: Failed to fetch",
      "    at chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/libs/requests.js:1:3633",
      "    at chrome-extension://almalgbpmcfpdaopimbdchdliminoign/executors/200.js:1:26619",
    ];
    const page =
      "    at G (https://unbottled.ai/_next/static/chunks/130824-d02922b75eea5545.js:1:44550)";
    expect(
      extensionWrappedFetchFailure(
        "Failed to fetch",
        [...extension, page].join("\n"),
      ),
    ).toEqual({
      extensionId: "eppiocemhmnlbhjplcgkofciiegomcon",
      wrapperFrames: 1,
      failure: "network",
    });
    // The extension's own request, or another error above our frame.
    expect(
      extensionWrappedFetchFailure("Failed to fetch", extension.join("\n")),
    ).toBeNull();
    expect(
      extensionWrappedFetchFailure("Boom", [...extension, page].join("\n")),
    ).toBeNull();
  });
  it("names an error the wrapper threw in its own code (prod _qtcuGosDBxvzFpM)", () => {
    const thrown = [
      "DataCloneError: Failed to execute 'structuredClone' on 'Window': FormData object could not be cloned.",
      "    at Object.verifyMessageData (chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:6008)",
      "    at Object.<anonymous> (chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:3380)",
      "    at Generator.next (<anonymous>)",
      "    at chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:3045",
      "    at new Promise (<anonymous>)",
      "    at N (chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:2865)",
      "    at Object.sendMessage (chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:3243)",
      "    at window.fetch (chrome-extension://bcakokeeafaehcajfkajcpbdkfnoahlh/provider.js:1:7084)",
      "    at async N (https://unbottled.ai/_next/static/chunks/130824-94044b976faae863.js:1:38604)",
    ].join("\n");
    expect(
      extensionWrappedFetchFailure(
        "Failed to execute 'structuredClone' on 'Window': FormData object could not be cloned.",
        thrown,
      ),
    ).toEqual({
      extensionId: "bcakokeeafaehcajfkajcpbdkfnoahlh",
      wrapperFrames: 1,
      failure: "thrown-in-wrapper",
    });
  });
  it("leaves our own fetch failures and other errors alone", () => {
    const own = "TypeError: Failed to fetch\n    at B (https://unbottled.ai/_next/static/chunks/a.js:1:1)";
    expect(extensionWrappedFetchFailure("Failed to fetch", own)).toBeNull();
    // An app frame above the wrapper: not the extension's own code.
    const appAbove = [
      "TypeError: Boom",
      "    at x (https://unbottled.ai/_next/static/chunks/a.js:1:1)",
      "    at window.fetch (chrome-extension://hoklmmgfnpapgjgcpechhaamimifchmp/a.js:1:1)",
    ].join("\n");
    expect(extensionWrappedFetchFailure("Boom", appAbove)).toBeNull();
    expect(extensionWrappedFetchFailure("Failed to fetch", null)).toBeNull();
  });
});

describe("isExternalImageBlockedByClient (prod 3A6zoOu_8NZ8t4sE 12-18)", () => {
  const blocked = {
    tag: "img",
    resourceOrigin: "cross-origin",
    resourceFailureKind: "opaque-or-no-response",
    durationMs: 6,
    externalImageFallback: "fallback-image-load-failed",
    copy: {
      sameOrigin: true,
      entries: 1,
      responseStatus: 0,
      transferSize: 0,
      decodedBodySize: 0,
      durationMs: 9,
      nextHopProtocol: null,
    },
  };

  it("counts a badge and its same-origin copy both refused before any request", () => {
    expect(isExternalImageBlockedByClient(blocked)).toBe(true);
    expect(
      isClientOperationalOutcome(
        OperationalOutcome.EXTERNAL_IMAGE_BLOCKED_BY_CLIENT,
      ),
    ).toBe(true);
  });

  it("needs no quick refusal when only the page's pictures were refused (12-31)", () => {
    const slow = { ...blocked, durationMs: 53 };
    const copy = {
      ...blocked.copy,
      durationMs: 5,
      nearbyAssetEdgeTransfers: 116,
      nearbyAssetHttpErrors: 0,
    };
    expect(isExternalImageBlockedByClient({ ...slow, copy })).toBe(false);
    expect(
      isExternalImageBlockedByClient({
        ...slow,
        copy: { ...copy, onlyPicturesRefused: true },
      }),
    ).toBe(true);
  });

  it("counts a late refusal of the copy only when our edge served the page (12-26)", () => {
    const late = { ...blocked.copy, durationMs: 120 };
    expect(isExternalImageBlockedByClient({ ...blocked, copy: late })).toBe(
      false,
    );
    const served = {
      ...late,
      nearbyAssetEdgeTransfers: 12,
      nearbyAssetHttpErrors: 0,
    };
    expect(isExternalImageBlockedByClient({ ...blocked, copy: served })).toBe(
      true,
    );
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        durationMs: null,
        copy: served,
      }),
    ).toBe(false);
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        copy: { ...served, nearbyAssetHttpErrors: 1 },
      }),
    ).toBe(false);
    // The badge has no timing entry at all (prod L2oIwuaIcj__qxJj).
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        resourceFailureKind: "no-resource-timing",
        durationMs: null,
      }),
    ).toBe(true);
  });

  it("keeps a copy our edge answered, a slow copy and a slow badge as warnings", () => {
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        copy: { ...blocked.copy, responseStatus: 503, nextHopProtocol: "h2" },
      }),
    ).toBe(false);
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        copy: { ...blocked.copy, durationMs: 4_000 },
      }),
    ).toBe(false);
    expect(
      isExternalImageBlockedByClient({ ...blocked, durationMs: 38_600 }),
    ).toBe(false);
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        copy: { ...blocked.copy, sameOrigin: false },
      }),
    ).toBe(false);
    expect(isExternalImageBlockedByClient({ ...blocked, copy: null })).toBe(
      false,
    );
    expect(
      isExternalImageBlockedByClient({
        ...blocked,
        externalImageFallback: "fallback-image-loading",
      }),
    ).toBe(false);
  });
});

describe("isSameOriginImageBlockedByClient (prod W02o2NYy06N3aZDj 12-20)", () => {
  const blocked = {
    tag: "img",
    resourceOrigin: "same-origin",
    online: true,
    visibilityAtFailure: "visible" as const,
    retryOutcome: "error" as const,
    retryElapsedMs: 1,
    retryTransfer: {
      responseSource: "never-sent",
      responseStatus: 0,
      transferSize: 0,
      decodedBodySize: 0,
      nextHopProtocol: null,
      durationMs: 1,
      resourceTimingPhase: "no-request-start",
      nearbyAssetEdgeTransfers: 52,
      nearbyAssetHttpErrors: 0,
    },
  };

  it("counts a same-origin image whose retry failed immediately before request start while edge assets loaded", () => {
    expect(isSameOriginImageBlockedByClient(blocked)).toBe(true);
    expect(
      isClientOperationalOutcome(OperationalOutcome.IMAGE_BLOCKED_BY_CLIENT),
    ).toBe(true);
  });

  it("needs no quick refusal when only the page's pictures were refused (OFwxBfZl5s88rvMl 12-31)", () => {
    const slow = {
      ...blocked,
      retryElapsedMs: 63,
      retryTransfer: { ...blocked.retryTransfer, durationMs: 27 },
    };
    const refused = { ...slow.retryTransfer, onlyPicturesRefused: true };
    expect(isSameOriginImageBlockedByClient(slow)).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({ ...slow, retryTransfer: refused }),
    ).toBe(true);
    expect(
      isSameOriginImageBlockedByClient({
        ...slow,
        retryTransfer: { ...refused, nearbyAssetEdgeTransfers: 0 },
      }),
    ).toBe(false);
  });

  it("keeps server errors, slow retries, offline loads, and pages with nearby HTTP errors as warnings", () => {
    expect(
      isSameOriginImageBlockedByClient({
        ...blocked,
        retryTransfer: {
          ...blocked.retryTransfer,
          responseStatus: 404,
          nextHopProtocol: "h2",
          responseSource: "network",
        },
      }),
    ).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({
        ...blocked,
        retryElapsedMs: 500,
      }),
    ).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({
        ...blocked,
        retryTransfer: { ...blocked.retryTransfer, nearbyAssetHttpErrors: 1 },
      }),
    ).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({
        ...blocked,
        retryTransfer: { ...blocked.retryTransfer, nearbyAssetEdgeTransfers: 0 },
      }),
    ).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({ ...blocked, online: false }),
    ).toBe(false);
    expect(
      isSameOriginImageBlockedByClient({
        ...blocked,
        visibilityAtFailure: "hidden",
      }),
    ).toBe(false);
  });
});

describe("isHiddenUnansweredExternalImageCopy (prod 3A6zoOu_8NZ8t4sE 12-19)", () => {
  const hidden = {
    tag: "img",
    resourceOrigin: "cross-origin",
    visibilityAtFailure: "hidden" as const,
    externalImageFallback: "fallback-image-load-failed",
    copy: {
      sameOrigin: true,
      entries: 2,
      responseStatus: 0,
      transferSize: 0,
      decodedBodySize: 0,
      durationMs: 4_869,
      nextHopProtocol: null,
    },
  };

  it("waits to load the copy again when badge and copy got no answer in a hidden tab", () => {
    expect(isHiddenUnansweredExternalImageCopy(hidden)).toBe(true);
  });

  it("reports visible failures, copies our edge answered and other fallbacks as they are", () => {
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        visibilityAtFailure: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        copy: { ...hidden.copy, responseStatus: 503, nextHopProtocol: "h2" },
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        copy: { ...hidden.copy, transferSize: 300 },
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        copy: { ...hidden.copy, sameOrigin: false },
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({ ...hidden, copy: null }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        externalImageFallback: "visible",
      }),
    ).toBe(false);
    expect(
      isHiddenUnansweredExternalImageCopy({
        ...hidden,
        resourceOrigin: "same-origin",
      }),
    ).toBe(false);
  });
});
