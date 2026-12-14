import { describe, expect, mock, spyOn, test } from "bun:test";

import { coreEnv } from "../../core/env";
import { defaultLocale } from "../../core/i18n/core/config";
import { Environment } from "../../env/env-util";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { createEndpointLogger } from "../../logger/server";
import { findUnusableReference, probeReferenceUrl } from "./reference-probe";

function fetchReturning(response: () => Response): typeof globalThis.fetch {
  return Object.assign(
    async (): Promise<Response> => response(),
    { preconnect: (): void => undefined },
  );
}

// `.invalid` names are NXDOMAIN; IP literals below never reach the lookup.
void mock.module("node:dns/promises", () => ({
  lookup: async (host: string): Promise<{ address: string; family: number }[]> => {
    throw Object.assign(new Error(`getaddrinfo ENOTFOUND ${host}`), {
      code: "ENOTFOUND",
    });
  },
}));

// Public IP literals skip DNS, so the SSRF guard needs no network.
const PAGE = "https://93.184.215.14/art/some-page-587951808";

describe("probeReferenceUrl", () => {
  test("a web page link is not media (prod 11-27 DeviantArt page to Seedream)", async () => {
    const result = await probeReferenceUrl({
      url: PAGE,
      fetchImpl: fetchReturning(
        () =>
          new Response("<html></html>", {
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
      ),
    });
    expect(result).toEqual({
      usable: false,
      reason: "notMedia",
      host: "93.184.215.14",
      status: 200,
      contentType: "text/html",
      probeStage: "content-type",
    });
  });

  test("a 404 link is unreachable (prod 11-27 example.com frame to Veo)", async () => {
    const result = await probeReferenceUrl({
      url: PAGE,
      fetchImpl: fetchReturning(() => new Response("nope", { status: 404 })),
    });
    expect(result.usable).toBe(false);
    expect(!result.usable && result.reason).toBe("unreachable");
    expect(!result.usable && result.status).toBe(404);
  });

  test("an image link and inline data are usable", async () => {
    const image = await probeReferenceUrl({
      url: PAGE,
      fetchImpl: fetchReturning(
        () =>
          new Response(new Uint8Array([1]), {
            headers: { "content-type": "image/png", "content-length": "1" },
          }),
      ),
    });
    expect(image).toEqual({ usable: true, contentType: "image/png", bytes: 1 });
    const inline = await probeReferenceUrl({
      url: "data:image/png;base64,AAAA",
      fetchImpl: fetchReturning(() => {
        throw new Error("must not fetch inline data");
      }),
    });
    expect(inline).toEqual({ usable: true });
  });

  test("findUnusableReference returns the first broken link", async () => {
    const result = await findUnusableReference({
      urls: ["data:image/png;base64,AAAA", PAGE],
      fetchImpl: fetchReturning(() => new Response("", { status: 404 })),
      logger: createEndpointLogger(false, defaultLocale),
      logTag: "VideoGen",
      model: "veo-3-1",
      provider: "openrouter",
      providerError: "Received 404 status code when fetching image from URL",
    });
    expect(result?.reason).toBe("unreachable");
  });
});

describe("findUnusableReference on a host that does not exist", () => {
  test("answers an invented host as a missing link (info), not a warning (prod 12-14 made-up storage host)", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    // Production guard behaviour (test/dev runs skip the DNS check).
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    coreEnv.IS_PREVIEW_MODE = false;
    try {
      const result = await findUnusableReference({
        urls: ["https://storage.example.invalid/a.png"],
        fetchImpl: fetchReturning(() => new Response("unused")),
        logger,
        logTag: "ImageGen",
        model: "gpt-image",
        provider: "aimlapi",
        providerError: "Request failed: getaddrinfo ENOTFOUND",
      });
      expect(result).toMatchObject({
        usable: false,
        reason: "unreachable",
        probeStage: "public-url-guard",
        guardRefusal: "URL host does not exist",
      });
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN,
        expect.objectContaining({
          tool: "generate-image",
          host: "storage.example.invalid",
        }),
      );
    } finally {
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
      warn.mockRestore();
      info.mockRestore();
    }
  });
});
