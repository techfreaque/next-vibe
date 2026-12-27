import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type HandlerResponse,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { cortexDownloadUrl } from "../_shared/document-download";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import * as cortexRepository from "../repository";
import type { CortexReadResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import { isDirectDownloadNavigation } from "./missing-download-page";
import { CortexReadRepository } from "./repository";

const user: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const FOLDER = "/documents/novel";
const MISSING = `${FOLDER}/chapter-1.md`;

function navigation(headers: Record<string, string | null> = {}): Request {
  const merged = new Headers({
    "sec-fetch-mode": "navigate",
    "sec-fetch-dest": "document",
    "sec-fetch-user": "?1",
    "sec-fetch-site": "none",
  });
  for (const [key, value] of Object.entries(headers)) {
    if (value === null) {
      merged.delete(key);
    } else {
      merged.set(key, value);
    }
  }
  return new Request(
    `https://unbottled.ai${cortexDownloadUrl("", defaultLocale, MISSING)}`,
    { headers: merged },
  );
}

function fileNode(path: string): Awaited<
  ReturnType<typeof cortexRepository.listChildren>
>[number] {
  const timestamp = new Date();
  return {
    id: "00000000-0000-4000-8000-000000000003",
    userId: user.id,
    path,
    nodeType: path.endsWith(".md") ? CortexNodeType.FILE : CortexNodeType.DIR,
    content: path.endsWith(".md") ? "text" : null,
    size: 4,
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    protectionMode: CortexProtectionMode.NONE,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function isStreaming(
  value: HandlerResponse<CortexReadResponseOutput>,
): value is Extract<
  HandlerResponse<CortexReadResponseOutput>,
  { isStreamingResponse: true }
> {
  return "isStreamingResponse" in value && value.isStreamingResponse;
}

const restores: Array<() => void> = [];
afterEach(() => {
  for (const restore of restores.splice(0)) {
    restore();
  }
});

function mockWorkspace(): void {
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue(null);
  const removed = spyOn(
    cortexRepository,
    "getRemovedTemplatePaths",
  ).mockResolvedValue(new Set<string>());
  const children = spyOn(cortexRepository, "listChildren").mockResolvedValue([
    fileNode(`${FOLDER}/chapter-01.md`),
    fileNode(`${FOLDER}/<b>.md`),
    fileNode(`${FOLDER}/drafts`),
  ]);
  restores.push(
    () => getNode.mockRestore(),
    () => removed.mockRestore(),
    () => children.mockRestore(),
  );
}

describe("Cortex download link opened by hand for a missing file", () => {
  it("only matches typed, pasted, external or chat-link top-level navigations", () => {
    expect(isDirectDownloadNavigation(navigation())).toBe(true);
    expect(
      isDirectDownloadNavigation(navigation({ "sec-fetch-site": "cross-site" })),
    ).toBe(true);
    // A chat link: new tab, rel="noreferrer", so same-origin and no referer.
    expect(
      isDirectDownloadNavigation(
        navigation({ "sec-fetch-site": "same-origin" }),
      ),
    ).toBe(true);
    // A link on a page of ours that sends its referer stays a warning.
    expect(
      isDirectDownloadNavigation(
        navigation({
          "sec-fetch-site": "same-origin",
          referer: "https://unbottled.ai/en-GLOBAL/threads",
        }),
      ),
    ).toBe(false);
    expect(
      isDirectDownloadNavigation(
        navigation({ referer: "https://unbottled.ai/en-GLOBAL/threads" }),
      ),
    ).toBe(false);
    // "Save link as" on a link in one chat thread: referer kept, download
    // destination (prod 9dvMLuD3ElzgPax2 2026-12-19).
    const thread =
      "https://unbottled.ai/en-GLOBAL/threads/incognito/950afcf2-9f7a-4f82-83b2-a22f5917f0f6";
    expect(
      isDirectDownloadNavigation(
        navigation({
          "sec-fetch-site": "same-origin",
          "sec-fetch-dest": "empty",
          "sec-fetch-user": null,
          referer: thread,
        }),
      ),
    ).toBe(true);
    expect(
      isDirectDownloadNavigation(
        navigation({ "sec-fetch-site": "same-origin", referer: thread }),
      ),
    ).toBe(true);
    // Another site's page with a thread-like path, or our Cortex app page.
    expect(
      isDirectDownloadNavigation(
        navigation({
          "sec-fetch-site": "cross-site",
          referer: thread.replace("unbottled.ai", "example.com"),
        }),
      ),
    ).toBe(false);
    expect(
      isDirectDownloadNavigation(
        navigation({
          "sec-fetch-site": "same-origin",
          referer: "https://unbottled.ai/en-GLOBAL/cortex",
        }),
      ),
    ).toBe(false);
    expect(
      isDirectDownloadNavigation(
        navigation({
          "sec-fetch-site": "same-origin",
          "sec-fetch-mode": "cors",
          "sec-fetch-dest": "empty",
          referer: thread,
        }),
      ),
    ).toBe(false);
    expect(
      isDirectDownloadNavigation(navigation({ "sec-fetch-site": "same-site" })),
    ).toBe(false);
    expect(
      isDirectDownloadNavigation(navigation({ "sec-fetch-user": null })),
    ).toBe(false);
    // A WebView that loads a tapped chat link itself: same-origin, no
    // referer, no user activation (prod 9dvMLuD3ElzgPax2 2026-12-19 18:42).
    expect(
      isDirectDownloadNavigation(
        navigation({ "sec-fetch-site": "same-origin", "sec-fetch-user": null }),
      ),
    ).toBe(true);
    expect(
      isDirectDownloadNavigation(navigation({ "sec-fetch-dest": "iframe" })),
    ).toBe(false);
  });

  it("answers with an HTML page that lists the folder's files as downloads", async () => {
    mockWorkspace();
    const logger = createEndpointLogger(false, defaultLocale);
    const info = mock<typeof logger.info>();
    const warn = mock<typeof logger.warn>();
    const { t } = scopedTranslation.scopedT(defaultLocale);

    const result = await CortexReadRepository.readOrDownload({
      user,
      userId: user.id,
      path: MISSING,
      download: true,
      locale: defaultLocale,
      request: navigation(),
      logger: { ...logger, info, warn },
      t,
    });

    if (!isStreaming(result)) {
      throw new Error("expected an HTML page");
    }
    const { response } = result;
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe(
      "text/html; charset=utf-8",
    );
    const html = await response.text();
    expect(html).toContain(MISSING);
    expect(html).toContain(
      `href="${cortexDownloadUrl("", defaultLocale, `${FOLDER}/chapter-01.md`).replace("&", "&amp;")}"`,
    );
    expect(html).toContain("&lt;b&gt;.md");
    expect(html).not.toContain("<b>.md");
    expect(html).not.toContain("drafts");
    expect(html).toContain(`href="/${defaultLocale}/cortex"`);
    expect(info).toHaveBeenCalledWith(
      "Cortex download opened by hand for a missing file listed its folder",
      { endpoint: "cortex-read", listedFiles: 2 },
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps the JSON not-found refusal for in-app links and plain reads", async () => {
    mockWorkspace();
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    for (const [request, download] of [
      [
        navigation({
          "sec-fetch-site": "same-origin",
          referer: "https://unbottled.ai/en-GLOBAL/threads",
        }),
        true,
      ],
      [navigation(), false],
      [undefined, true],
    ] as const) {
      expect(
        await CortexReadRepository.readOrDownload({
          user,
          userId: user.id,
          path: MISSING,
          download,
          locale: defaultLocale,
          request,
          logger,
          t,
        }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
  });
});
