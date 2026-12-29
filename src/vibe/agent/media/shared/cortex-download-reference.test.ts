/**
 * An own Cortex download link handed to a media tool is read with the
 * caller's permissions (prod ZUOq2cDVYISLOD_j 2026-12-19: describe_image got
 * ".../cortex/read?download=true&path=..." and fetched it without a session,
 * which answered 401).
 */

import { describe, expect, it, mock } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

const USER_ID = "22222222-2222-4222-8222-222222222222";
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("resolveMediaReference (own Cortex download links)", () => {
  it("inlines the caller's Cortex file and refuses what it cannot read", async () => {
    const realRepository = await import("../../cortex/repository");
    const realFiles = await import("../../cortex/_shared/workspace-files");
    const lookedUp: string[] = [];
    void mock.module("../../cortex/repository", () => ({
      ...realRepository,
      getNode: async (userId: string, path: string) => {
        expect(userId).toBe(USER_ID);
        lookedUp.push(path);
        return path === "/documents/exports/chart.png"
          ? { path, nodeType: "file" }
          : null;
      },
    }));
    void mock.module("../../cortex/_shared/workspace-files", () => ({
      ...realFiles,
      loadWorkspaceFileBytes: async () => ({
        bytes: PNG,
        mimeType: "image/png",
        stored: true,
      }),
    }));
    const { cortexDownloadUrl } =
      await import("../../cortex/_shared/document-download");
    const { resolveMediaReference } = await import("./media-generation");
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const user = {
      isPublic: false as const,
      id: USER_ID,
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    };
    const link = cortexDownloadUrl(
      coreEnv.NEXT_PUBLIC_APP_URL,
      "en-GB",
      "/documents/exports/chart.png",
    );

    expect(await resolveMediaReference(link, user, logger, "en-GLOBAL")).toBe(
      `data:image/png;base64,${PNG.toString("base64")}`,
    );

    const { loadOwnMediaFile } = await import("./own-media-file");
    const fetchImpl = Object.assign(
      mock(async () => new Response(null, { status: 401 })),
      { preconnect: fetch.preconnect },
    );
    const previousOrigin = coreEnv.NEXT_PUBLIC_APP_URL;
    try {
      coreEnv.NEXT_PUBLIC_APP_URL = "https://cortex.example.test";
      expect(await loadOwnMediaFile({
        url: cortexDownloadUrl(coreEnv.NEXT_PUBLIC_APP_URL, "en-GB", "/documents/exports/chart.png"),
        position: 1,
        user,
        locale: "en-GLOBAL",
        logger,
        logTag: "[Cortex media fixture]",
        publicUrl: { maxBytes: 1024, fetchImpl },
      })).toMatchObject({ bytes: PNG, mimeType: "image/png" });
      expect(fetchImpl).not.toHaveBeenCalled();
    } finally {
      coreEnv.NEXT_PUBLIC_APP_URL = previousOrigin;
    }

    const onFailure = mock();
    expect(
      await resolveMediaReference(
        link.replace("chart.png", "missing.png"),
        user,
        logger,
        "en-GLOBAL",
        onFailure,
      ),
    ).toBeNull();
    expect(onFailure).toHaveBeenCalledWith("cortex-file-missing");
    // The bare Cortex path run_code reports is the same file (prod
    // 2026-12-19: describe_image refused "/documents/exports/<chart>.png").
    expect(
      await resolveMediaReference(
        "/documents/exports/chart.png",
        user,
        logger,
        "en-GLOBAL",
      ),
    ).toBe(`data:image/png;base64,${PNG.toString("base64")}`);
    expect(lookedUp).toEqual([
      "/documents/exports/chart.png",
      "/documents/exports/chart.png",
      "/documents/exports/missing.png",
      "/documents/exports/chart.png",
    ]);

    const publicFailure = mock();
    expect(
      await resolveMediaReference(
        link,
        {
          isPublic: true as const,
          leadId: "11111111-1111-4111-8111-111111111111",
          roles: [UserPermissionRole.PUBLIC],
        },
        logger,
        "en-GLOBAL",
        publicFailure,
      ),
    ).toBeNull();
    expect(publicFailure).toHaveBeenCalledWith("cortex-file-public-session");

    // The same path on another origin is a normal public URL.
    const foreign = link.replace(
      new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin,
      "https://cdn.example.com",
    );
    expect(await resolveMediaReference(foreign, user, logger, "en-GLOBAL")).toBe(
      foreign,
    );
  });
});
