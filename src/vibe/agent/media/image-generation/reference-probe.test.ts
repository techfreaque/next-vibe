import { describe, expect, mock, spyOn, test } from "bun:test";

import { coreEnv } from "../../../core/env";
import { defaultLocale } from "../../../core/i18n/core/config";
import { Environment } from "../../../env/env-util";
import { OperationalOutcome } from "../../../logger/operational-outcomes";
import { createEndpointLogger } from "../../../logger/server";
import { MAX_UPLOAD_BYTES } from "../../../core/route/body-limit";
import {
  findUnusableReference,
  inlineExternalReference,
  probeReferenceUrl,
} from "./reference-probe";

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

  test.each(["ImageGen", "VideoGen"] as const)(
    "keeps the provider's maintenance failure when a %s reference has expired",
    async (logTag) => {
      const request = mock(() => new Response("", { status: 404 }));
      const result = await findUnusableReference({
        urls: [PAGE],
        fetchImpl: fetchReturning(request),
        logger: createEndpointLogger(false, defaultLocale),
        logTag,
        model: "fixture-model",
        provider: "aimlapi",
        providerError: "The model is under maintenance, please contact support. (HTTP 500)",
      });
      expect(result).toBeNull();
      expect(request).not.toHaveBeenCalled();
    },
  );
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

const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const MP4_HEAD = [
  0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
];
const MP3_HEAD = [0x49, 0x44, 0x33, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];

/** A body of `size` bytes starting with `head` (zero padded). */
function bodyOf(
  head: readonly number[] | string,
  size: number,
): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(size);
  bytes.set(typeof head === "string" ? new TextEncoder().encode(head) : head);
  return bytes;
}

function serving(
  body: Uint8Array<ArrayBuffer>,
  contentType: string,
): typeof globalThis.fetch {
  return fetchReturning(
    () => new Response(body, { headers: { "content-type": contentType } }),
  );
}

describe("inlineExternalReference", () => {
  const OVERSIZED = MAX_UPLOAD_BYTES + 1024;

  test("a small image stays binary until dispatch", async () => {
    const bytes = bodyOf(PNG_HEAD, 256);
    const result = await inlineExternalReference({
      url: PAGE,
      expected: "image",
      fetchImpl: serving(bytes, "image/png"),
    });
    expect(result).toEqual({
      kind: "inline",
      mimeType: "image/png",
      data: Buffer.from(bytes),
    });
  });

  test("an oversized real image stays a link", async () => {
    const result = await inlineExternalReference({
      url: PAGE,
      expected: "image",
      fetchImpl: serving(bodyOf(PNG_HEAD, OVERSIZED), "image/png"),
    });
    expect(result).toEqual({
      kind: "keep",
      reason: "verified-link",
      mediaKind: "image",
    });
  });

  test("an oversized HTML body behind an image type is refused", async () => {
    const result = await inlineExternalReference({
      url: PAGE,
      expected: "image",
      fetchImpl: serving(bodyOf("<!doctype html>", OVERSIZED), "image/jpeg"),
    });
    expect(result).toMatchObject({
      kind: "refused",
      mediaKind: "image",
      failure: { reason: "notMedia", probeStage: "magic-bytes" },
    });
  });

  test("a video link with an MP4 signature stays a link", async () => {
    const result = await inlineExternalReference({
      url: PAGE,
      expected: "video",
      fetchImpl: serving(bodyOf(MP4_HEAD, 4096), "video/mp4"),
    });
    expect(result).toEqual({
      kind: "keep",
      reason: "verified-link",
      mediaKind: "video",
    });
  });

  test("a video link that is a web page is refused", async () => {
    const page = await inlineExternalReference({
      url: PAGE,
      expected: "video",
      fetchImpl: serving(bodyOf("<html></html>", 13), "text/html"),
    });
    expect(page).toMatchObject({
      kind: "refused",
      failure: { reason: "notMedia", probeStage: "content-type" },
    });
    const disguised = await inlineExternalReference({
      url: PAGE,
      expected: "video",
      fetchImpl: serving(bodyOf("<html></html>", 13), "video/mp4"),
    });
    expect(disguised).toMatchObject({
      kind: "refused",
      mediaKind: "video",
      failure: { reason: "notMedia", probeStage: "magic-bytes" },
    });
  });

  test("an audio link with an MP3 signature stays a link, a web page is refused", async () => {
    const audio = await inlineExternalReference({
      url: PAGE,
      expected: "audio",
      fetchImpl: serving(bodyOf(MP3_HEAD, 2048), "audio/mpeg"),
    });
    expect(audio).toEqual({
      kind: "keep",
      reason: "verified-link",
      mediaKind: "audio",
    });
    const generic = await inlineExternalReference({
      url: PAGE,
      expected: "audio",
      fetchImpl: serving(bodyOf("<html>", 6), "application/octet-stream"),
    });
    expect(generic).toMatchObject({
      kind: "refused",
      mediaKind: "audio",
      failure: { reason: "notMedia", probeStage: "magic-bytes" },
    });
    const page = await inlineExternalReference({
      url: PAGE,
      expected: "audio",
      fetchImpl: serving(bodyOf("<html>", 6), "text/html"),
    });
    expect(page).toMatchObject({
      kind: "refused",
      failure: { reason: "notMedia" },
    });
  });

  test("a Drive share page URL rewrites to its direct download link before fetching", async () => {
    const requested: string[] = [];
    const bytes = bodyOf(PNG_HEAD, 256);
    const result = await inlineExternalReference({
      url: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp_q-r/view?usp=sharing",
      expected: "image",
      fetchImpl: Object.assign(
        async (input: RequestInfo | URL): Promise<Response> => {
          requested.push(String(input));
          return new Response(bytes, {
            headers: { "content-type": "image/png" },
          });
        },
        { preconnect: (): void => undefined },
      ),
    });
    expect(requested).toEqual([
      "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp_q-r",
    ]);
    expect(result).toEqual({
      kind: "inline",
      mimeType: "image/png",
      data: Buffer.from(bytes),
    });
  });

  test("an HTML share page follows og:image once and rejects a private og:image", async () => {
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    coreEnv.IS_PREVIEW_MODE = false;
    const requested: string[] = [];
    try {
      const result = await inlineExternalReference({
        url: PAGE,
        expected: "image",
        fetchImpl: Object.assign(
          async (input: RequestInfo | URL): Promise<Response> => {
            requested.push(String(input));
            return new Response(
              '<html><head><meta property="og:image" content="http://169.254.169.254/secret.png"></head></html>',
              { headers: { "content-type": "text/html; charset=utf-8" } },
            );
          },
          { preconnect: (): void => undefined },
        ),
      });
      expect(result).toMatchObject({
        kind: "refused",
        failure: { reason: "notMedia", probeStage: "content-type" },
      });
      expect(requested).toEqual([PAGE]);
    } finally {
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
    }
  });

  test("a redirect to the metadata address is refused without fetching it", async () => {
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    coreEnv.IS_PREVIEW_MODE = false;
    const requested: string[] = [];
    try {
      for (const expected of ["image", "video", "audio"] as const) {
        const result = await inlineExternalReference({
          url: PAGE,
          expected,
          fetchImpl: Object.assign(
            async (input: RequestInfo | URL): Promise<Response> => {
              requested.push(String(input));
              return new Response(null, {
                status: 302,
                headers: { location: "http://169.254.169.254/latest/" },
              });
            },
            { preconnect: (): void => undefined },
          ),
        });
        expect(result).toMatchObject({
          kind: "refused",
          failure: {
            reason: "unreachable",
            probeStage: "public-url-guard",
            guardRefusal: "URL must not point to a private or loopback address",
          },
        });
      }
      expect(requested.every((url) => url === PAGE)).toBe(true);
    } finally {
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
    }
  });
});
