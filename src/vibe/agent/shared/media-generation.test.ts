/**
 * Reference media for third-party generation providers: own storage files go
 * out as data URIs (providers have no session), browser data URIs pass
 * through, and nothing is ever rebased onto our origin (prod 2026-11-16:
 * "https://unbottled.aidata:image/jpeg;base64,...").
 */

import { STANDARD_MARKUP_PERCENTAGE } from "@/products/constants";

import { describe, expect, it, spyOn } from "bun:test";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

const JPEG_DATA_URI = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

it("records a local media wallet refusal before generation and accepts the exact price", async () => {
  const { fail, success, ErrorResponseTypes } = await import("next-vibe/core/route/response.schema");
  const { createEndpointLogger } = await import("next-vibe/logger/server");
  const { CreditRepository } = await import("@/credits/repository");
  const spending = await import("@/credits/anti-farming/spending");
  const { ImageGenModelId } = await import("../image-generation/models");
  const { checkMediaBalance } = await import("./media-generation");
  const { scopedTranslation } = await import("@/credits/public-cap/i18n");
  const { t } = scopedTranslation.scopedT("en-GLOBAL");
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const freeBalance = {
    total: 0.5, free: 0.5, permanent: 0, expiring: 0, earned: 0, capacity: 7, expiresAt: null,
  };
  const wallet = spyOn(CreditRepository, "getBalance").mockResolvedValue(success(freeBalance));
  const eligible = spyOn(spending, "protectedBalance").mockResolvedValue(success(0.5));
  const cap = spyOn(CreditRepository, "checkFeatureFreeTierCap").mockResolvedValue(success());
  const user = {
    isPublic: true as const,
    leadId: "11111111-1111-4111-8111-111111111111",
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const refused = await checkMediaBalance(user, 0.7, "en-GLOBAL", logger, ImageGenModelId.FLUX_PRO);
    expect(refused).toMatchObject({ success: false, errorType: ErrorResponseTypes.PAYMENT_REQUIRED });
    expect(warn).toHaveBeenCalledWith("[MediaGen] Wallet balance refused generation", {
      refusalDetail: { model: ImageGenModelId.FLUX_PRO, balanceCredits: 0.5, requiredCredits: 0.7, stage: "before-provider-request" },
    });
    expect(cap).not.toHaveBeenCalled();
    const granted = await checkMediaBalance(user, 0.5, "en-GLOBAL", logger, ImageGenModelId.FLUX_PRO);
    expect(granted.success).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(cap).toHaveBeenCalledTimes(1);
    const exhausted = fail({
      message: t("repository.capExceeded"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      allowance: { scope: "pool", remaining: 0, resetsAt: "2026-12-02T00:00:00.000Z" },
    });
    cap.mockResolvedValueOnce(exhausted);
    expect(
      await checkMediaBalance(user, 0.5, "en-GLOBAL", logger, ImageGenModelId.FLUX_PRO),
    ).toEqual(exhausted);
    wallet.mockResolvedValueOnce(success({ ...freeBalance, free: 0, permanent: 0.5 }));
    expect(
      await checkMediaBalance(user, 0.5, "en-GLOBAL", logger, ImageGenModelId.FLUX_PRO),
    ).toMatchObject({ success: true });
    expect(cap).toHaveBeenCalledTimes(2);
  } finally {
    cap.mockRestore();
    eligible.mockRestore();
    wallet.mockRestore();
    warn.mockRestore();
  }
});

describe("parseBase64DataUri", () => {
  it("splits mime type and payload", async () => {
    const { parseBase64DataUri } = await import("./media-generation");
    expect(parseBase64DataUri(JPEG_DATA_URI)).toEqual({
      mimeType: "image/jpeg",
      base64: "/9j/4AAQSkZJRg==",
    });
    expect(
      parseBase64DataUri("data:image/png;name=a.png;base64,iVBORw0KGgo="),
    ).toEqual({ mimeType: "image/png", base64: "iVBORw0KGgo=" });
  });

  it("rejects non-base64 data URIs and URLs", async () => {
    const { parseBase64DataUri } = await import("./media-generation");
    expect(parseBase64DataUri("data:text/plain,hello")).toBeNull();
    expect(parseBase64DataUri("https://example.com/a.png")).toBeNull();
    expect(
      parseBase64DataUri(
        "/api/en-GLOBAL/vibe/agent/chat/threads/files/t1/f1.png",
      ),
    ).toBeNull();
  });
});

describe("resolveMediaReference (no storage access)", () => {
  it("passes data URIs and public URLs through, drops the rest", async () => {
    const { resolveMediaReference } = await import("./media-generation");
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const user = {
      isPublic: true as const,
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.PUBLIC],
    };

    expect(
      await resolveMediaReference(JPEG_DATA_URI, user, logger, "en-GLOBAL"),
    ).toBe(JPEG_DATA_URI);
    expect(
      await resolveMediaReference(
        "https://cdn.example.com/a.png",
        user,
        logger,
        "en-GLOBAL",
      ),
    ).toBe("https://cdn.example.com/a.png");
    expect(
      await resolveMediaReference(
        "data:text/plain,hello",
        user,
        logger,
        "en-GLOBAL",
      ),
    ).toBeNull();
    expect(
      await resolveMediaReference("/not/storage.png", user, logger, "en-GLOBAL"),
    ).toBeNull();
  });
});

describe("resolveMediaReference (Cortex upload paths)", () => {
  it("swaps a Cortex upload path, bare or with our origin, for the stored file", async () => {
    const { mock } = await import("bun:test");
    const calls: string[] = [];
    const userId = "22222222-2222-4222-8222-222222222222";
    void mock.module("../cortex/mounts/uploads", () => ({
      resolveUploadAttachmentUrl: (ownerId: string, path: string): string | null => {
        expect(ownerId).toBe(userId);
        calls.push(path);
        return path.endsWith("-png.md") ? "https://cdn.example.com/stored.png" : null;
      },
    }));
    const { resolveMediaReference } = await import("./media-generation");
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const user = {
      isPublic: false as const,
      id: userId,
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    };
    // Prod 2026-11-25: image-to-image got this exact shape and 404ed.
    const prodShape =
      "https://unbottled.ai/uploads/images/zdj-cie-08291f9b-2020-4314-bf35-449c4213eaa1/remote-db0c7f6a-b04a-48ec-b7e0-82d04c5f5528-1-png.md";
    expect(await resolveMediaReference(prodShape, user, logger, "en-GLOBAL")).toBe(
      "https://cdn.example.com/stored.png",
    );
    expect(
      await resolveMediaReference(
        "/uploads/images/t-08291f9b-2020-4314-bf35-449c4213eaa1/a-png.md",
        user,
        logger,
        "en-GLOBAL",
      ),
    ).toBe("https://cdn.example.com/stored.png");
    // Unknown upload: the original URL is kept (provider reports the failure).
    expect(
      await resolveMediaReference(
        "https://cdn.example.com/uploads/other.png",
        user,
        logger,
        "en-GLOBAL",
      ),
    ).toBe("https://cdn.example.com/uploads/other.png");
    expect(calls).toHaveLength(3);
  });
});

describe("resolveMediaReference (own thread files)", () => {
  it("reads a relative thread-file URL with the caller's permissions and inlines the bytes", async () => {
    // Prod 2026-11-30: execute-tool passed describe_image this root-relative
    // form (cortex /uploads sidecars and generate_image results return it).
    const { ChatFileRepository } = await import(
      "../chat/threads/files/[threadId]/[filename]/repository"
    );
    const { resolveMediaReference } = await import("./media-generation");
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const threadId = "33333333-3333-4333-8333-333333333333";
    const fileId = "44444444-4444-4444-8444-444444444444";
    const user = {
      isPublic: false as const,
      id: "22222222-2222-4222-8222-222222222222",
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    };
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const getFile = spyOn(ChatFileRepository, "getFile").mockImplementation(
      async (ref) =>
        ref.filename === `${fileId}.png`
          ? { buffer: png, contentType: "application/octet-stream" }
          : { buffer: Buffer.alloc(0), contentType: "text/plain" },
    );
    try {
      const relative = `/api/en-GLOBAL/vibe/agent/chat/threads/files/${threadId}/${fileId}.png`;
      const resolved = await resolveMediaReference(
        relative,
        user,
        logger,
        "en-GLOBAL",
      );
      // Generic stored type falls back to the extension's mime type.
      expect(resolved).toBe(`data:image/png;base64,${png.toString("base64")}`);
      expect(getFile).toHaveBeenCalledTimes(1);
      const [ref, caller] = getFile.mock.calls[0] ?? [];
      expect(ref).toEqual({ threadId, filename: `${fileId}.png` });
      // The file route's own permission check runs for THIS user.
      expect(caller).toBe(user);

      // Same file under our origin or a legacy route resolves the same way.
      expect(
        await resolveMediaReference(
          `https://unbottled.ai/api/de-DE/agent/chat/threads/files/${threadId}/${fileId}.png`,
          user,
          logger,
          "en-GLOBAL",
        ),
      ).toBe(resolved);

      // A file the caller may not read (empty buffer) resolves to null, never
      // to the URL a provider could not fetch anyway.
      expect(
        await resolveMediaReference(
          `/api/en-GLOBAL/vibe/agent/chat/threads/files/${threadId}/other.png`,
          user,
          logger,
          "en-GLOBAL",
        ),
      ).toBeNull();
    } finally {
      getFile.mockRestore();
    }
  });
});

describe("resolveMediaUpstreamCost", () => {
  it("records reported provider cost as upstream_cost and listed-price media as token_price fallback", async () => {
    const { ApiProvider } = await import("../models/models");
    const { resolveMediaUpstreamCost } = await import("./media-generation");

    expect(
      resolveMediaUpstreamCost(13, ApiProvider.OPENROUTER, 0.1),
    ).toEqual({
      upstreamCostUsd: 0.1,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "upstream_cost",
    });

    const openRouterFallback = resolveMediaUpstreamCost(
      1.134 * (1 + STANDARD_MARKUP_PERCENTAGE),
      ApiProvider.OPENROUTER,
      undefined,
    );
    expect(openRouterFallback?.fallbackCostUsd).toBeCloseTo(0.01, 12);

    const veniceFallback = resolveMediaUpstreamCost(
      1 + STANDARD_MARKUP_PERCENTAGE,
      ApiProvider.VENICE_AI,
      undefined,
    );
    expect(veniceFallback?.upstreamCostUsd).toBe(0);
    expect(veniceFallback?.fallbackCostUsd).toBeCloseTo(0.01, 12);
    expect(veniceFallback?.billingBasis).toBe("token_price");

    const modelsLabFallback = resolveMediaUpstreamCost(
      42 * (1 + STANDARD_MARKUP_PERCENTAGE),
      ApiProvider.MODELSLAB,
      undefined,
    );
    expect(modelsLabFallback?.upstreamCostUsd).toBe(0);
    expect(modelsLabFallback?.fallbackCostUsd).toBeCloseTo(0.42, 12);
    expect(modelsLabFallback?.billingBasis).toBe("token_price");

    // Self-hosted relay bills remote credits, not direct upstream USD.
    expect(
      resolveMediaUpstreamCost(5.2, ApiProvider.UNBOTTLED, undefined),
    ).toBeUndefined();
  });
});
